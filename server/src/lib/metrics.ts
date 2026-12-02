/**
 * Lightweight, zero-dependency production APM & Prometheus metrics registry.
 *
 * Enterprise design guarantees:
 * 1. Bounded Cardinality: Route paths are normalized (UUIDs/IDs -> :id) and capped at MAX_ROUTES
 *    to prevent memory exhaustion attacks via random 404 URLs.
 * 2. Bounded Memory: Fixed-size ring buffer (MAX_SAMPLES = 1,000 per route) gives O(1) writes
 *    and accurate rolling p50/p95/p99 without ever growing RAM unboundedly.
 * 3. Rolling RPS: 60-second circular second-bucket counter measures live request rate accurately.
 * 4. Dual Output: Human-readable JSON snapshot (SUPER_ADMIN) + Prometheus OpenMetrics text format.
 */

const MAX_SAMPLES_PER_ROUTE = 1000;
const MAX_TRACKED_ROUTES = 200;
const ROLLING_WINDOW_SECONDS = 60;

// Standard Prometheus HTTP latency buckets in seconds (10ms -> 5s)
const PROMETHEUS_BUCKETS_SEC = [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5];

interface RouteBucket {
  method: string;
  route: string;
  totalCount: number;
  status2xx: number;
  status3xx: number;
  status4xx: number;
  status5xx: number;
  sumMs: number;
  minMs: number;
  maxMs: number;
  // Circular ring buffer for accurate rolling percentiles (p50, p95, p99)
  samples: number[];
  sampleIndex: number;
  // Cumulative Prometheus histogram bucket counts
  histogramCounts: number[];
  lastSeenAt: string;
}

export interface EndpointMetricSummary {
  method: string;
  route: string;
  count: number;
  avgMs: number;
  minMs: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  maxMs: number;
  statusBreakdown: {
    '2xx': number;
    '3xx': number;
    '4xx': number;
    '5xx': number;
  };
  errorRatePct: number;
  lastSeenAt: string;
}

export interface MetricsSnapshot {
  service: string;
  uptimeSeconds: number;
  collectedAt: string;
  traffic: {
    totalRequests: number;
    liveRpsLast60s: number;
    lifetimeAvgRps: number;
    overallServerErrorRatePct: number;
  };
  runtime: {
    nodeVersion: string;
    rssMb: number;
    heapUsedMb: number;
    heapTotalMb: number;
  };
  endpoints: EndpointMetricSummary[];
}

const UUID_REGEX = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const NUMERIC_SEGMENT_REGEX = /\/\d+(?=\/|$)/g;
const LONG_TOKEN_SEGMENT_REGEX = /\/[A-Za-z0-9_-]{24,}(?=\/|$)/g;

export function sanitizeRawPath(rawPath: string): string {
  const pathOnly = rawPath.split('?')[0] || '/';
  return pathOnly
    .replace(UUID_REGEX, ':id')
    .replace(NUMERIC_SEGMENT_REGEX, '/:id')
    .replace(LONG_TOKEN_SEGMENT_REGEX, '/:token')
    .replace(/\/+$/, '') || '/';
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function calculatePercentile(sorted: number[], percentile: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.ceil((percentile / 100) * sorted.length) - 1;
  const clampedIdx = Math.max(0, Math.min(sorted.length - 1, idx));
  return round2(sorted[clampedIdx]);
}

function escapePrometheusLabel(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

export class MetricsRegistry {
  private readonly routes = new Map<string, RouteBucket>();
  private readonly rollingBuckets = new Array<{ epochSec: number; count: number }>(ROLLING_WINDOW_SECONDS)
    .fill(null as unknown as { epochSec: number; count: number })
    .map(() => ({ epochSec: 0, count: 0 }));

  private totalRequests = 0;
  private total5xx = 0;
  private startedAtMs = Date.now();

  public record(method: string, route: string, statusCode: number, durationMs: number): void {
    const normalizedMethod = method.toUpperCase();
    const safeDurationMs = Math.max(0, durationMs);
    const nowMs = Date.now();
    const nowSec = Math.floor(nowMs / 1000);

    this.totalRequests += 1;
    if (statusCode >= 500) {
      this.total5xx += 1;
    }

    // Update 60-second rolling RPS counter
    const slot = nowSec % ROLLING_WINDOW_SECONDS;
    if (this.rollingBuckets[slot].epochSec === nowSec) {
      this.rollingBuckets[slot].count += 1;
    } else {
      this.rollingBuckets[slot] = { epochSec: nowSec, count: 1 };
    }

    let key = `${normalizedMethod} ${route}`;
    if (!this.routes.has(key) && this.routes.size >= MAX_TRACKED_ROUTES) {
      key = `${normalizedMethod} /__other__`;
    }

    let bucket = this.routes.get(key);
    if (!bucket) {
      bucket = {
        method: normalizedMethod,
        route: key.slice(normalizedMethod.length + 1),
        totalCount: 0,
        status2xx: 0,
        status3xx: 0,
        status4xx: 0,
        status5xx: 0,
        sumMs: 0,
        minMs: Number.POSITIVE_INFINITY,
        maxMs: 0,
        samples: [],
        sampleIndex: 0,
        histogramCounts: new Array<number>(PROMETHEUS_BUCKETS_SEC.length).fill(0),
        lastSeenAt: new Date(nowMs).toISOString(),
      };
      this.routes.set(key, bucket);
    }

    bucket.totalCount += 1;
    bucket.sumMs += safeDurationMs;
    if (safeDurationMs < bucket.minMs) bucket.minMs = safeDurationMs;
    if (safeDurationMs > bucket.maxMs) bucket.maxMs = safeDurationMs;
    bucket.lastSeenAt = new Date(nowMs).toISOString();

    if (statusCode >= 500) bucket.status5xx += 1;
    else if (statusCode >= 400) bucket.status4xx += 1;
    else if (statusCode >= 300) bucket.status3xx += 1;
    else bucket.status2xx += 1;

    // Ring buffer O(1) insert
    if (bucket.samples.length < MAX_SAMPLES_PER_ROUTE) {
      bucket.samples.push(safeDurationMs);
    } else {
      bucket.samples[bucket.sampleIndex] = safeDurationMs;
      bucket.sampleIndex = (bucket.sampleIndex + 1) % MAX_SAMPLES_PER_ROUTE;
    }

    // Prometheus cumulative histogram buckets (seconds)
    const durationSec = safeDurationMs / 1000;
    for (let i = 0; i < PROMETHEUS_BUCKETS_SEC.length; i += 1) {
      if (durationSec <= PROMETHEUS_BUCKETS_SEC[i]) {
        bucket.histogramCounts[i] += 1;
      }
    }
  }

  private getLiveRpsLast60s(): number {
    const nowSec = Math.floor(Date.now() / 1000);
    const cutoffSec = nowSec - ROLLING_WINDOW_SECONDS;
    let windowRequests = 0;

    for (const slot of this.rollingBuckets) {
      if (slot.epochSec > cutoffSec && slot.epochSec <= nowSec) {
        windowRequests += slot.count;
      }
    }

    const elapsedSec = Math.max(1, Math.min(ROLLING_WINDOW_SECONDS, (Date.now() - this.startedAtMs) / 1000));
    return round2(windowRequests / elapsedSec);
  }

  public getJsonSnapshot(): MetricsSnapshot {
    const uptimeSeconds = Math.max(1, Math.round((Date.now() - this.startedAtMs) / 1000));
    const mem = process.memoryUsage();

    const endpoints: EndpointMetricSummary[] = Array.from(this.routes.values())
      .map((bucket) => {
        const sorted = [...bucket.samples].sort((a, b) => a - b);
        const avgMs = bucket.totalCount > 0 ? round2(bucket.sumMs / bucket.totalCount) : 0;
        const errorRatePct =
          bucket.totalCount > 0 ? round2((bucket.status5xx / bucket.totalCount) * 100) : 0;

        return {
          method: bucket.method,
          route: bucket.route,
          count: bucket.totalCount,
          avgMs,
          minMs: bucket.minMs === Number.POSITIVE_INFINITY ? 0 : round2(bucket.minMs),
          p50Ms: calculatePercentile(sorted, 50),
          p95Ms: calculatePercentile(sorted, 95),
          p99Ms: calculatePercentile(sorted, 99),
          maxMs: round2(bucket.maxMs),
          statusBreakdown: {
            '2xx': bucket.status2xx,
            '3xx': bucket.status3xx,
            '4xx': bucket.status4xx,
            '5xx': bucket.status5xx,
          },
          errorRatePct,
          lastSeenAt: bucket.lastSeenAt,
        };
      })
      // Surface slowest p95 endpoints first for immediate bottleneck visibility
      .sort((a, b) => b.p95Ms - a.p95Ms);

    return {
      service: 'CuraLink API',
      uptimeSeconds,
      collectedAt: new Date().toISOString(),
      traffic: {
        totalRequests: this.totalRequests,
        liveRpsLast60s: this.getLiveRpsLast60s(),
        lifetimeAvgRps: round2(this.totalRequests / uptimeSeconds),
        overallServerErrorRatePct:
          this.totalRequests > 0 ? round2((this.total5xx / this.totalRequests) * 100) : 0,
      },
      runtime: {
        nodeVersion: process.version,
        rssMb: round2(mem.rss / (1024 * 1024)),
        heapUsedMb: round2(mem.heapUsed / (1024 * 1024)),
        heapTotalMb: round2(mem.heapTotal / (1024 * 1024)),
      },
      endpoints,
    };
  }

  public getPrometheusMetrics(): string {
    const lines: string[] = [];
    const mem = process.memoryUsage();
    const uptimeSeconds = round2((Date.now() - this.startedAtMs) / 1000);

    lines.push('# HELP process_uptime_seconds Total uptime of the CuraLink API process in seconds.');
    lines.push('# TYPE process_uptime_seconds gauge');
    lines.push(`process_uptime_seconds ${uptimeSeconds}`);

    lines.push('# HELP process_resident_memory_bytes Resident memory size in bytes.');
    lines.push('# TYPE process_resident_memory_bytes gauge');
    lines.push(`process_resident_memory_bytes ${mem.rss}`);

    lines.push('# HELP nodejs_heap_used_bytes Process heap memory used in bytes.');
    lines.push('# TYPE nodejs_heap_used_bytes gauge');
    lines.push(`nodejs_heap_used_bytes ${mem.heapUsed}`);

    lines.push('# HELP http_requests_total Total number of HTTP requests grouped by method, route, and status class.');
    lines.push('# TYPE http_requests_total counter');
    for (const bucket of this.routes.values()) {
      const m = escapePrometheusLabel(bucket.method);
      const r = escapePrometheusLabel(bucket.route);
      if (bucket.status2xx > 0) lines.push(`http_requests_total{method="${m}",route="${r}",status_class="2xx"} ${bucket.status2xx}`);
      if (bucket.status3xx > 0) lines.push(`http_requests_total{method="${m}",route="${r}",status_class="3xx"} ${bucket.status3xx}`);
      if (bucket.status4xx > 0) lines.push(`http_requests_total{method="${m}",route="${r}",status_class="4xx"} ${bucket.status4xx}`);
      if (bucket.status5xx > 0) lines.push(`http_requests_total{method="${m}",route="${r}",status_class="5xx"} ${bucket.status5xx}`);
    }

    lines.push('# HELP http_request_duration_seconds HTTP request latency histogram in seconds.');
    lines.push('# TYPE http_request_duration_seconds histogram');
    for (const bucket of this.routes.values()) {
      const m = escapePrometheusLabel(bucket.method);
      const r = escapePrometheusLabel(bucket.route);
      for (let i = 0; i < PROMETHEUS_BUCKETS_SEC.length; i += 1) {
        lines.push(
          `http_request_duration_seconds_bucket{method="${m}",route="${r}",le="${PROMETHEUS_BUCKETS_SEC[i]}"} ${bucket.histogramCounts[i]}`
        );
      }
      lines.push(`http_request_duration_seconds_bucket{method="${m}",route="${r}",le="+Inf"} ${bucket.totalCount}`);
      lines.push(`http_request_duration_seconds_sum{method="${m}",route="${r}"} ${round2(bucket.sumMs / 1000)}`);
      lines.push(`http_request_duration_seconds_count{method="${m}",route="${r}"} ${bucket.totalCount}`);
    }

    return `${lines.join('\n')}\n`;
  }

  public reset(): void {
    this.routes.clear();
    for (let i = 0; i < ROLLING_WINDOW_SECONDS; i += 1) {
      this.rollingBuckets[i] = { epochSec: 0, count: 0 };
    }
    this.totalRequests = 0;
    this.total5xx = 0;
    this.startedAtMs = Date.now();
  }
}

export const metricsRegistry = new MetricsRegistry();

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import { Role, UserStatus } from '@prisma/client';
import { createApp } from '../app.js';
import { prisma } from '../lib/prisma.js';
import { config } from '../config/index.js';
import { metricsRegistry, MetricsRegistry, sanitizeRawPath } from '../lib/metrics.js';
import { JwtService } from '../modules/auth/jwt.service.js';

describe('Live Per-Endpoint Metrics & Prometheus Exporter', () => {
  const app = createApp();
  const originalScrapeToken = config.METRICS_SCRAPE_TOKEN;

  const superAdminToken = JwtService.generateTokens({
    id: 'super-admin-metrics-1',
    email: 'super@curalink.online',
    role: Role.SUPER_ADMIN,
    status: UserStatus.ACTIVE,
    isEmailVerified: true,
  }).accessToken;

  const regularAdminToken = JwtService.generateTokens({
    id: 'regular-admin-metrics-1',
    email: 'admin@curalink.online',
    role: Role.ADMIN,
    status: UserStatus.ACTIVE,
    isEmailVerified: true,
  }).accessToken;

  beforeEach(() => {
    vi.restoreAllMocks();
    metricsRegistry.reset();
    config.METRICS_SCRAPE_TOKEN = originalScrapeToken;
  });

  afterEach(() => {
    config.METRICS_SCRAPE_TOKEN = originalScrapeToken;
  });

  it('calculates exact avg, p50, p95, p99 percentiles and status error rates', () => {
    const registry = new MetricsRegistry();

    // Record 100 deterministic latencies: 1ms..100ms (with 2 server errors)
    for (let i = 1; i <= 100; i += 1) {
      const status = i > 98 ? 500 : 200;
      registry.record('GET', '/api/v1/doctors', status, i);
    }

    const snapshot = registry.getJsonSnapshot();
    expect(snapshot.traffic.totalRequests).toBe(100);
    expect(snapshot.traffic.overallServerErrorRatePct).toBe(2);

    const endpoint = snapshot.endpoints[0];
    expect(endpoint.method).toBe('GET');
    expect(endpoint.route).toBe('/api/v1/doctors');
    expect(endpoint.avgMs).toBe(50.5);
    expect(endpoint.p50Ms).toBe(50);
    expect(endpoint.p95Ms).toBe(95);
    expect(endpoint.p99Ms).toBe(99);
    expect(endpoint.maxMs).toBe(100);
    expect(endpoint.statusBreakdown['2xx']).toBe(98);
    expect(endpoint.statusBreakdown['5xx']).toBe(2);
    expect(endpoint.errorRatePct).toBe(2);
  });

  it('normalizes UUIDs and numeric IDs to prevent cardinality explosion', () => {
    expect(
      sanitizeRawPath('/api/v1/doctors/11111111-1111-4111-8111-111111111111/slots?date=2026-12-01')
    ).toBe('/api/v1/doctors/:id/slots');
    expect(sanitizeRawPath('/api/v1/appointments/42/cancel')).toBe('/api/v1/appointments/:id/cancel');
  });

  it('blocks unauthenticated (401) and non-SUPER_ADMIN (403) access to /api/v1/admin/metrics', async () => {
    const unauthRes = await request(app).get('/api/v1/admin/metrics');
    expect(unauthRes.status).toBe(401);

    const adminRes = await request(app)
      .get('/api/v1/admin/metrics')
      .set('Authorization', `Bearer ${regularAdminToken}`);
    expect(adminRes.status).toBe(403);
  });

  it('records live Express requests and exposes per-endpoint percentiles to SUPER_ADMIN', async () => {
    vi.spyOn(prisma, '$queryRaw').mockResolvedValue([{ '?column?': 1 }] as any);

    await request(app).get('/health');
    await request(app).get('/health');

    const res = await request(app)
      .get('/api/v1/admin/metrics')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.traffic.totalRequests).toBeGreaterThanOrEqual(2);

    const healthMetric = res.body.data.endpoints.find(
      (e: { method: string; route: string }) => e.method === 'GET' && e.route === '/health'
    );
    expect(healthMetric).toBeDefined();
    expect(healthMetric.count).toBe(2);
    expect(healthMetric.p95Ms).toBeGreaterThanOrEqual(0);
  });

  it('exports valid Prometheus text metrics via SUPER_ADMIN or METRICS_SCRAPE_TOKEN', async () => {
    vi.spyOn(prisma, '$queryRaw').mockResolvedValue([{ '?column?': 1 }] as any);
    config.METRICS_SCRAPE_TOKEN = 'test-prometheus-scrape-token-12345';

    await request(app).get('/health');

    const promRes = await request(app)
      .get('/api/v1/admin/metrics/prometheus')
      .set('Authorization', 'Bearer test-prometheus-scrape-token-12345');

    expect(promRes.status).toBe(200);
    expect(promRes.headers['content-type']).toContain('text/plain');
    expect(promRes.text).toContain('http_requests_total{method="GET",route="/health",status_class="2xx"} 1');
    expect(promRes.text).toContain('http_request_duration_seconds_bucket');
    expect(promRes.text).toContain('process_resident_memory_bytes');
  });
});

#!/usr/bin/env node
/* global process, console, fetch */
/**
 * CuraLink Automated Load Testing & Capacity Benchmark Runner (Zero External Dependencies)
 *
 * Modes:
 *   --mode=smoke   5 concurrent VUs for 10s (Safe baseline for live production within rate limits)
 *   --mode=load    25 concurrent VUs for 20s (Sustained traffic test — local Docker / staging)
 *   --mode=stress  Ramp 10 -> 30 -> 60 -> 100 VUs (Breaking-point discovery — local Docker / staging)
 *
 * Examples:
 *   npm run load:test -- --url=https://api.curalink.online --mode=smoke
 *   npm run load:test -- --url=http://localhost:5000 --mode=load --out=load-report.md
 */

import fs from 'node:fs';
import { performance } from 'node:perf_hooks';

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [k, ...v] = arg.replace(/^--/, '').split('=');
    return [k, v.length > 0 ? v.join('=') : 'true'];
  })
);

const BASE_URL = (args.url || 'http://localhost:5000').replace(/\/+$/, '');
const MODE = (args.mode || 'smoke').toLowerCase();
const OUT_FILE = args.out || null;
const FORCE = args.force === 'true';

const isLocalTarget =
  BASE_URL.includes('localhost') || BASE_URL.includes('127.0.0.1');

if (!isLocalTarget && MODE !== 'smoke' && !FORCE) {
  console.error(
    `⚠️  Safety Guard: "${MODE}" mode sends high request volume that will trigger your production rate limiter (300 req / 15m per IP).`
  );
  console.error(
    '   Run heavy load/stress tests against local Docker (http://localhost:5000) or Staging, or pass --force to override.'
  );
  process.exit(1);
}

const MODE_CONFIG = {
  smoke: [{ name: 'Smoke Baseline', vus: 5, durationSec: 8 }],
  load: [{ name: 'Sustained Load', vus: 25, durationSec: 15 }],
  stress: [
    { name: 'Stage 1 (10 VUs)', vus: 10, durationSec: 10 },
    { name: 'Stage 2 (30 VUs)', vus: 30, durationSec: 10 },
    { name: 'Stage 3 (60 VUs)', vus: 60, durationSec: 10 },
    { name: 'Stage 4 (100 VUs)', vus: 100, durationSec: 10 },
  ],
};

const stages = MODE_CONFIG[MODE];
if (!stages) {
  console.error(`Invalid --mode="${MODE}". Use smoke, load, or stress.`);
  process.exit(1);
}

const round2 = (n) => Math.round(n * 100) / 100;
const percentile = (sorted, p) => {
  if (sorted.length === 0) return 0;
  const idx = Math.max(0, Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1));
  return round2(sorted[idx]);
};

async function discoverEndpoints() {
  const targets = [
    { label: 'GET /health', path: '/health' },
    { label: 'GET /api/v1/specialties', path: '/api/v1/specialties' },
    { label: 'GET /api/v1/doctors', path: '/api/v1/doctors' },
  ];

  // Dynamically discover an approved doctor ID so we also benchmark mathematical slot expansion!
  try {
    const res = await fetch(`${BASE_URL}/api/v1/doctors`);
    if (res.ok) {
      const json = await res.json();
      const firstDoc = json?.data?.doctors?.[0] || json?.data?.[0];
      if (firstDoc?.id) {
        const from = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);
        const to = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 10);
        targets.push({
          label: 'GET /api/v1/doctors/:id/slots',
          path: `/api/v1/doctors/${firstDoc.id}/slots?startDate=${from}&endDate=${to}`,
        });
      }
    }
  } catch {
    // Ignore discovery failure; benchmark core endpoints anyway
  }

  return targets;
}

async function runStage(stage, targets) {
  const stats = new Map(
    targets.map((t) => [
      t.label,
      { label: t.label, latencies: [], ok2xx: 0, rate429: 0, other4xx: 0, err5xx: 0, netErr: 0 },
    ])
  );

  const stageStart = performance.now();
  const stopAt = stageStart + stage.durationSec * 1000;
  let roundRobin = 0;

  const worker = async () => {
    while (performance.now() < stopAt) {
      const target = targets[roundRobin % targets.length];
      roundRobin += 1;
      const bucket = stats.get(target.label);
      const reqStart = performance.now();

      try {
        const res = await fetch(`${BASE_URL}${target.path}`);
        await res.arrayBuffer(); // Drain body cleanly so TCP sockets reuse properly
        const elapsed = performance.now() - reqStart;
        bucket.latencies.push(elapsed);

        if (res.status >= 200 && res.status < 300) bucket.ok2xx += 1;
        else if (res.status === 429) bucket.rate429 += 1;
        else if (res.status >= 400 && res.status < 500) bucket.other4xx += 1;
        else if (res.status >= 500) bucket.err5xx += 1;
      } catch {
        bucket.netErr += 1;
      }
    }
  };

  await Promise.all(Array.from({ length: stage.vus }, () => worker()));
  const elapsedSec = Math.max(0.1, (performance.now() - stageStart) / 1000);

  const rows = [];
  let totalReqs = 0;
  let total5xx = 0;
  let totalNetErr = 0;
  let total429 = 0;
  const allLatencies = [];

  for (const b of stats.values()) {
    const count = b.ok2xx + b.rate429 + b.other4xx + b.err5xx + b.netErr;
    totalReqs += count;
    total5xx += b.err5xx;
    totalNetErr += b.netErr;
    total429 += b.rate429;
    allLatencies.push(...b.latencies);

    const sorted = [...b.latencies].sort((a, bVal) => a - bVal);
    const avg = sorted.length > 0 ? round2(sorted.reduce((s, x) => s + x, 0) / sorted.length) : 0;

    rows.push({
      endpoint: b.label,
      count,
      rps: round2(count / elapsedSec),
      avgMs: avg,
      p50Ms: percentile(sorted, 50),
      p95Ms: percentile(sorted, 95),
      p99Ms: percentile(sorted, 99),
      maxMs: sorted.length > 0 ? round2(sorted[sorted.length - 1]) : 0,
      ok2xx: b.ok2xx,
      rate429: b.rate429,
      err5xx: b.err5xx + b.netErr,
    });
  }

  allLatencies.sort((a, b) => a - b);
  const overallRps = round2(totalReqs / elapsedSec);
  const overallP95 = percentile(allLatencies, 95);
  const overallP99 = percentile(allLatencies, 99);
  const serverErrPct = totalReqs > 0 ? round2(((total5xx + totalNetErr) / totalReqs) * 100) : 0;

  return {
    stage,
    elapsedSec: round2(elapsedSec),
    totalReqs,
    overallRps,
    overallP95,
    overallP99,
    total429,
    serverErrPct,
    rows,
  };
}

function buildMarkdownReport(results) {
  const lines = [
    '# CuraLink API — Performance & Capacity Report',
    '',
    `- **Target:** \`${BASE_URL}\``,
    `- **Mode:** \`${MODE}\``,
    `- **Executed At:** ${new Date().toISOString()}`,
    '',
  ];

  for (const r of results) {
    const slaPass = r.overallP95 < 500 && r.serverErrPct < 1;
    lines.push(`## ${r.stage.name} (${r.stage.vus} VUs × ${r.elapsedSec}s)`);
    lines.push('');
    lines.push(
      `- **Total Requests:** ${r.totalReqs} | **Throughput:** **${r.overallRps} RPS** (~${Math.round(r.overallRps * 60)} req/min)`
    );
    lines.push(
      `- **Overall p95:** ${r.overallP95} ms | **p99:** ${r.overallP99} ms | **5xx/Net Error Rate:** ${r.serverErrPct}% | **429 Rate-Limited:** ${r.total429}`
    );
    lines.push(`- **SLA Verdict (p95 < 500ms & errors < 1%):** ${slaPass ? '✅ PASS' : '⚠️ DEGRADED / BOTTLENECK'}`);
    lines.push('');
    lines.push('| Endpoint | Reqs | RPS | Avg (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Max (ms) | 2xx | 429 | 5xx/Err |');
    lines.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
    for (const row of r.rows) {
      lines.push(
        `| \`${row.endpoint}\` | ${row.count} | ${row.rps} | ${row.avgMs} | ${row.p50Ms} | ${row.p95Ms} | ${row.p99Ms} | ${row.maxMs} | ${row.ok2xx} | ${row.rate429} | ${row.err5xx} |`
      );
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

async function main() {
  console.log(`\n🚀 CuraLink Load Benchmark — Target: ${BASE_URL} | Mode: ${MODE}\n`);
  const targets = await discoverEndpoints();
  console.log(`Discovered ${targets.length} endpoints: ${targets.map((t) => t.label).join(', ')}\n`);

  const results = [];
  for (const stage of stages) {
    console.log(`⏱️  Running ${stage.name} (${stage.vus} concurrent VUs for ${stage.durationSec}s)...`);
    const result = await runStage(stage, targets);
    results.push(result);
    console.log(
      `   → ${result.totalReqs} reqs | ${result.overallRps} RPS | p95=${result.overallP95}ms | p99=${result.overallP99}ms | 5xx=${result.serverErrPct}% | 429=${result.total429}`
    );
    console.table(result.rows);
  }

  if (OUT_FILE) {
    const md = buildMarkdownReport(results);
    fs.writeFileSync(OUT_FILE, md, 'utf8');
    console.log(`\n📄 Capacity report saved to ${OUT_FILE}`);
  }
}

main().catch((err) => {
  console.error('Load test failed:', err);
  process.exit(1);
});

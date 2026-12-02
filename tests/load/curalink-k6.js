/**
 * Grafana k6 Industry-Standard Load & Stress Test Script for CuraLink API
 *
 * Install k6: https://grafana.com/docs/k6/latest/set-up/install-k6/
 * Run locally (Docker): k6 run -e BASE_URL=http://localhost:5000 tests/load/curalink-k6.js
 * Run smoke on live:    k6 run -e BASE_URL=https://api.curalink.online --vus 5 --duration 15s tests/load/curalink-k6.js
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');

export const options = {
  stages: [
    { duration: '20s', target: 10 }, // Warm-up
    { duration: '40s', target: 30 }, // Sustained production load
    { duration: '20s', target: 60 }, // Peak burst
    { duration: '20s', target: 0 },  // Graceful cool-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<300', 'p(99)<800'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, {
    'health status 200': (r) => r.status === 200,
    'health db connected': (r) => r.body && r.body.includes('"healthy"'),
  });

  const specialtiesRes = http.get(`${BASE_URL}/api/v1/specialties`);
  check(specialtiesRes, {
    'specialties status 200': (r) => r.status === 200,
  });

  const doctorsRes = http.get(`${BASE_URL}/api/v1/doctors`);
  check(doctorsRes, {
    'doctors directory status 200': (r) => r.status === 200,
  });

  sleep(0.5);
}

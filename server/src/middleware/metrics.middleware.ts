import { Request, Response, NextFunction } from 'express';
import { metricsRegistry, sanitizeRawPath } from '../lib/metrics.js';

/**
 * Resolves a low-cardinality Express route pattern (e.g., "/api/v1/doctors/:id/slots")
 * so per-endpoint latency percentiles never explode memory on dynamic UUID parameters.
 */
function resolveNormalizedRoute(req: Request): string {
  if (req.route?.path) {
    const routePath = typeof req.route.path === 'string' ? req.route.path : String(req.route.path);
    const full = `${req.baseUrl || ''}${routePath}`;
    return full.replace(/\/+$/, '') || '/';
  }

  return sanitizeRawPath(req.originalUrl || req.path || '/');
}

/**
 * High-resolution nanosecond request latency & throughput recorder.
 */
export const metricsMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const startNs = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
    const route = resolveNormalizedRoute(req);
    metricsRegistry.record(req.method, route, res.statusCode, durationMs);
  });

  next();
};

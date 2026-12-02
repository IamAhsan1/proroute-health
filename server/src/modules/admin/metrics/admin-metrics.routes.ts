import crypto from 'node:crypto';
import { Router, Request, Response, NextFunction } from 'express';
import { config } from '../../../config/index.js';
import { metricsRegistry } from '../../../lib/metrics.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requireRole } from '../../../middleware/rbac.middleware.js';
import { ApiResponse } from '../../../utils/index.js';

const router = Router();

/**
 * Allows either a configured Prometheus scraper Bearer token (constant-time comparison)
 * or falls back to standard SUPER_ADMIN JWT authentication.
 */
const authenticateMetricsOrSuperAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const configuredToken = config.METRICS_SCRAPE_TOKEN;
  const authHeader = req.headers.authorization;

  if (configuredToken && authHeader?.startsWith('Bearer ')) {
    const provided = Buffer.from(authHeader.slice('Bearer '.length).trim());
    const expected = Buffer.from(configuredToken);
    if (provided.length === expected.length && crypto.timingSafeEqual(provided, expected)) {
      return next();
    }
  }

  authenticate(req, res, (authErr?: unknown) => {
    if (authErr) return next(authErr);
    requireRole('SUPER_ADMIN')(req, res, next);
  });
};

// JSON live performance dashboard summary (SUPER_ADMIN only)
router.get('/', authenticate, requireRole('SUPER_ADMIN'), (_req: Request, res: Response) => {
  res.set('Cache-Control', 'no-store');
  ApiResponse.success(
    res,
    metricsRegistry.getJsonSnapshot(),
    'Live performance metrics retrieved successfully'
  );
});

// Prometheus / OpenMetrics text exposition format (Grafana Cloud scraper or SUPER_ADMIN)
router.get('/prometheus', authenticateMetricsOrSuperAdmin, (_req: Request, res: Response) => {
  res.set('Cache-Control', 'no-store');
  res.set('Content-Type', 'text/plain; version=0.0.4; charset=utf-8');
  res.status(200).send(metricsRegistry.getPrometheusMetrics());
});

export default router;

import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config/index.js';
import { httpLogger, logger } from './lib/logger.js';
import { prisma } from './lib/prisma.js';
import { requestIdMiddleware } from './middleware/requestId.middleware.js';
import { metricsMiddleware } from './middleware/metrics.middleware.js';
import { globalApiRateLimiter } from './middleware/rateLimit.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/user.routes.js';
import specialtyRoutes from './modules/specialties/specialty.routes.js';
import professionalRoutes from './modules/professionals/professional.routes.js';
import adminDoctorRoutes from './modules/professionals/admin.routes.js';
import doctorRoutes from './modules/professionals/doctor.routes.js';
import { doctorAvailabilityRoutes } from './modules/availability/availability.routes.js';
import appointmentRoutes from './modules/appointments/appointment.routes.js';
import documentRoutes from './modules/documents/document.routes.js';
import adminInvitationRoutes from './modules/admin/invitations/admin-invitation.routes.js';
import adminStaffRoutes from './modules/admin/staff/admin-staff.routes.js';
import adminMetricsRoutes from './modules/admin/metrics/admin-metrics.routes.js';

export const createApp = (): Application => {
  const app: Application = express();

  // Production reverse proxy support (Cloudflare, AWS ALB, Nginx, Render)
  if (config.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  // Baseline Security & Middleware
  app.use(requestIdMiddleware);
  app.use(metricsMiddleware);
  app.use(helmet());
  app.use(httpLogger);
  const allowedOrigins = config.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin: (requestOrigin, callback) => {
        // Allow non-browser requests (health probes, curl, server-to-server webhooks)
        if (!requestOrigin) {
          return callback(null, true);
        }
        const normalizedOrigin = requestOrigin.replace(/\/+$/, '');
        if (allowedOrigins.includes(normalizedOrigin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  // Deep Health Check endpoint (verifies server and database connectivity)
 app.get('/health', async (_req: Request, res: Response) => {
  res.set('Cache-Control', 'no-store');
  const start = performance.now();

  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('DB health check timeout')), 3000)
      ),
    ]);

    res.status(200).json({
      status: 'healthy',
      database: 'connected',
      dbLatencyMs: Math.round(performance.now() - start),
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      service: 'CuraLink API',
    });
  } catch (err: unknown) {
    logger.error({ err }, 'Deep health check failed: database is unreachable');
    res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: 'Database unreachable',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      service: 'CuraLink API',
    });
  }
});

  // Apply Global API Rate Limiter to all canonical /api/v1 routes
  app.use('/api/v1', globalApiRateLimiter);

  // Canonical REST API v1 Routing
  const mountRoutes = (prefix: string) => {
    app.use(`${prefix}/auth`, authRoutes);
    app.use(`${prefix}/users`, userRoutes);
    app.use(`${prefix}/specialties`, specialtyRoutes);
    app.use(`${prefix}/professionals`, professionalRoutes);
    app.use(`${prefix}/admin/doctors`, adminDoctorRoutes);
    app.use(`${prefix}/doctors`, doctorRoutes);
    app.use(`${prefix}/doctor/availability`, doctorAvailabilityRoutes);
    app.use(`${prefix}/appointments`, appointmentRoutes);
    app.use(`${prefix}/documents`, documentRoutes);
    app.use(`${prefix}/admin/invitations`, adminInvitationRoutes);
    app.use(`${prefix}/admin/staff`, adminStaffRoutes);
    app.use(`${prefix}/admin/metrics`, adminMetricsRoutes);
  };

  mountRoutes('/api/v1');

  // Centralized error handler (must be last)
  app.use(errorHandler);

  return app;
};

export const app = createApp();
export default app;

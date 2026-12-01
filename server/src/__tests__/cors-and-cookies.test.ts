import { describe, it, expect, afterEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { config } from '../config/index.js';
import { setAuthCookies } from '../modules/auth/auth.controller.js';
import type { Response } from 'express';

describe('Production Cloud Readiness (Multi-Origin CORS & Cookie Policy)', () => {
  const originalCors = config.CORS_ORIGIN;
  const originalSameSite = config.COOKIE_SAME_SITE;
  const originalNodeEnv = config.NODE_ENV;

  afterEach(() => {
    config.CORS_ORIGIN = originalCors;
    config.COOKIE_SAME_SITE = originalSameSite;
    config.NODE_ENV = originalNodeEnv;
  });

  it('allows multiple comma-separated origins and blocks unauthorized origins', async () => {
    config.CORS_ORIGIN = 'https://curalink.vercel.app, https://staging-curalink.vercel.app/';
    const app = createApp();

    const allowedRes = await request(app)
      .options('/health')
      .set('Origin', 'https://staging-curalink.vercel.app')
      .set('Access-Control-Request-Method', 'GET');

    expect(allowedRes.headers['access-control-allow-origin']).toBe('https://staging-curalink.vercel.app');
    expect(allowedRes.headers['access-control-allow-credentials']).toBe('true');

    const blockedRes = await request(app)
      .options('/health')
      .set('Origin', 'https://evil-phishing-site.com')
      .set('Access-Control-Request-Method', 'GET');

    expect(blockedRes.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('enforces Secure=true automatically when COOKIE_SAME_SITE is set to none', () => {
    config.NODE_ENV = 'development';
    config.COOKIE_SAME_SITE = 'none';

    const recorded: Array<{ name: string; options: Record<string, unknown> }> = [];
    const mockRes = {
      cookie: (name: string, _val: string, options: Record<string, unknown>) => {
        recorded.push({ name, options });
      },
    } as unknown as Response;

    setAuthCookies(mockRes, { accessToken: 'acc', refreshToken: 'ref' });

    expect(recorded).toHaveLength(2);
    expect(recorded[0].options).toMatchObject({
      httpOnly: true,
      sameSite: 'none',
      secure: true,
    });
    expect(recorded[1].options).toMatchObject({
      httpOnly: true,
      sameSite: 'none',
      secure: true,
      path: '/api/v1/auth',
    });
  });
});

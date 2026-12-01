import { Request, Response } from 'express';
import { config } from '../../config/index.js';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  changePasswordSchema,
  googleAuthSchema,
} from './auth.schema.js';
import { authService, AuthService } from './auth.service.js';
import { AuthTokens, AuthenticatedRequest } from './auth.types.js';
import { asyncHandler, ApiResponse, UnauthorizedError, ForbiddenError } from '../../utils/index.js';

const getBaseCookieOptions = () => {
  const sameSite = config.COOKIE_SAME_SITE;
  // Browsers strictly require Secure=true whenever SameSite=None (cross-domain cloud deploys)
  const secure = config.NODE_ENV === 'production' || sameSite === 'none';
  return {
    httpOnly: true,
    secure,
    sameSite,
    ...(config.COOKIE_DOMAIN ? { domain: config.COOKIE_DOMAIN } : {}),
  };
};

export const setAuthCookies = (res: Response, tokens: AuthTokens): void => {
  const baseOptions = getBaseCookieOptions();

  // Access Token Cookie (15 mins, scoped to root domain path)
  res.cookie('access_token', tokens.accessToken, {
    ...baseOptions,
    path: '/',
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  // Refresh Token Cookie (7 days, scoped to /api/v1/auth)
  res.cookie('refresh_token', tokens.refreshToken, {
    ...baseOptions,
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const clearAuthCookies = (res: Response): void => {
  const baseOptions = getBaseCookieOptions();

  res.clearCookie('access_token', {
    ...baseOptions,
    path: '/',
  });
  res.clearCookie('refresh_token', {
    ...baseOptions,
    path: '/api/v1/auth',
  });
};

export class AuthController {
  constructor(private service: AuthService = authService) {}

  public register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const validatedInput = registerSchema.parse(req.body);
    const result = await this.service.register(validatedInput);

    setAuthCookies(res, result.tokens);

    ApiResponse.created(
      res,
      {
        user: result.user,
        accessToken: result.tokens.accessToken,
      },
      'User registered successfully'
    );
  });

  public login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const validatedInput = loginSchema.parse(req.body);
    const result = await this.service.login(validatedInput);

    setAuthCookies(res, result.tokens);

    ApiResponse.success(
      res,
      {
        user: result.user,
        accessToken: result.tokens.accessToken,
      },
      'Login successful'
    );
  });

  public adminLogin = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const validatedInput = loginSchema.parse(req.body);
    const result = await this.service.login(validatedInput);

    // Enforce administrative role boundary
    if (result.user.role !== 'ADMIN' && result.user.role !== 'SUPER_ADMIN') {
      clearAuthCookies(res);
      throw new ForbiddenError('Access denied. This portal is strictly restricted to administrative accounts.');
    }

    setAuthCookies(res, result.tokens);

    ApiResponse.success(
      res,
      {
        user: result.user,
        accessToken: result.tokens.accessToken,
      },
      'Administrative authentication successful'
    );
  });

  public refresh = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const body = refreshSchema.parse(req.body || {});
    const token = req.cookies?.refresh_token || body.refreshToken;

    const tokens = await this.service.refresh(token);
    setAuthCookies(res, tokens);

    ApiResponse.success(
      res,
      {
        accessToken: tokens.accessToken,
      },
      'Token refreshed successfully'
    );
  });

  public logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const token = req.cookies?.refresh_token || req.body?.refreshToken;
    await this.service.logout(token);
    clearAuthCookies(res);

    ApiResponse.success(res, null, 'Logged out successfully');
  });

  public logoutAll = asyncHandler(
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      await this.service.logoutAllDevices(req.user.id);
      clearAuthCookies(res);

      ApiResponse.success(
        res,
        null,
        'Logged out from all devices successfully'
      );
    }
  );

  public forgotPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const validatedInput = forgotPasswordSchema.parse(req.body);
    await this.service.forgotPassword(validatedInput);

    ApiResponse.success(
      res,
      null,
      'If an account exists with that email, a password reset link has been sent.'
    );
  });

  public resetPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const validatedInput = resetPasswordSchema.parse(req.body);
    await this.service.resetPassword(validatedInput);
    clearAuthCookies(res);

    ApiResponse.success(
      res,
      null,
      'Password reset successfully. Please log in with your new password.'
    );
  });

  public verifyEmail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const token = typeof req.query.token === 'string' ? req.query.token : req.body?.token;
    const validatedInput = verifyEmailSchema.parse({ token });
    await this.service.verifyEmail(validatedInput);

    ApiResponse.success(
      res,
      null,
      'Email verified successfully. You may now access all platform features.'
    );
  });

  public resendVerification = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const validatedInput = resendVerificationSchema.parse(req.body);
    await this.service.resendVerification(validatedInput);

    ApiResponse.success(
      res,
      null,
      'If an unverified account exists with that email, a verification link has been sent.'
    );
  });

  public changePassword = asyncHandler(
    async (req: AuthenticatedRequest, res: Response): Promise<void> => {
      if (!req.user) {
        throw new UnauthorizedError('Authentication required');
      }

      const validatedInput = changePasswordSchema.parse(req.body);
      await this.service.changePassword(req.user.id, validatedInput);
      clearAuthCookies(res);

      ApiResponse.success(
        res,
        null,
        'Password changed successfully. Please log in again with your new password.'
      );
    }
  );

  public googleAuth = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const validatedInput = googleAuthSchema.parse(req.body);
    const result = await this.service.loginWithGoogle(validatedInput);

    setAuthCookies(res, result.tokens);

    ApiResponse.success(
      res,
      {
        user: result.user,
        accessToken: result.tokens.accessToken,
      },
      'Authenticated with Google successfully'
    );
  });
}

export const authController = new AuthController();

import nodemailer, { Transporter, SentMessageInfo } from 'nodemailer';
import { config } from '../config/index.js';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * EmailService: Core transactional email delivery adapter.
 * NOTE(Phase-04, Plan 04-03): Direct calls will be encapsulated in BullMQ job workers
 * for persistent message retries, exponential backoffs, and outbound SMTP rate-limiting.
 */
export class EmailService {
  private transporter: Transporter | null = null;
  private isEthereal = false;

  /**
   * Lazily initializes the Nodemailer Transporter.
   * If production SMTP credentials exist, connects using them.
   * If in development/test without credentials, creates an Ethereal disposable inbox.
   */
  private async getTransporter(): Promise<Transporter> {
    if (this.transporter) {
      return this.transporter;
    }

    const isResendConfigured = Boolean(
      config.RESEND_API_KEY &&
        config.RESEND_API_KEY.trim() !== '' &&
        !config.RESEND_API_KEY.includes('your_')
    );
    const isSendgridConfigured = Boolean(
      config.SENDGRID_API_KEY &&
        config.SENDGRID_API_KEY.trim() !== '' &&
        !config.SENDGRID_API_KEY.includes('your_')
    );

    if (isResendConfigured) {
      this.transporter = nodemailer.createTransport({
        host: 'smtp.resend.com',
        port: 465,
        secure: true,
        auth: {
          user: 'resend',
          pass: config.RESEND_API_KEY,
        },
      });
      this.isEthereal = false;
    } else if (isSendgridConfigured) {
      this.transporter = nodemailer.createTransport({
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: {
          user: 'apikey',
          pass: config.SENDGRID_API_KEY,
        },
      });
      this.isEthereal = false;
    } else if (config.SMTP_HOST && config.SMTP_USER && config.SMTP_PASS) {
      this.transporter = nodemailer.createTransport({
        host: config.SMTP_HOST,
        port: config.SMTP_PORT,
        secure: config.SMTP_PORT === 465,
        auth: {
          user: config.SMTP_USER,
          pass: config.SMTP_PASS,
        },
      });
      this.isEthereal = false;
    } else {
      // In development or test without explicit SMTP, provision an Ethereal disposable inbox
      const testAccount = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      this.isEthereal = true;
    }

    return this.transporter;
  }

  /**
   * Sends an email and prints a test preview URL in dev/test.
   */
  public async sendMail(options: EmailOptions): Promise<SentMessageInfo> {
    const transporter = await this.getTransporter();

    // Resend sandbox automatically authorizes onboarding@resend.dev without domain verification
    let fromAddress = config.SMTP_FROM;
    if (config.RESEND_API_KEY && (config.SMTP_FROM.includes('curalink.health') || config.SMTP_FROM.includes('proroute.health'))) {
      fromAddress = 'CuraLink Health <onboarding@resend.dev>';
    }

    const info = await transporter.sendMail({
      from: fromAddress,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    });

    if (this.isEthereal || config.NODE_ENV !== 'production') {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log(`✉️ [EmailService] Preview delivered email: ${previewUrl}`);
      }
    }

    return info;
  }

  public async sendVerificationEmail(to: string, rawToken: string): Promise<void> {
    const verificationUrl = `${config.CLIENT_URL}/verify-email?token=${rawToken}`;
    const subject = 'Verify your CuraLink Health account';
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; background-color: #f8fafc; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #0284c7; margin: 0; font-size: 28px; font-weight: 800;">CuraLink Health</h1>
          <p style="color: #64748b; margin-top: 4px; font-size: 14px;">Secure Healthcare Appointment Platform</p>
        </div>
        <div style="background-color: #ffffff; padding: 32px; border-radius: 8px; border: 1px solid #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <h2 style="margin-top: 0; color: #0f172a; font-size: 20px;">Verify your email address</h2>
          <p style="color: #475569; font-size: 15px; line-height: 1.6;">
            Welcome to CuraLink Health! Please verify your email address to activate your account and complete your healthcare profile.
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${verificationUrl}" style="background-color: #0284c7; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #64748b; font-size: 13px; line-height: 1.5; margin-bottom: 0;">
            This link will expire in 24 hours. If you did not create a CuraLink account, please ignore this email.
          </p>
        </div>
      </div>
    `;

    await this.sendMail({
      to,
      subject,
      html,
      text: `Welcome to CuraLink! Please verify your email by clicking the following link: ${verificationUrl} (Expires in 24 hours).`,
    });
  }

  public async sendPasswordResetEmail(to: string, rawToken: string): Promise<void> {
    const resetUrl = `${config.CLIENT_URL}/reset-password?token=${rawToken}`;
    const subject = 'Reset your CuraLink password';
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; background-color: #f8fafc; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #0284c7; margin: 0; font-size: 28px; font-weight: 800;">CuraLink Health</h1>
          <p style="color: #64748b; margin-top: 4px; font-size: 14px;">Secure Healthcare Appointment Platform</p>
        </div>
        <div style="background-color: #ffffff; padding: 32px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h2 style="color: #0f172a; margin-top: 0; font-size: 20px;">Password Reset Request</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            We received a request to reset the password for your CuraLink account. Click the button below to choose a new password:
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${resetUrl}" style="background-color: #0284c7; color: #ffffff; padding: 14px 28px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 16px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p style="font-size: 14px; color: #64748b; line-height: 1.5;">
            This link is valid for <strong>15 minutes</strong>. If you did not request a password reset, you can safely ignore this email; your account remains secure.
          </p>
        </div>
      </div>
    `;

    await this.sendMail({
      to,
      subject,
      html,
      text: `Reset your CuraLink password by visiting: ${resetUrl}. This link is valid for 15 minutes.`,
    });
  }

  public async sendPasswordChangedAlert(to: string): Promise<void> {
    const subject = 'Security Alert: Your CuraLink password was changed';
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; background-color: #f8fafc; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #0284c7; margin: 0; font-size: 28px; font-weight: 800;">CuraLink Health</h1>
        </div>
        <div style="background-color: #ffffff; padding: 32px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h2 style="color: #0f172a; margin-top: 0; font-size: 20px;">Password Changed</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            The password for your CuraLink account was recently changed. All other active sessions on your devices have been logged out for your security.
          </p>
          <p style="font-size: 14px; color: #dc2626; font-weight: 600;">
            If you did not make this change, please contact support immediately.
          </p>
        </div>
      </div>
    `;

    await this.sendMail({
      to,
      subject,
      html,
      text: 'Security Alert: Your CuraLink password was changed. If you did not make this change, please contact support immediately.',
    });
  }

  public async sendAppointmentConfirmedEmail(
    to: string,
    details: { doctorName?: string; patientName?: string; startTimeUtc?: string; endTimeUtc?: string }
  ): Promise<void> {
    const subject = 'Appointment Confirmed - CuraLink Health';
    const dateFormatted = details.startTimeUtc ? new Date(details.startTimeUtc).toUTCString() : 'Scheduled time';
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; background-color: #f8fafc; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #0284c7; margin: 0; font-size: 28px; font-weight: 800;">CuraLink Health</h1>
        </div>
        <div style="background-color: #ffffff; padding: 32px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h2 style="color: #0f172a; margin-top: 0; font-size: 20px;">Your Appointment is Confirmed!</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            Your consultation with <strong>${details.doctorName || 'your doctor'}</strong> has been confirmed.
          </p>
          <div style="background-color: #f1f5f9; padding: 16px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 4px 0; font-size: 14px;"><strong>Date & Time (UTC):</strong> ${dateFormatted}</p>
          </div>
          <p style="font-size: 13px; color: #64748b;">
            Please log into your dashboard at least 5 minutes before your scheduled start time.
          </p>
        </div>
      </div>
    `;

    await this.sendMail({
      to,
      subject,
      html,
      text: `Your appointment with ${details.doctorName || 'your doctor'} at ${dateFormatted} is confirmed.`,
    });
  }

  public async sendAppointmentCancelledEmail(
    to: string,
    details: { doctorName?: string; patientName?: string; startTimeUtc?: string; reason?: string }
  ): Promise<void> {
    const subject = 'Appointment Cancelled - CuraLink Health';
    const dateFormatted = details.startTimeUtc ? new Date(details.startTimeUtc).toUTCString() : 'Scheduled time';
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; background-color: #f8fafc; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #0284c7; margin: 0; font-size: 28px; font-weight: 800;">CuraLink Health</h1>
        </div>
        <div style="background-color: #ffffff; padding: 32px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h2 style="color: #dc2626; margin-top: 0; font-size: 20px;">Appointment Cancelled</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            The consultation scheduled for <strong>${dateFormatted}</strong> has been cancelled.
          </p>
          ${details.reason ? `<p style="font-size: 14px; color: #64748b;"><strong>Reason:</strong> ${details.reason}</p>` : ''}
          <p style="font-size: 13px; color: #64748b; margin-top: 20px;">
            You can visit CuraLink at any time to book another available slot.
          </p>
        </div>
      </div>
    `;

    await this.sendMail({
      to,
      subject,
      html,
      text: `Your appointment scheduled for ${dateFormatted} was cancelled. ${details.reason ? `Reason: ${details.reason}` : ''}`,
    });
  }

  public async sendAdminInvitationEmail(
    to: string,
    inviteUrl: string,
    inviterName: string = 'Platform Governance'
  ): Promise<void> {
    const subject = 'Administrative Invitation - CuraLink Operations Portal';
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1e293b; background-color: #f8fafc; border-radius: 8px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #0284c7; margin: 0; font-size: 28px; font-weight: 800;">CuraLink Health</h1>
          <p style="color: #64748b; font-size: 12px; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px;">Administrative Security Gateway</p>
        </div>
        <div style="background-color: #ffffff; padding: 32px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h2 style="color: #0f172a; margin-top: 0; font-size: 20px;">You've Been Invited to Join Clinical Operations</h2>
          <p style="font-size: 15px; line-height: 1.6; color: #334155;">
            <strong>${inviterName}</strong> has granted you administrative access to the CuraLink Healthcare platform.
          </p>
          <p style="font-size: 14px; line-height: 1.6; color: #475569;">
            To activate your administrative account and set your confidential credentials, please click the secure link below. This invitation will expire in 48 hours.
          </p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${inviteUrl}" style="background-color: #0284c7; color: #ffffff; padding: 12px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; display: inline-block;">
              Activate Administrative Account
            </a>
          </div>
          <p style="font-size: 12px; color: #94a3b8; line-height: 1.5; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
            If button doesn't work, copy and paste this URL into your browser:<br />
            <a href="${inviteUrl}" style="color: #0284c7; word-break: break-all;">${inviteUrl}</a>
          </p>
          <p style="font-size: 11px; color: #94a3b8; margin-top: 16px;">
            If you were not expecting this invitation, please disregard this email. All administrative access events are audited under HIPAA § 164.312.
          </p>
        </div>
      </div>
    `;

    await this.sendMail({
      to,
      subject,
      html,
      text: `You have been invited by ${inviterName} to join the CuraLink administrative team. Click here to activate your account: ${inviteUrl}`,
    });
  }
}

export const emailService = new EmailService();
export default emailService;

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly config: ConfigService) {
    const user = config.get<string>('MAIL_USER');
    const pass = config.get<string>('MAIL_PASS');
    if (user && pass) {
      this.transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
    }
  }

  async sendVerificationEmail(to: string, link: string): Promise<void> {
    await this.send(
      to,
      'Verify your email - Loan Management System',
      `Welcome! Please verify your email by opening this link:\n\n${link}\n\nThis link expires in 24 hours.`,
      `Verification link for ${to}: ${link}`,
    );
  }

  async sendNotificationEmail(to: string, subject: string, text: string): Promise<void> {
    await this.send(to, subject, text, `Email to ${to} (${subject}): ${text}`);
  }

  private async send(to: string, subject: string, text: string, fallbackLog: string) {
    if (!this.transporter) {
      this.logger.warn(`Mail not configured. ${fallbackLog}`);
      return;
    }
    try {
      await this.transporter.sendMail({ from: this.config.get<string>('MAIL_USER'), to, subject, text });
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}: ${(error as Error).message}`);
      this.logger.warn(fallbackLog);
    }
  }
}
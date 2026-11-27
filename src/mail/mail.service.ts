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
    if (!this.transporter) {
      this.logger.warn(`Mail not configured. Verification link for ${to}: ${link}`);
      return;
    }
    try {
      await this.transporter.sendMail({
        from: this.config.get<string>('MAIL_USER'),
        to,
        subject: 'Verify your email - Loan Management System',
        text: `Welcome! Please verify your email by opening this link:\n\n${link}\n\nThis link expires in 24 hours.`,
      });
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}: ${(error as Error).message}`);
      this.logger.warn(`Verification link for ${to}: ${link}`);
    }
  }
}
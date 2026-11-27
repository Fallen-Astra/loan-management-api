import {
  BadRequestException, ConflictException, ForbiddenException, Injectable,
  InternalServerErrorException, UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { RoleName } from '../common/role.enum';
import { MailService } from '../mail/mail.service';
import { Notification } from '../notifications/notification.entity';
import { Role } from '../roles/role.entity';
import { User } from '../users/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    @InjectRepository(Notification) private readonly notifications: Repository<Notification>,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.users.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email is already registered.');

    const role = await this.roles.findOne({ where: { roleName: RoleName.Borrower } });
    if (!role) throw new InternalServerErrorException('Borrower role is not set up.');

    const user = await this.users.save(
      this.users.create({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        passwordHash: await bcrypt.hash(dto.password, 10),
        isEmailVerified: false,
        role,
      }),
    );

    const token = await this.jwt.signAsync(
      { sub: user.userId, purpose: 'verify-email' },
      { expiresIn: 86400 },
    );
    const baseUrl = this.config.get<string>('APP_BASE_URL') ?? 'http://localhost:3000';
    await this.mail.sendVerificationEmail(
      user.email,
      `${baseUrl}/api/v1/auth/verify-email?token=${token}`,
    );
    await this.notifications.save(
      this.notifications.create({
        user,
        message: 'Verification email sent.',
        type: 'Email',
      }),
    );

    return {
      userId: user.userId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: role.roleName,
      isEmailVerified: user.isEmailVerified,
      message: 'Registered. Please check your email to verify your account.',
    };
  }

  async verifyEmail(token: string) {
    let payload: { sub: number; purpose?: string };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new BadRequestException('Invalid or expired verification link.');
    }
    if (payload.purpose !== 'verify-email') {
      throw new BadRequestException('Invalid or expired verification link.');
    }
    const user = await this.users.findOne({ where: { userId: payload.sub } });
    if (!user) throw new BadRequestException('Invalid or expired verification link.');
    if (user.isEmailVerified) return { message: 'Email is already verified.' };
    user.isEmailVerified = true;
    await this.users.save(user);
    return { message: 'Email verified. You can now log in.' };
  }

  async login(dto: LoginDto) {
    const user = await this.users.findOne({
      where: { email: dto.email },
      relations: { role: true },
    });
    const valid = user ? await bcrypt.compare(dto.password, user.passwordHash) : false;
    if (!user || !valid) throw new UnauthorizedException('Invalid email or password.');
    if (!user.isEmailVerified) {
      throw new ForbiddenException('Please verify your email before logging in.');
    }
    const accessToken = await this.jwt.signAsync({
      sub: user.userId,
      role: user.role.roleName,
    });
    return {
      accessToken,
      tokenType: 'Bearer',
      user: {
        userId: user.userId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role.roleName,
      },
    };
  }

  async getProfile(userId: number) {
    const user = await this.users.findOne({
      where: { userId },
      relations: { role: true },
    });
    if (!user) throw new UnauthorizedException('User no longer exists.');
    return {
      userId: user.userId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role.roleName,
      isEmailVerified: user.isEmailVerified,
      dateRegistered: user.dateRegistered,
    };
  }
}
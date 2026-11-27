import {
  CanActivate, ExecutionContext, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthRequest } from './auth.types';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const [type, token] = req.headers['authorization']?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing or invalid token.');
    }
    try {
      const payload = await this.jwt.verifyAsync<{
        sub: number; role?: string; purpose?: string;
      }>(token);
      // verification-email tokens must never work as login tokens
      if (payload.purpose || !payload.role) throw new Error('Wrong token type');
      req.user = { userId: payload.sub, role: payload.role };
    } catch {
      throw new UnauthorizedException('Invalid or expired token.');
    }
    return true;
  }
}
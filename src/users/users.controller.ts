import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { RegisterDto } from '../auth/dto/register.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly auth: AuthService) {}

  // Public registration endpoint (Lab 05, endpoint #4)
  @Post()
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }
}
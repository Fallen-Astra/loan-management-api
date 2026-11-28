import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Loan } from '../loans/loan.entity';
import { Notification } from '../notifications/notification.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './user.entity';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([User, Loan, Notification])],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
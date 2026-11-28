import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { LoanTypesModule } from './loan-types/loan-types.module';
import { LoansModule } from './loans/loans.module';
import { PaymentsModule } from './payments/payments.module';
import { Role } from './roles/role.entity';
import { User } from './users/user.entity';
import { LoanType } from './loan-types/loan-type.entity';
import { Loan } from './loans/loan.entity';
import { RepaymentSchedule } from './repayment-schedules/repayment-schedule.entity';
import { Payment } from './payments/payment.entity';
import { Notification } from './notifications/notification.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: parseInt(config.get<string>('DB_PORT') ?? '3306', 10),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true, // development only
      }),
    }),
    TypeOrmModule.forFeature([
      Role, User, LoanType, Loan, RepaymentSchedule, Payment, Notification,
    ]),
    AuthModule,
    UsersModule,
    RolesModule,
    LoanTypesModule,
    LoansModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
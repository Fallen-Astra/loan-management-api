import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoanType } from '../loan-types/loan-type.entity';
import { MailModule } from '../mail/mail.module';
import { Notification } from '../notifications/notification.entity';
import { RepaymentSchedule } from '../repayment-schedules/repayment-schedule.entity';
import { LoansController } from './loans.controller';
import { LoansService } from './loans.service';
import { Loan } from './loan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Loan, LoanType, RepaymentSchedule, Notification]),
    MailModule,
  ],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
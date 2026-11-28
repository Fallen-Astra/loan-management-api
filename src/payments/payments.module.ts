import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Loan } from '../loans/loan.entity';
import { MailModule } from '../mail/mail.module';
import { Notification } from '../notifications/notification.entity';
import { RepaymentSchedule } from '../repayment-schedules/repayment-schedule.entity';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { Payment } from './payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, RepaymentSchedule, Loan, Notification]),
    MailModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
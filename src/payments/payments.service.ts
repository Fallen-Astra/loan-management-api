import {
  BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { AuthUser } from '../auth/auth.types';
import { RoleName } from '../common/role.enum';
import { LoanStatus } from '../loans/loan-status';
import { Loan } from '../loans/loan.entity';
import { MailService } from '../mail/mail.service';
import { Notification } from '../notifications/notification.entity';
import { RepaymentSchedule } from '../repayment-schedules/repayment-schedule.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Payment } from './payment.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment) private readonly payments: Repository<Payment>,
    @InjectRepository(RepaymentSchedule) private readonly schedules: Repository<RepaymentSchedule>,
    @InjectRepository(Notification) private readonly notifications: Repository<Notification>,
    private readonly mail: MailService,
  ) {}

  private toResponse(p: Payment, scheduleId: number) {
    return {
      paymentId: p.paymentId,
      scheduleId,
      amountPaid: p.amountPaid,
      paymentDate: p.paymentDate,
      paymentMethod: p.paymentMethod,
    };
  }

  async findAll(scheduleId: number, requester: AuthUser) {
    const schedule = await this.schedules.findOne({
      where: { scheduleId },
      relations: { loan: { borrower: true } },
    });
    if (!schedule) throw new NotFoundException('Repayment schedule not found.');
    if (
      requester.role !== RoleName.LoanOfficer &&
      schedule.loan.borrower.userId !== requester.userId
    ) {
      throw new ForbiddenException('You can only access your own payments.');
    }
    const list = await this.payments.find({
      where: { schedule: { scheduleId } },
      order: { paymentId: 'ASC' },
    });
    return list.map((p) => this.toResponse(p, scheduleId));
  }

  async create(scheduleId: number, dto: CreatePaymentDto) {
    const schedule = await this.schedules.findOne({
      where: { scheduleId },
      relations: { loan: { borrower: true }, payments: true },
    });
    if (!schedule) throw new NotFoundException('Repayment schedule not found.');
    if (schedule.loan.status !== LoanStatus.Approved) {
      throw new ConflictException('Payments can only be recorded for approved loans.');
    }
    if (schedule.status === 'Paid') {
      throw new ConflictException('This installment is already paid.');
    }

    const paidCents = schedule.payments.reduce((sum, p) => sum + Math.round(p.amountPaid * 100), 0);
    const remainingCents = Math.round(schedule.amountDue * 100) - paidCents;
    const paymentCents = Math.round(dto.amountPaid * 100);
    if (paymentCents > remainingCents) {
      throw new BadRequestException(
        `amountPaid exceeds the remaining balance of ${(remainingCents / 100).toFixed(2)}.`,
      );
    }
    const fullyPaid = paymentCents === remainingCents;
    const loanId = schedule.loan.loanId;
    let loanStatus: string = schedule.loan.status;

    const saved = await this.payments.manager.transaction(async (em) => {
      const payment = await em.save(
        Payment,
        em.create(Payment, {
          schedule: { scheduleId },
          amountPaid: dto.amountPaid,
          paymentMethod: dto.paymentMethod,
        }),
      );
      await em.update(RepaymentSchedule, { scheduleId }, { status: fullyPaid ? 'Paid' : 'Partial' });
      if (fullyPaid) {
        const unpaid = await em.count(RepaymentSchedule, {
          where: { loan: { loanId }, status: Not('Paid') },
        });
        if (unpaid === 0) {
          await em.update(Loan, { loanId }, { status: LoanStatus.Completed });
          loanStatus = LoanStatus.Completed;
        }
      }
      return payment;
    });

    const message =
      `A payment of ${dto.amountPaid.toFixed(2)} was received for the installment due ` +
      `${schedule.dueDate}.`;
    await this.notifications.save(
      this.notifications.create({
        user: { userId: schedule.loan.borrower.userId },
        message,
        type: 'Email',
      }),
    );
    await this.mail.sendNotificationEmail(schedule.loan.borrower.email, 'Payment received', message);

    const reloaded = await this.payments.findOne({ where: { paymentId: saved.paymentId } });
    return {
      ...this.toResponse(reloaded ?? saved, scheduleId),
      scheduleStatus: fullyPaid ? 'Paid' : 'Partial',
      loanStatus,
    };
  }
}
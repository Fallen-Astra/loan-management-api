import {
  BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { AuthUser } from '../auth/auth.types';
import { RoleName } from '../common/role.enum';
import { LoanType } from '../loan-types/loan-type.entity';
import { MailService } from '../mail/mail.service';
import { Notification } from '../notifications/notification.entity';
import { RepaymentSchedule } from '../repayment-schedules/repayment-schedule.entity';
import { User } from '../users/user.entity';
import { CreateLoanDto } from './dto/create-loan.dto';
import { ListLoansQueryDto } from './dto/list-loans-query.dto';
import { UpdateLoanStatusDto } from './dto/update-loan-status.dto';
import { LoanStatus } from './loan-status';
import { Loan } from './loan.entity';

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan) private readonly loans: Repository<Loan>,
    @InjectRepository(LoanType) private readonly loanTypes: Repository<LoanType>,
    @InjectRepository(RepaymentSchedule) private readonly schedules: Repository<RepaymentSchedule>,
    @InjectRepository(Notification) private readonly notifications: Repository<Notification>,
    private readonly mail: MailService,
  ) {}

  private person(user: User | null) {
    return user ? { userId: user.userId, firstName: user.firstName, lastName: user.lastName } : null;
  }

  private toResponse(loan: Loan) {
    return {
      loanId: loan.loanId,
      borrower: this.person(loan.borrower),
      loanType: { loanTypeId: loan.loanType.loanTypeId, typeName: loan.loanType.typeName },
      approvedBy: this.person(loan.approvedBy),
      principalAmount: loan.principalAmount,
      interestRate: loan.interestRate,
      termMonths: loan.termMonths,
      status: loan.status,
      dateApplied: loan.dateApplied,
      dateApproved: loan.dateApproved,
    };
  }

  private async loadLoan(id: number): Promise<Loan> {
    const loan = await this.loans.findOne({
      where: { loanId: id },
      relations: { borrower: true, loanType: true, approvedBy: true },
    });
    if (!loan) throw new NotFoundException('Loan not found.');
    return loan;
  }

  private assertOwnerOrOfficer(loan: Loan, requester: AuthUser) {
    if (requester.role !== RoleName.LoanOfficer && loan.borrower.userId !== requester.userId) {
      throw new ForbiddenException('You can only access your own loans.');
    }
  }

  // Simple interest: total = principal x (1 + annual rate x months / 12), in cents.
  private totalCents(principal: number, rate: number, term: number): number {
    return Math.round(principal * (1 + (rate / 100) * (term / 12)) * 100);
  }

  private addMonths(base: Date, months: number): string {
    const target = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + months, 1));
    const lastDay = new Date(
      Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
    ).getUTCDate();
    target.setUTCDate(Math.min(base.getUTCDate(), lastDay));
    return target.toISOString().slice(0, 10);
  }

  private buildSchedule(loan: Loan, approvedAt: Date): RepaymentSchedule[] {
    const total = this.totalCents(loan.principalAmount, loan.interestRate, loan.termMonths);
    const base = Math.floor(total / loan.termMonths);
    const remainder = total - base * loan.termMonths;
    return Array.from({ length: loan.termMonths }, (_, i) =>
      this.schedules.create({
        loan: { loanId: loan.loanId },
        dueDate: this.addMonths(approvedAt, i + 1),
        amountDue: (i === loan.termMonths - 1 ? base + remainder : base) / 100,
        status: 'Unpaid',
      }),
    );
  }

  private async notify(user: User, subject: string, message: string) {
    await this.notifications.save(
      this.notifications.create({ user: { userId: user.userId }, message, type: 'Email' }),
    );
    await this.mail.sendNotificationEmail(user.email, subject, message);
  }

  async findAll(requester: AuthUser, query: ListLoansQueryDto) {
    const where: FindOptionsWhere<Loan> = {};
    if (requester.role !== RoleName.LoanOfficer) where.borrower = { userId: requester.userId };
    if (query.status) where.status = query.status;
    const list = await this.loans.find({
      where,
      relations: { borrower: true, loanType: true, approvedBy: true },
      order: { loanId: 'DESC' },
    });
    return list.map((l) => this.toResponse(l));
  }

  async findOne(id: number, requester: AuthUser) {
    const loan = await this.loadLoan(id);
    this.assertOwnerOrOfficer(loan, requester);
    return this.toResponse(loan);
  }

  async create(dto: CreateLoanDto, requester: AuthUser) {
    const loanType = await this.loanTypes.findOne({ where: { loanTypeId: dto.loanTypeId } });
    if (!loanType) throw new NotFoundException('Loan type not found.');
    if (dto.termMonths > loanType.maxTermMonths) {
      throw new BadRequestException(
        `termMonths exceeds the maximum of ${loanType.maxTermMonths} for this loan type.`,
      );
    }
    const total = this.totalCents(dto.principalAmount, loanType.interestRate, dto.termMonths);
    if (Math.floor(total / dto.termMonths) < 1) {
      throw new BadRequestException('principalAmount is too small for the chosen term.');
    }
    const saved = await this.loans.save(
      this.loans.create({
        borrower: { userId: requester.userId },
        loanType: { loanTypeId: loanType.loanTypeId },
        principalAmount: dto.principalAmount,
        interestRate: loanType.interestRate,
        termMonths: dto.termMonths,
        status: LoanStatus.Pending,
      }),
    );
    return this.toResponse(await this.loadLoan(saved.loanId));
  }

  async decide(id: number, dto: UpdateLoanStatusDto, officer: AuthUser) {
    const loan = await this.loadLoan(id);
    if (loan.status !== LoanStatus.Pending) {
      throw new ConflictException('Only pending loans can be approved or rejected.');
    }

    if (dto.status === 'Rejected') {
      loan.status = LoanStatus.Rejected;
      await this.loans.save(loan);
      await this.notify(
        loan.borrower,
        'Your loan request was rejected',
        `Your loan request #${loan.loanId} was rejected.`,
      );
      return this.toResponse(await this.loadLoan(id));
    }

    const approvedAt = new Date();
    await this.loans.manager.transaction(async (em) => {
      loan.status = LoanStatus.Approved;
      loan.approvedBy = { userId: officer.userId } as User;
      loan.dateApproved = approvedAt;
      await em.save(Loan, loan);
      await em.save(RepaymentSchedule, this.buildSchedule(loan, approvedAt));
    });
    await this.notify(
      loan.borrower,
      'Your loan request was approved',
      `Your loan request #${loan.loanId} for ${loan.principalAmount.toFixed(2)} was approved. ` +
        `A repayment schedule of ${loan.termMonths} monthly installments has been created.`,
    );
    return this.toResponse(await this.loadLoan(id));
  }

  async remove(id: number, requester: AuthUser) {
    const loan = await this.loadLoan(id);
    if (requester.role !== RoleName.Borrower || loan.borrower.userId !== requester.userId) {
      throw new ForbiddenException('Only the borrower can delete their own loan request.');
    }
    if (loan.status !== LoanStatus.Pending) {
      throw new ConflictException('Only pending loan requests can be deleted.');
    }
    await this.loans.delete(id);
  }

  async findSchedules(id: number, requester: AuthUser) {
    const loan = await this.loadLoan(id);
    this.assertOwnerOrOfficer(loan, requester);
    const list = await this.schedules.find({
      where: { loan: { loanId: id } },
      order: { dueDate: 'ASC', scheduleId: 'ASC' },
    });
    return list.map((s) => ({
      scheduleId: s.scheduleId,
      loanId: id,
      dueDate: s.dueDate,
      amountDue: s.amountDue,
      status: s.status,
    }));
  }
}
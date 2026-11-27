import {
  Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { LoanType } from '../loan-types/loan-type.entity';
import { RepaymentSchedule } from '../repayment-schedules/repayment-schedule.entity';
import { decimalTransformer } from '../common/decimal.transformer';

@Entity('Loan')
@Check('CHK_Loan_Principal', '`PrincipalAmount` > 0')
@Check('CHK_Loan_Term', '`TermMonths` > 0')
export class Loan {
  @PrimaryGeneratedColumn({ name: 'LoanID' })
  loanId: number;

  @ManyToOne(() => User, (user) => user.borrowedLoans, { nullable: false })
  @JoinColumn({ name: 'BorrowerID' })
  borrower: User;

  @ManyToOne(() => LoanType, (type) => type.loans, { nullable: false })
  @JoinColumn({ name: 'LoanTypeID' })
  loanType: LoanType;

  @ManyToOne(() => User, (user) => user.approvedLoans, { nullable: true })
  @JoinColumn({ name: 'ApprovedBy' })
  approvedBy: User | null;

  @Column({
    name: 'PrincipalAmount', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer,
  })
  principalAmount: number;

  @Column({
    name: 'InterestRate', type: 'decimal', precision: 5, scale: 2, transformer: decimalTransformer,
  })
  interestRate: number;

  @Column({ name: 'TermMonths', type: 'int' })
  termMonths: number;

  @Column({ name: 'Status', type: 'varchar', length: 20, default: 'Pending' })
  status: string;

  @CreateDateColumn({ name: 'DateApplied' })
  dateApplied: Date;

  @Column({ name: 'DateApproved', type: 'datetime', nullable: true })
  dateApproved: Date | null;

  @OneToMany(() => RepaymentSchedule, (schedule) => schedule.loan)
  schedules: RepaymentSchedule[];
}
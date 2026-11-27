import {
  Check, Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity';
import { Payment } from '../payments/payment.entity';
import { decimalTransformer } from '../common/decimal.transformer';

@Entity('repaymentschedule')
@Check('CHK_Schedule_AmountDue', '`AmountDue` > 0')
export class RepaymentSchedule {
  @PrimaryGeneratedColumn({ name: 'ScheduleID' })
  scheduleId: number;

  @ManyToOne(() => Loan, (loan) => loan.schedules, { nullable: false })
  @JoinColumn({ name: 'LoanID' })
  loan: Loan;

  @Column({ name: 'DueDate', type: 'date' })
  dueDate: string;

  @Column({
    name: 'AmountDue', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer,
  })
  amountDue: number;

  @Column({ name: 'Status', type: 'varchar', length: 20, default: 'Unpaid' })
  status: string;

  @OneToMany(() => Payment, (payment) => payment.schedule)
  payments: Payment[];
}
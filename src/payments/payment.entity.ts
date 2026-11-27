import {
  Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn,
} from 'typeorm';
import { RepaymentSchedule } from '../repayment-schedules/repayment-schedule.entity';
import { decimalTransformer } from '../common/decimal.transformer';

@Entity('Payment')
@Check('CHK_Payment_AmountPaid', '`AmountPaid` > 0')
export class Payment {
  @PrimaryGeneratedColumn({ name: 'PaymentID' })
  paymentId: number;

  @ManyToOne(() => RepaymentSchedule, (schedule) => schedule.payments, { nullable: false })
  @JoinColumn({ name: 'ScheduleID' })
  schedule: RepaymentSchedule;

  @Column({
    name: 'AmountPaid', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer,
  })
  amountPaid: number;

  @CreateDateColumn({ name: 'PaymentDate' })
  paymentDate: Date;

  @Column({ name: 'PaymentMethod', type: 'varchar', length: 30 })
  paymentMethod: string;
}
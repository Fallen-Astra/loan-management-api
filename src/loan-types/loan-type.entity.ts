import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Loan } from '../loans/loan.entity';
import { decimalTransformer } from '../common/decimal.transformer';

@Entity('LoanType')
@Check('CHK_LoanType_InterestRate', '`InterestRate` >= 0')
@Check('CHK_LoanType_MaxTerm', '`MaxTermMonths` > 0')
export class LoanType {
  @PrimaryGeneratedColumn({ name: 'LoanTypeID' })
  loanTypeId: number;

  @Column({ name: 'TypeName', type: 'varchar', length: 50, unique: true })
  typeName: string;

  @Column({
    name: 'InterestRate', type: 'decimal', precision: 5, scale: 2, transformer: decimalTransformer,
  })
  interestRate: number;

  @Column({ name: 'MaxTermMonths', type: 'int' })
  maxTermMonths: number;

  @OneToMany(() => Loan, (loan) => loan.loanType)
  loans: Loan[];
}
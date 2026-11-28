import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Loan } from '../loans/loan.entity';
import { LoanType } from './loan-type.entity';
import { LoanTypesController } from './loan-types.controller';
import { LoanTypesService } from './loan-types.service';

@Module({
  imports: [TypeOrmModule.forFeature([LoanType, Loan])],
  controllers: [LoanTypesController],
  providers: [LoanTypesService],
})
export class LoanTypesModule {}
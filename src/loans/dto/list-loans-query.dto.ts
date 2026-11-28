import { IsIn, IsOptional } from 'class-validator';
import { LOAN_STATUSES } from '../loan-status';

export class ListLoansQueryDto {
  @IsOptional() @IsIn(LOAN_STATUSES)
  status?: string;
}
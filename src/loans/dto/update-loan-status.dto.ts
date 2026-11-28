import { IsIn } from 'class-validator';

export class UpdateLoanStatusDto {
  @IsIn(['Approved', 'Rejected'])
  status: string;
}
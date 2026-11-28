import { IsInt, IsNumber, Max, Min } from 'class-validator';

export class CreateLoanDto {
  @IsInt() @Min(1)
  loanTypeId: number;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) @Max(10000000)
  principalAmount: number;

  @IsInt() @Min(1) @Max(600)
  termMonths: number;
}
import { IsInt, IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateLoanTypeDto {
  @IsString() @IsNotEmpty() @MaxLength(50)
  typeName: string;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) @Max(100)
  interestRate: number;

  @IsInt() @Min(1) @Max(600)
  maxTermMonths: number;
}
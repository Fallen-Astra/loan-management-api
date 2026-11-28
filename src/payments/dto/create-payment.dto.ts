import { IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) @Max(10000000)
  amountPaid: number;

  @IsString() @IsNotEmpty() @MaxLength(30)
  paymentMethod: string;
}
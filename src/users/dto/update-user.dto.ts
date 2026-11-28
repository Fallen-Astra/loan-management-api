import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateUserDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(50)
  firstName?: string;

  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(50)
  lastName?: string;

  @IsOptional() @IsString() @MinLength(8) @MaxLength(72)
  password?: string;
}
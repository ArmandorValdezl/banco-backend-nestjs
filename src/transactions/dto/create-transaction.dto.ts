import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';

export class CreateTransactionDto {
  @IsString()
  @IsNotEmpty()
  receiverAccountNumber: string;

  @IsNumber()
  @IsPositive()
  amount: number;
}
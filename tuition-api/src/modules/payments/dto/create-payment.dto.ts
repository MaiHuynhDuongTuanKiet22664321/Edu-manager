import {
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsMongoId,
  IsString,
  Min,
  IsDateString,
} from 'class-validator';

export class CreatePaymentDto {
  @IsMongoId()
  @IsNotEmpty()
  tuitionFeeId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsDateString()
  @IsOptional()
  paidAt?: string;

  @IsString()
  @IsOptional()
  transferContent?: string;

  @IsString()
  @IsOptional()
  bankRef?: string;

  @IsString()
  @IsOptional()
  note?: string;
}

export class ReconcilePaymentDto {
  @IsString()
  @IsNotEmpty()
  transferContent: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsOptional()
  bankRef?: string;

  @IsDateString()
  @IsOptional()
  paidAt?: string;
}

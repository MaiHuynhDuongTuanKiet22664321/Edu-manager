import {
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsMongoId,
  IsString,
  Min,
  Max,
  IsDateString,
} from 'class-validator';

export class CreateTuitionFeeDto {
  @IsMongoId()
  @IsNotEmpty()
  studentId: string;

  @IsMongoId()
  @IsNotEmpty()
  classId: string;

  @IsNumber()
  @Min(1)
  @Max(12)
  month: number;

  @IsNumber()
  @Min(2020)
  year: number;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsString()
  @IsOptional()
  note?: string;
}

export class GenerateMonthlyFeesDto {
  @IsMongoId()
  @IsNotEmpty()
  classId: string;

  @IsNumber()
  @Min(1)
  @Max(12)
  month: number;

  @IsNumber()
  @Min(2020)
  year: number;

  @IsDateString()
  @IsOptional()
  dueDate?: string;
}

export class UpdateTuitionFeeStatusDto {
  @IsString()
  @IsNotEmpty()
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';

  @IsString()
  @IsOptional()
  note?: string;
}

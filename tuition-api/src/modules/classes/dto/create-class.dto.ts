import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsMongoId,
  MaxLength,
  Min,
  Matches,
} from 'class-validator';

export class CreateClassDto {
  @IsMongoId()
  @IsNotEmpty()
  schoolId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  @Matches(/^[A-Z0-9]+$/, {
    message: 'Code must contain only uppercase letters and numbers',
  })
  code: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsNumber()
  @Min(0)
  feePerMonth: number;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  schedule?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  teacher?: string;
}

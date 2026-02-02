import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  IsMongoId,
  IsDateString,
  MaxLength,
  Matches,
} from 'class-validator';

export class CreateStudentDto {
  @IsMongoId()
  @IsNotEmpty()
  classId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @Matches(/^[A-Z0-9]+$/, {
    message: 'Student code must contain only uppercase letters and numbers',
  })
  studentCode: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  phone?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  parentName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  parentPhone?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  address?: string;

  @IsDateString()
  @IsOptional()
  enrollDate?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  note?: string;
}

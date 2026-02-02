import { PartialType, OmitType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional, IsMongoId } from 'class-validator';
import { CreateStudentDto } from './create-student.dto';

export class UpdateStudentDto extends PartialType(
  OmitType(CreateStudentDto, ['studentCode'] as const),
) {
  @IsMongoId()
  @IsOptional()
  classId?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

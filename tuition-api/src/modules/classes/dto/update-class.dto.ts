import { PartialType, OmitType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateClassDto } from './create-class.dto';

export class UpdateClassDto extends PartialType(
  OmitType(CreateClassDto, ['schoolId'] as const),
) {
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

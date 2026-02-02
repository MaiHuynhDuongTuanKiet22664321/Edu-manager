import { CreateStudentDto } from './create-student.dto';
declare const UpdateStudentDto_base: import("@nestjs/mapped-types").MappedType<Partial<Omit<CreateStudentDto, "studentCode">>>;
export declare class UpdateStudentDto extends UpdateStudentDto_base {
    classId?: string;
    isActive?: boolean;
}
export {};

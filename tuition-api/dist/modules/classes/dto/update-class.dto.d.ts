import { CreateClassDto } from './create-class.dto';
declare const UpdateClassDto_base: import("@nestjs/mapped-types").MappedType<Partial<Omit<CreateClassDto, "schoolId">>>;
export declare class UpdateClassDto extends UpdateClassDto_base {
    isActive?: boolean;
}
export {};

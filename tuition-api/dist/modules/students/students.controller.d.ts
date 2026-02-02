import { StudentsService } from './students.service';
import { CreateStudentDto, UpdateStudentDto } from './dto';
export declare class StudentsController {
    private readonly studentsService;
    constructor(studentsService: StudentsService);
    create(createStudentDto: CreateStudentDto): Promise<import("./schemas/student.schema").Student>;
    findAll(classId?: string, schoolId?: string, search?: string, isActive?: boolean, page?: number, limit?: number): Promise<{
        data: any[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findByClass(classId: string): Promise<import("./schemas/student.schema").Student[]>;
    countByClass(classId: string): Promise<number>;
    findOne(id: string): Promise<import("./schemas/student.schema").Student>;
    update(id: string, updateStudentDto: UpdateStudentDto): Promise<import("./schemas/student.schema").Student>;
    remove(id: string): Promise<void>;
}

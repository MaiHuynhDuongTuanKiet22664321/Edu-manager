import { Model } from 'mongoose';
import { Student, StudentDocument } from './schemas/student.schema';
import { CreateStudentDto, UpdateStudentDto } from './dto';
export declare class StudentsService {
    private studentModel;
    constructor(studentModel: Model<StudentDocument>);
    create(createStudentDto: CreateStudentDto): Promise<Student>;
    findAll(query: {
        classId?: string;
        schoolId?: string;
        search?: string;
        isActive?: boolean;
        page?: number;
        limit?: number;
    }): Promise<{
        data: any[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<Student>;
    findByCode(code: string): Promise<Student>;
    update(id: string, updateStudentDto: UpdateStudentDto): Promise<Student>;
    remove(id: string): Promise<void>;
    findByClass(classId: string): Promise<Student[]>;
    countByClass(classId: string): Promise<number>;
}

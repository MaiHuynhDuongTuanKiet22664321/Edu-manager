import { Model, Types } from 'mongoose';
import { Class, ClassDocument } from './schemas/class.schema';
import { CreateClassDto, UpdateClassDto } from './dto';
export declare class ClassesService {
    private classModel;
    constructor(classModel: Model<ClassDocument>);
    create(createClassDto: CreateClassDto): Promise<Class>;
    findAll(query: {
        schoolId?: string;
        search?: string;
        isActive?: boolean;
        page?: number;
        limit?: number;
    }): Promise<{
        data: (import("mongoose").Document<unknown, {}, ClassDocument, {}, import("mongoose").DefaultSchemaOptions> & Class & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<Class>;
    findByCode(code: string): Promise<Class>;
    update(id: string, updateClassDto: UpdateClassDto): Promise<Class>;
    remove(id: string): Promise<void>;
    findBySchool(schoolId: string): Promise<Class[]>;
    getActiveClasses(): Promise<Class[]>;
}

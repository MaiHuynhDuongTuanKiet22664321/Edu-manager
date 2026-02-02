import { ClassesService } from './classes.service';
import { CreateClassDto, UpdateClassDto } from './dto';
export declare class ClassesController {
    private readonly classesService;
    constructor(classesService: ClassesService);
    create(createClassDto: CreateClassDto): Promise<import("./schemas/class.schema").Class>;
    findAll(schoolId?: string, search?: string, isActive?: boolean, page?: number, limit?: number): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("./schemas/class.schema").ClassDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/class.schema").Class & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: import("mongoose").Types.ObjectId;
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
    getActiveClasses(): Promise<import("./schemas/class.schema").Class[]>;
    findBySchool(schoolId: string): Promise<import("./schemas/class.schema").Class[]>;
    findOne(id: string): Promise<import("./schemas/class.schema").Class>;
    update(id: string, updateClassDto: UpdateClassDto): Promise<import("./schemas/class.schema").Class>;
    remove(id: string): Promise<void>;
}

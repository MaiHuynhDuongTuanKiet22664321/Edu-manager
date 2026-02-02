import { SchoolsService } from './schools.service';
import { CreateSchoolDto, UpdateSchoolDto } from './dto';
export declare class SchoolsController {
    private readonly schoolsService;
    constructor(schoolsService: SchoolsService);
    create(createSchoolDto: CreateSchoolDto): Promise<import("./schemas/school.schema").School>;
    findAll(search?: string, isActive?: boolean, page?: number, limit?: number): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("./schemas/school.schema").SchoolDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/school.schema").School & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    getActiveSchools(): Promise<import("./schemas/school.schema").School[]>;
    findOne(id: string): Promise<import("./schemas/school.schema").School>;
    update(id: string, updateSchoolDto: UpdateSchoolDto): Promise<import("./schemas/school.schema").School>;
    remove(id: string): Promise<void>;
}

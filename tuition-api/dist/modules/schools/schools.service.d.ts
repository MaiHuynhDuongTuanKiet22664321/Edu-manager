import { Model } from 'mongoose';
import { School, SchoolDocument } from './schemas/school.schema';
import { CreateSchoolDto, UpdateSchoolDto } from './dto';
export declare class SchoolsService {
    private schoolModel;
    constructor(schoolModel: Model<SchoolDocument>);
    create(createSchoolDto: CreateSchoolDto): Promise<School>;
    findAll(query: {
        search?: string;
        isActive?: boolean;
        page?: number;
        limit?: number;
    }): Promise<{
        data: (import("mongoose").Document<unknown, {}, SchoolDocument, {}, import("mongoose").DefaultSchemaOptions> & School & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    findOne(id: string): Promise<School>;
    findByCode(code: string): Promise<School>;
    update(id: string, updateSchoolDto: UpdateSchoolDto): Promise<School>;
    remove(id: string): Promise<void>;
    getActiveSchools(): Promise<School[]>;
}

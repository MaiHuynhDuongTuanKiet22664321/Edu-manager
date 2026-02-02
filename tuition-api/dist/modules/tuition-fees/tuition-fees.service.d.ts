import { Model, Types } from 'mongoose';
import { TuitionFee, TuitionFeeDocument, TuitionFeeStatus } from './schemas/tuition-fee.schema';
import { StudentDocument } from '../students/schemas/student.schema';
import { ClassDocument } from '../classes/schemas/class.schema';
import { CreateTuitionFeeDto, GenerateMonthlyFeesDto, UpdateTuitionFeeStatusDto } from './dto';
import { VietQRService } from '../../shared/vietqr';
export declare class TuitionFeesService {
    private tuitionFeeModel;
    private studentModel;
    private classModel;
    private vietQRService;
    constructor(tuitionFeeModel: Model<TuitionFeeDocument>, studentModel: Model<StudentDocument>, classModel: Model<ClassDocument>, vietQRService: VietQRService);
    private generateTransferCode;
    create(createTuitionFeeDto: CreateTuitionFeeDto): Promise<TuitionFee>;
    generateMonthlyFees(dto: GenerateMonthlyFeesDto): Promise<{
        created: number;
        skipped: number;
        fees: TuitionFee[];
    }>;
    findAll(query: {
        classId?: string;
        studentId?: string;
        month?: number;
        year?: number;
        status?: TuitionFeeStatus;
        page?: number;
        limit?: number;
    }): Promise<{
        data: (import("mongoose").Document<unknown, {}, TuitionFeeDocument, {}, import("mongoose").DefaultSchemaOptions> & TuitionFee & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    findOne(id: string): Promise<TuitionFee>;
    findByTransferCode(transferCode: string): Promise<TuitionFee | null>;
    updateStatus(id: string, updateDto: UpdateTuitionFeeStatusDto): Promise<TuitionFee>;
    getClassFeesByMonth(classId: string, month: number, year: number): Promise<TuitionFee[]>;
    getQRCode(id: string): Promise<{
        qrUrl: string;
        tuitionFee: TuitionFee;
    }>;
    getStatsByClass(classId: string, month: number, year: number): Promise<{
        total: number;
        pending: number;
        paid: number;
        overdue: number;
        cancelled: number;
        totalAmount: number;
        paidAmount: number;
    }>;
}

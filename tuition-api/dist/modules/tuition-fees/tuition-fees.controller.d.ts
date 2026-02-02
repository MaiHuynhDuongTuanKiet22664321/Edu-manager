import { TuitionFeesService } from './tuition-fees.service';
import { CreateTuitionFeeDto, GenerateMonthlyFeesDto, UpdateTuitionFeeStatusDto } from './dto';
import { TuitionFeeStatus } from './schemas/tuition-fee.schema';
export declare class TuitionFeesController {
    private readonly tuitionFeesService;
    constructor(tuitionFeesService: TuitionFeesService);
    create(createTuitionFeeDto: CreateTuitionFeeDto): Promise<import("./schemas/tuition-fee.schema").TuitionFee>;
    generateMonthlyFees(dto: GenerateMonthlyFeesDto): Promise<{
        created: number;
        skipped: number;
        fees: import("./schemas/tuition-fee.schema").TuitionFee[];
    }>;
    findAll(classId?: string, studentId?: string, month?: number, year?: number, status?: TuitionFeeStatus, page?: number, limit?: number): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("./schemas/tuition-fee.schema").TuitionFeeDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/tuition-fee.schema").TuitionFee & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    getClassFeesByMonth(classId: string, month: number, year: number): Promise<import("./schemas/tuition-fee.schema").TuitionFee[]>;
    getStatsByClass(classId: string, month: number, year: number): Promise<{
        total: number;
        pending: number;
        paid: number;
        overdue: number;
        cancelled: number;
        totalAmount: number;
        paidAmount: number;
    }>;
    getQRCode(id: string): Promise<{
        qrUrl: string;
        tuitionFee: import("./schemas/tuition-fee.schema").TuitionFee;
    }>;
    findByTransferCode(code: string): Promise<import("./schemas/tuition-fee.schema").TuitionFee | null>;
    findOne(id: string): Promise<import("./schemas/tuition-fee.schema").TuitionFee>;
    updateStatus(id: string, updateDto: UpdateTuitionFeeStatusDto): Promise<import("./schemas/tuition-fee.schema").TuitionFee>;
}

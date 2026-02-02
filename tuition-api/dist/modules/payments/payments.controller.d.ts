import { PaymentsService } from './payments.service';
import { CreatePaymentDto, ReconcilePaymentDto } from './dto';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    create(createPaymentDto: CreatePaymentDto): Promise<import("./schemas/payment.schema").Payment>;
    reconcile(dto: ReconcilePaymentDto): Promise<{
        success: boolean;
        payment?: import("./schemas/payment.schema").Payment;
        tuitionFee?: import("../tuition-fees/schemas/tuition-fee.schema").TuitionFee;
        message: string;
    }>;
    findAll(tuitionFeeId?: string, page?: number, limit?: number): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("./schemas/payment.schema").PaymentDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/payment.schema").Payment & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    getStats(startDate?: string, endDate?: string): Promise<any>;
    findOne(id: string): Promise<import("./schemas/payment.schema").Payment>;
}

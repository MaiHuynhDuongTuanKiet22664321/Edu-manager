import { Model, Types } from 'mongoose';
import { Payment, PaymentDocument } from './schemas/payment.schema';
import { TuitionFee, TuitionFeeDocument } from '../tuition-fees/schemas/tuition-fee.schema';
import { CreatePaymentDto, ReconcilePaymentDto } from './dto';
export declare class PaymentsService {
    private paymentModel;
    private tuitionFeeModel;
    constructor(paymentModel: Model<PaymentDocument>, tuitionFeeModel: Model<TuitionFeeDocument>);
    create(createPaymentDto: CreatePaymentDto): Promise<Payment>;
    reconcile(dto: ReconcilePaymentDto): Promise<{
        success: boolean;
        payment?: Payment;
        tuitionFee?: TuitionFee;
        message: string;
    }>;
    findAll(query: {
        tuitionFeeId?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: (import("mongoose").Document<unknown, {}, PaymentDocument, {}, import("mongoose").DefaultSchemaOptions> & Payment & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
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
    findOne(id: string): Promise<Payment>;
    getPaymentsByDateRange(startDate: Date, endDate: Date): Promise<(import("mongoose").Document<unknown, {}, PaymentDocument, {}, import("mongoose").DefaultSchemaOptions> & Payment & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getStats(query: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<any>;
}

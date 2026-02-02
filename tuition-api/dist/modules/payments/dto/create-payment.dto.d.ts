export declare class CreatePaymentDto {
    tuitionFeeId: string;
    amount: number;
    paidAt?: string;
    transferContent?: string;
    bankRef?: string;
    note?: string;
}
export declare class ReconcilePaymentDto {
    transferContent: string;
    amount: number;
    bankRef?: string;
    paidAt?: string;
}

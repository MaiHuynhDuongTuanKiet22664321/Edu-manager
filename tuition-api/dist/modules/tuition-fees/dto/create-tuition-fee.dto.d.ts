export declare class CreateTuitionFeeDto {
    studentId: string;
    classId: string;
    month: number;
    year: number;
    amount: number;
    dueDate?: string;
    note?: string;
}
export declare class GenerateMonthlyFeesDto {
    classId: string;
    month: number;
    year: number;
    dueDate?: string;
}
export declare class UpdateTuitionFeeStatusDto {
    status: 'pending' | 'paid' | 'overdue' | 'cancelled';
    note?: string;
}

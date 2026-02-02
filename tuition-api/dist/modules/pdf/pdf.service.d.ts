import { ConfigService } from '@nestjs/config';
import { VietQRService } from '../../shared/vietqr';
import { TuitionFee, TuitionFeeStatus } from '../tuition-fees/schemas/tuition-fee.schema';
export interface StudentFeeData {
    studentName: string;
    studentCode: string;
    className: string;
    schoolName: string;
    amount: number;
    month: number;
    year: number;
    status: TuitionFeeStatus;
    transferCode: string;
    dueDate?: Date;
    qrUrl: string;
}
export declare class PdfService {
    private vietQRService;
    private configService;
    constructor(vietQRService: VietQRService, configService: ConfigService);
    generateClassTuitionPdf(fees: TuitionFee[], classInfo: {
        name: string;
        code: string;
        schoolName: string;
    }, month: number, year: number): Promise<Buffer>;
    generateSingleInvoicePdf(feeData: StudentFeeData): Promise<Buffer>;
    private generateHtml;
    private generateSingleInvoiceHtml;
    private formatCurrency;
    private formatDate;
    private getStatusText;
    private getBankName;
}

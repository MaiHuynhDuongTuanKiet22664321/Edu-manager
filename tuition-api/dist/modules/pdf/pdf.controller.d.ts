import type { Response } from 'express';
import { PdfService } from './pdf.service';
import { TuitionFeesService } from '../tuition-fees/tuition-fees.service';
export declare class PdfController {
    private readonly pdfService;
    private readonly tuitionFeesService;
    constructor(pdfService: PdfService, tuitionFeesService: TuitionFeesService);
    generateClassPdf(classId: string, month: number, year: number, res: Response): Promise<Response<any, Record<string, any>>>;
    generateInvoicePdf(id: string, res: Response): Promise<Response<any, Record<string, any>>>;
}

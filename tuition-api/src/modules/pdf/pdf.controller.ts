import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { PdfService } from './pdf.service';
import { TuitionFeesService } from '../tuition-fees/tuition-fees.service';
import { JwtAuthGuard } from '../../common/guards';

@Controller('pdf')
@UseGuards(JwtAuthGuard)
export class PdfController {
  constructor(
    private readonly pdfService: PdfService,
    private readonly tuitionFeesService: TuitionFeesService,
  ) {}

  @Get('class/:classId/:month/:year')
  async generateClassPdf(
    @Param('classId') classId: string,
    @Param('month') month: number,
    @Param('year') year: number,
    @Res() res: Response,
  ) {
    const fees = await this.tuitionFeesService.getClassFeesByMonth(
      classId,
      month,
      year,
    );

    if (fees.length === 0) {
      return res.status(404).json({ message: 'No tuition fees found' });
    }

    const classData = fees[0].classId as any;
    const schoolData = classData.schoolId as any;

    const pdfBuffer = await this.pdfService.generateClassTuitionPdf(
      fees,
      {
        name: classData.name,
        code: classData.code,
        schoolName: schoolData?.name || 'N/A',
      },
      month,
      year,
    );

    const filename = `tuition_${classData.code}_${month.toString().padStart(2, '0')}_${year}.pdf`;

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdfBuffer.length,
    });

    return res.send(pdfBuffer);
  }

  @Get('invoice/:id')
  @UseGuards(JwtAuthGuard)
  async generateInvoicePdf(@Param('id') id: string, @Res() res: Response) {
    const fee = await this.tuitionFeesService.findOne(id);

    if (!fee) {
      return res.status(404).json({ message: 'Tuition fee not found' });
    }

    const student = fee.studentId as any;
    const classData = fee.classId as any;
    const schoolData = classData?.schoolId as any;

    const bankInfo = {
      bankId: process.env.BANK_ID || 'VCB',
      accountNumber: process.env.BANK_ACCOUNT || '',
      accountName: process.env.BANK_ACCOUNT_NAME || '',
    };

    const vietQRUrl = `https://img.vietqr.io/image/${bankInfo.bankId}-${bankInfo.accountNumber}-compact2.png?amount=${fee.amount}&addInfo=${encodeURIComponent(fee.transferCode)}&accountName=${encodeURIComponent(bankInfo.accountName)}`;

    const pdfBuffer = await this.pdfService.generateSingleInvoicePdf({
      studentName: student.name,
      studentCode: student.studentCode,
      className: classData?.name || 'N/A',
      schoolName: schoolData?.name || 'N/A',
      amount: fee.amount,
      month: fee.month,
      year: fee.year,
      status: fee.status,
      transferCode: fee.transferCode,
      dueDate: fee.dueDate,
      qrUrl: vietQRUrl,
    });

    const filename = `invoice_${student.studentCode}_${fee.month.toString().padStart(2, '0')}_${fee.year}.pdf`;

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${filename}"`,
      'Content-Length': pdfBuffer.length,
    });

    return res.send(pdfBuffer);
  }

  @Get('invoice/:id/public')
  async generateInvoicePdfPublic(@Param('id') id: string, @Res() res: Response) {
    return this.generateInvoicePdf(id, res);
  }
}

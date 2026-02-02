import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as puppeteer from 'puppeteer';
import { VietQRService } from '../../shared/vietqr';
import {
  TuitionFee,
  TuitionFeeStatus,
} from '../tuition-fees/schemas/tuition-fee.schema';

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

@Injectable()
export class PdfService {
  constructor(
    private vietQRService: VietQRService,
    private configService: ConfigService,
  ) {}

  /**
   * Generate PDF for a class's tuition fees for a specific month
   */
  async generateClassTuitionPdf(
    fees: TuitionFee[],
    classInfo: { name: string; code: string; schoolName: string },
    month: number,
    year: number,
  ): Promise<Buffer> {
    const bankInfo = this.vietQRService.getDefaultBankInfo();

    // Prepare data for each student
    const studentsData: StudentFeeData[] = fees.map((fee) => {
      const student = fee.studentId as any;
      return {
        studentName: student.name,
        studentCode: student.studentCode,
        className: classInfo.name,
        schoolName: classInfo.schoolName,
        amount: fee.amount,
        month: fee.month,
        year: fee.year,
        status: fee.status,
        transferCode: fee.transferCode,
        dueDate: fee.dueDate,
        qrUrl: this.vietQRService.generateQRUrl({
          ...bankInfo,
          amount: fee.amount,
          memo: fee.transferCode,
        }),
      };
    });

    const html = this.generateHtml(studentsData, classInfo, month, year, bankInfo);

    // Generate PDF using Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          bottom: '20mm',
          left: '15mm',
          right: '15mm',
        },
      });

      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }

  /**
   * Generate individual tuition fee invoice PDF
   */
  async generateSingleInvoicePdf(feeData: StudentFeeData): Promise<Buffer> {
    const html = this.generateSingleInvoiceHtml(feeData);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const pdfBuffer = await page.pdf({
        format: 'A5',
        printBackground: true,
        margin: {
          top: '10mm',
          bottom: '10mm',
          left: '10mm',
          right: '10mm',
        },
      });

      return Buffer.from(pdfBuffer);
    } finally {
      await browser.close();
    }
  }

  private generateHtml(
    students: StudentFeeData[],
    classInfo: { name: string; code: string; schoolName: string },
    month: number,
    year: number,
    bankInfo: { bankId: string; accountNumber: string; accountName: string },
  ): string {
    const monthNames = [
      'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
      'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12',
    ];

    const studentsHtml = students
      .map(
        (student, index) => `
      <div class="student-card ${index > 0 ? 'page-break' : ''}">
        <div class="card-header">
          <h2>PHIẾU THU HỌC PHÍ</h2>
          <p class="period">${monthNames[student.month - 1]} - ${student.year}</p>
        </div>
        
        <div class="info-section">
          <div class="info-row">
            <span class="label">Trường:</span>
            <span class="value">${student.schoolName}</span>
          </div>
          <div class="info-row">
            <span class="label">Lớp:</span>
            <span class="value">${student.className}</span>
          </div>
          <div class="info-row">
            <span class="label">Học sinh:</span>
            <span class="value"><strong>${student.studentName}</strong></span>
          </div>
          <div class="info-row">
            <span class="label">Mã học sinh:</span>
            <span class="value">${student.studentCode}</span>
          </div>
          <div class="info-row amount">
            <span class="label">Số tiền:</span>
            <span class="value"><strong>${this.formatCurrency(student.amount)}</strong></span>
          </div>
          ${student.dueDate ? `
          <div class="info-row">
            <span class="label">Hạn thanh toán:</span>
            <span class="value">${this.formatDate(student.dueDate)}</span>
          </div>
          ` : ''}
          <div class="info-row">
            <span class="label">Trạng thái:</span>
            <span class="value status-${student.status}">${this.getStatusText(student.status)}</span>
          </div>
        </div>

        <div class="qr-section">
          <h3>Quét mã QR để thanh toán</h3>
          <img src="${student.qrUrl}" alt="QR Code" class="qr-image" />
          <div class="bank-info">
            <p><strong>Ngân hàng:</strong> ${this.getBankName(bankInfo.bankId)}</p>
            <p><strong>Số TK:</strong> ${bankInfo.accountNumber}</p>
            <p><strong>Chủ TK:</strong> ${bankInfo.accountName}</p>
          </div>
          <div class="transfer-code">
            <p>Nội dung chuyển khoản:</p>
            <p class="code"><strong>${student.transferCode}</strong></p>
          </div>
        </div>

        <div class="footer">
          <p class="note">* Vui lòng nhập đúng nội dung chuyển khoản để hệ thống tự động đối soát</p>
        </div>
      </div>
    `,
      )
      .join('');

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Phiếu Thu Học Phí - ${classInfo.name} - ${monthNames[month - 1]} ${year}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 12pt;
      line-height: 1.5;
      color: #333;
    }

    .page-break {
      page-break-before: always;
    }

    .student-card {
      padding: 20px;
      max-width: 100%;
    }

    .card-header {
      text-align: center;
      margin-bottom: 20px;
      border-bottom: 2px solid #2563eb;
      padding-bottom: 15px;
    }

    .card-header h2 {
      color: #2563eb;
      font-size: 18pt;
      margin-bottom: 5px;
    }

    .card-header .period {
      color: #666;
      font-size: 14pt;
    }

    .info-section {
      margin-bottom: 25px;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #eee;
    }

    .info-row.amount {
      background-color: #f8f9fa;
      padding: 12px;
      margin: 10px 0;
      border: 1px solid #ddd;
      border-radius: 5px;
    }

    .info-row.amount .value {
      font-size: 14pt;
      color: #2563eb;
    }

    .label {
      color: #666;
      min-width: 140px;
    }

    .value {
      text-align: right;
    }

    .status-pending {
      color: #f59e0b;
      font-weight: bold;
    }

    .status-paid {
      color: #10b981;
      font-weight: bold;
    }

    .status-overdue {
      color: #ef4444;
      font-weight: bold;
    }

    .qr-section {
      text-align: center;
      margin: 30px 0;
    }

    .qr-section h3 {
      color: #2563eb;
      margin-bottom: 15px;
    }

    .qr-image {
      width: 200px;
      height: 200px;
      border: 2px solid #ddd;
      border-radius: 10px;
      padding: 5px;
    }

    .bank-info {
      margin: 15px 0;
      padding: 10px;
      background-color: #f8f9fa;
      border-radius: 5px;
    }

    .bank-info p {
      margin: 5px 0;
    }

    .transfer-code {
      margin: 15px 0;
      padding: 15px;
      background-color: #fef3c7;
      border: 2px dashed #f59e0b;
      border-radius: 5px;
    }

    .transfer-code .code {
      font-size: 14pt;
      color: #d97706;
      font-family: monospace;
      letter-spacing: 1px;
    }

    .footer {
      margin-top: 20px;
      padding-top: 10px;
      border-top: 1px solid #eee;
    }

    .footer .note {
      color: #666;
      font-size: 10pt;
      font-style: italic;
    }
  </style>
</head>
<body>
  ${studentsHtml}
</body>
</html>
    `;
  }

  private generateSingleInvoiceHtml(data: StudentFeeData): string {
    return this.generateHtml(
      [data],
      {
        name: data.className,
        code: '',
        schoolName: data.schoolName,
      },
      data.month,
      data.year,
      this.vietQRService.getDefaultBankInfo(),
    );
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  }

  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(date));
  }

  private getStatusText(status: TuitionFeeStatus): string {
    const statusMap: Record<TuitionFeeStatus, string> = {
      [TuitionFeeStatus.PENDING]: 'Chưa thanh toán',
      [TuitionFeeStatus.PAID]: 'Đã thanh toán',
      [TuitionFeeStatus.OVERDUE]: 'Quá hạn',
      [TuitionFeeStatus.CANCELLED]: 'Đã hủy',
    };
    return statusMap[status] || status;
  }

  private getBankName(bankId: string): string {
    const bankNames: Record<string, string> = {
      VCB: 'Vietcombank',
      TCB: 'Techcombank',
      ACB: 'ACB',
      VPB: 'VPBank',
      MB: 'MB Bank',
      TPB: 'TPBank',
      BIDV: 'BIDV',
      CTG: 'VietinBank',
      SHB: 'SHB',
      STB: 'Sacombank',
    };
    return bankNames[bankId.toUpperCase()] || bankId;
  }
}

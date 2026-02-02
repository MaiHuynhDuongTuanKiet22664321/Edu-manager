"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const puppeteer = __importStar(require("puppeteer"));
const vietqr_1 = require("../../shared/vietqr");
const tuition_fee_schema_1 = require("../tuition-fees/schemas/tuition-fee.schema");
let PdfService = class PdfService {
    vietQRService;
    configService;
    constructor(vietQRService, configService) {
        this.vietQRService = vietQRService;
        this.configService = configService;
    }
    async generateClassTuitionPdf(fees, classInfo, month, year) {
        const bankInfo = this.vietQRService.getDefaultBankInfo();
        const studentsData = fees.map((fee) => {
            const student = fee.studentId;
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
        }
        finally {
            await browser.close();
        }
    }
    async generateSingleInvoicePdf(feeData) {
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
        }
        finally {
            await browser.close();
        }
    }
    generateHtml(students, classInfo, month, year, bankInfo) {
        const monthNames = [
            'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
            'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12',
        ];
        const studentsHtml = students
            .map((student, index) => `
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
    `)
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
    generateSingleInvoiceHtml(data) {
        return this.generateHtml([data], {
            name: data.className,
            code: '',
            schoolName: data.schoolName,
        }, data.month, data.year, this.vietQRService.getDefaultBankInfo());
    }
    formatCurrency(amount) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(amount);
    }
    formatDate(date) {
        return new Intl.DateTimeFormat('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        }).format(new Date(date));
    }
    getStatusText(status) {
        const statusMap = {
            [tuition_fee_schema_1.TuitionFeeStatus.PENDING]: 'Chưa thanh toán',
            [tuition_fee_schema_1.TuitionFeeStatus.PAID]: 'Đã thanh toán',
            [tuition_fee_schema_1.TuitionFeeStatus.OVERDUE]: 'Quá hạn',
            [tuition_fee_schema_1.TuitionFeeStatus.CANCELLED]: 'Đã hủy',
        };
        return statusMap[status] || status;
    }
    getBankName(bankId) {
        const bankNames = {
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
};
exports.PdfService = PdfService;
exports.PdfService = PdfService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [vietqr_1.VietQRService,
        config_1.ConfigService])
], PdfService);
//# sourceMappingURL=pdf.service.js.map
"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfController = void 0;
const common_1 = require("@nestjs/common");
const pdf_service_1 = require("./pdf.service");
const tuition_fees_service_1 = require("../tuition-fees/tuition-fees.service");
const guards_1 = require("../../common/guards");
let PdfController = class PdfController {
    pdfService;
    tuitionFeesService;
    constructor(pdfService, tuitionFeesService) {
        this.pdfService = pdfService;
        this.tuitionFeesService = tuitionFeesService;
    }
    async generateClassPdf(classId, month, year, res) {
        const fees = await this.tuitionFeesService.getClassFeesByMonth(classId, month, year);
        if (fees.length === 0) {
            return res.status(404).json({ message: 'No tuition fees found' });
        }
        const classData = fees[0].classId;
        const schoolData = classData.schoolId;
        const pdfBuffer = await this.pdfService.generateClassTuitionPdf(fees, {
            name: classData.name,
            code: classData.code,
            schoolName: schoolData?.name || 'N/A',
        }, month, year);
        const filename = `tuition_${classData.code}_${month.toString().padStart(2, '0')}_${year}.pdf`;
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${filename}"`,
            'Content-Length': pdfBuffer.length,
        });
        return res.send(pdfBuffer);
    }
    async generateInvoicePdf(id, res) {
        const fee = await this.tuitionFeesService.findOne(id);
        if (!fee) {
            return res.status(404).json({ message: 'Tuition fee not found' });
        }
        const student = fee.studentId;
        const classData = fee.classId;
        const schoolData = classData?.schoolId;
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
            'Content-Disposition': `attachment; filename="${filename}"`,
            'Content-Length': pdfBuffer.length,
        });
        return res.send(pdfBuffer);
    }
};
exports.PdfController = PdfController;
__decorate([
    (0, common_1.Get)('class/:classId/:month/:year'),
    __param(0, (0, common_1.Param)('classId')),
    __param(1, (0, common_1.Param)('month')),
    __param(2, (0, common_1.Param)('year')),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number, Object]),
    __metadata("design:returntype", Promise)
], PdfController.prototype, "generateClassPdf", null);
__decorate([
    (0, common_1.Get)('invoice/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PdfController.prototype, "generateInvoicePdf", null);
exports.PdfController = PdfController = __decorate([
    (0, common_1.Controller)('pdf'),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard),
    __metadata("design:paramtypes", [pdf_service_1.PdfService,
        tuition_fees_service_1.TuitionFeesService])
], PdfController);
//# sourceMappingURL=pdf.controller.js.map
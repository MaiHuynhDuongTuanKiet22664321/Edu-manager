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
exports.TuitionFeesController = void 0;
const common_1 = require("@nestjs/common");
const tuition_fees_service_1 = require("./tuition-fees.service");
const dto_1 = require("./dto");
const tuition_fee_schema_1 = require("./schemas/tuition-fee.schema");
const guards_1 = require("../../common/guards");
let TuitionFeesController = class TuitionFeesController {
    tuitionFeesService;
    constructor(tuitionFeesService) {
        this.tuitionFeesService = tuitionFeesService;
    }
    create(createTuitionFeeDto) {
        return this.tuitionFeesService.create(createTuitionFeeDto);
    }
    generateMonthlyFees(dto) {
        return this.tuitionFeesService.generateMonthlyFees(dto);
    }
    findAll(classId, studentId, month, year, status, page, limit) {
        return this.tuitionFeesService.findAll({
            classId,
            studentId,
            month,
            year,
            status,
            page,
            limit,
        });
    }
    getClassFeesByMonth(classId, month, year) {
        return this.tuitionFeesService.getClassFeesByMonth(classId, month, year);
    }
    getStatsByClass(classId, month, year) {
        return this.tuitionFeesService.getStatsByClass(classId, month, year);
    }
    getQRCode(id) {
        return this.tuitionFeesService.getQRCode(id);
    }
    findByTransferCode(code) {
        return this.tuitionFeesService.findByTransferCode(code);
    }
    findOne(id) {
        return this.tuitionFeesService.findOne(id);
    }
    updateStatus(id, updateDto) {
        return this.tuitionFeesService.updateStatus(id, updateDto);
    }
};
exports.TuitionFeesController = TuitionFeesController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.CreateTuitionFeeDto]),
    __metadata("design:returntype", void 0)
], TuitionFeesController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('generate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [dto_1.GenerateMonthlyFeesDto]),
    __metadata("design:returntype", void 0)
], TuitionFeesController.prototype, "generateMonthlyFees", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('classId')),
    __param(1, (0, common_1.Query)('studentId')),
    __param(2, (0, common_1.Query)('month')),
    __param(3, (0, common_1.Query)('year')),
    __param(4, (0, common_1.Query)('status')),
    __param(5, (0, common_1.Query)('page')),
    __param(6, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, String, Number, Number]),
    __metadata("design:returntype", void 0)
], TuitionFeesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('by-class/:classId/:month/:year'),
    __param(0, (0, common_1.Param)('classId')),
    __param(1, (0, common_1.Param)('month')),
    __param(2, (0, common_1.Param)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", void 0)
], TuitionFeesController.prototype, "getClassFeesByMonth", null);
__decorate([
    (0, common_1.Get)('stats/:classId/:month/:year'),
    __param(0, (0, common_1.Param)('classId')),
    __param(1, (0, common_1.Param)('month')),
    __param(2, (0, common_1.Param)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", void 0)
], TuitionFeesController.prototype, "getStatsByClass", null);
__decorate([
    (0, common_1.Get)('qr/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TuitionFeesController.prototype, "getQRCode", null);
__decorate([
    (0, common_1.Get)('by-transfer-code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TuitionFeesController.prototype, "findByTransferCode", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TuitionFeesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.UpdateTuitionFeeStatusDto]),
    __metadata("design:returntype", void 0)
], TuitionFeesController.prototype, "updateStatus", null);
exports.TuitionFeesController = TuitionFeesController = __decorate([
    (0, common_1.Controller)('tuition-fees'),
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard),
    __metadata("design:paramtypes", [tuition_fees_service_1.TuitionFeesService])
], TuitionFeesController);
//# sourceMappingURL=tuition-fees.controller.js.map
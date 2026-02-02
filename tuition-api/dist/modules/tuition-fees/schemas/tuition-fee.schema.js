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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TuitionFeeSchema = exports.TuitionFee = exports.TuitionFeeStatus = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var TuitionFeeStatus;
(function (TuitionFeeStatus) {
    TuitionFeeStatus["PENDING"] = "pending";
    TuitionFeeStatus["PAID"] = "paid";
    TuitionFeeStatus["OVERDUE"] = "overdue";
    TuitionFeeStatus["CANCELLED"] = "cancelled";
})(TuitionFeeStatus || (exports.TuitionFeeStatus = TuitionFeeStatus = {}));
let TuitionFee = class TuitionFee {
    studentId;
    classId;
    month;
    year;
    amount;
    status;
    dueDate;
    transferCode;
    note;
};
exports.TuitionFee = TuitionFee;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Student', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], TuitionFee.prototype, "studentId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Class', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], TuitionFee.prototype, "classId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 1, max: 12 }),
    __metadata("design:type", Number)
], TuitionFee.prototype, "month", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 2020 }),
    __metadata("design:type", Number)
], TuitionFee.prototype, "year", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0 }),
    __metadata("design:type", Number)
], TuitionFee.prototype, "amount", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: TuitionFeeStatus,
        default: TuitionFeeStatus.PENDING,
        index: true,
    }),
    __metadata("design:type", String)
], TuitionFee.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], TuitionFee.prototype, "dueDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, uppercase: true, trim: true }),
    __metadata("design:type", String)
], TuitionFee.prototype, "transferCode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], TuitionFee.prototype, "note", void 0);
exports.TuitionFee = TuitionFee = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], TuitionFee);
exports.TuitionFeeSchema = mongoose_1.SchemaFactory.createForClass(TuitionFee);
exports.TuitionFeeSchema.index({ studentId: 1, month: 1, year: 1 }, { unique: true });
exports.TuitionFeeSchema.index({ classId: 1, month: 1, year: 1 });
exports.TuitionFeeSchema.index({ transferCode: 1 }, { unique: true });
exports.TuitionFeeSchema.index({ status: 1, dueDate: 1 });
//# sourceMappingURL=tuition-fee.schema.js.map
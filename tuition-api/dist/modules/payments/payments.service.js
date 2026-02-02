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
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const payment_schema_1 = require("./schemas/payment.schema");
const tuition_fee_schema_1 = require("../tuition-fees/schemas/tuition-fee.schema");
let PaymentsService = class PaymentsService {
    paymentModel;
    tuitionFeeModel;
    constructor(paymentModel, tuitionFeeModel) {
        this.paymentModel = paymentModel;
        this.tuitionFeeModel = tuitionFeeModel;
    }
    async create(createPaymentDto) {
        const tuitionFee = await this.tuitionFeeModel
            .findById(createPaymentDto.tuitionFeeId)
            .exec();
        if (!tuitionFee) {
            throw new common_1.NotFoundException(`Tuition fee ${createPaymentDto.tuitionFeeId} not found`);
        }
        if (tuitionFee.status === tuition_fee_schema_1.TuitionFeeStatus.PAID) {
            throw new common_1.BadRequestException('This tuition fee has already been paid');
        }
        const payment = new this.paymentModel({
            ...createPaymentDto,
            tuitionFeeId: new mongoose_2.Types.ObjectId(createPaymentDto.tuitionFeeId),
            paidAt: createPaymentDto.paidAt
                ? new Date(createPaymentDto.paidAt)
                : new Date(),
        });
        const savedPayment = await payment.save();
        await this.tuitionFeeModel.findByIdAndUpdate(createPaymentDto.tuitionFeeId, {
            status: tuition_fee_schema_1.TuitionFeeStatus.PAID,
        });
        return savedPayment;
    }
    async reconcile(dto) {
        const transferContent = dto.transferContent.toUpperCase().replace(/\s+/g, '');
        const tuitionFee = await this.tuitionFeeModel
            .findOne({
            transferCode: { $regex: new RegExp(transferContent) },
        })
            .populate({
            path: 'studentId',
            select: 'name studentCode',
        })
            .exec();
        if (!tuitionFee) {
            const exactMatch = await this.tuitionFeeModel
                .findOne({ transferCode: transferContent })
                .populate({
                path: 'studentId',
                select: 'name studentCode',
            })
                .exec();
            if (!exactMatch) {
                return {
                    success: false,
                    message: `No tuition fee found matching transfer content: ${dto.transferContent}`,
                };
            }
        }
        const fee = tuitionFee;
        if (fee.status === tuition_fee_schema_1.TuitionFeeStatus.PAID) {
            return {
                success: false,
                tuitionFee: fee,
                message: 'This tuition fee has already been paid',
            };
        }
        if (dto.amount < fee.amount) {
            return {
                success: false,
                tuitionFee: fee,
                message: `Payment amount (${dto.amount}) is less than required amount (${fee.amount})`,
            };
        }
        const payment = new this.paymentModel({
            tuitionFeeId: fee._id,
            amount: dto.amount,
            transferContent: dto.transferContent,
            bankRef: dto.bankRef,
            paidAt: dto.paidAt ? new Date(dto.paidAt) : new Date(),
        });
        const savedPayment = await payment.save();
        await this.tuitionFeeModel.findByIdAndUpdate(fee._id, {
            status: tuition_fee_schema_1.TuitionFeeStatus.PAID,
        });
        return {
            success: true,
            payment: savedPayment,
            tuitionFee: fee,
            message: 'Payment reconciled successfully',
        };
    }
    async findAll(query) {
        const { tuitionFeeId, page = 1, limit = 10 } = query;
        const filter = {};
        if (tuitionFeeId) {
            filter.tuitionFeeId = new mongoose_2.Types.ObjectId(tuitionFeeId);
        }
        const [data, total] = await Promise.all([
            this.paymentModel
                .find(filter)
                .populate({
                path: 'tuitionFeeId',
                populate: [
                    { path: 'studentId', select: 'name studentCode' },
                    {
                        path: 'classId',
                        select: 'name code',
                        populate: { path: 'schoolId', select: 'name code' },
                    },
                ],
            })
                .sort({ paidAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .exec(),
            this.paymentModel.countDocuments(filter).exec(),
        ]);
        return {
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id) {
        const payment = await this.paymentModel
            .findById(id)
            .populate({
            path: 'tuitionFeeId',
            populate: [
                { path: 'studentId', select: 'name studentCode' },
                {
                    path: 'classId',
                    select: 'name code',
                    populate: { path: 'schoolId', select: 'name code' },
                },
            ],
        })
            .exec();
        if (!payment) {
            throw new common_1.NotFoundException(`Payment ${id} not found`);
        }
        return payment;
    }
    async getPaymentsByDateRange(startDate, endDate) {
        return this.paymentModel
            .find({
            paidAt: { $gte: startDate, $lte: endDate },
        })
            .populate({
            path: 'tuitionFeeId',
            populate: [
                { path: 'studentId', select: 'name studentCode' },
                { path: 'classId', select: 'name code' },
            ],
        })
            .sort({ paidAt: -1 })
            .exec();
    }
    async getStats(query) {
        const filter = {};
        if (query.startDate || query.endDate) {
            filter.paidAt = {};
            if (query.startDate) {
                filter.paidAt.$gte = query.startDate;
            }
            if (query.endDate) {
                filter.paidAt.$lte = query.endDate;
            }
        }
        const result = await this.paymentModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalPayments: { $sum: 1 },
                    totalAmount: { $sum: '$amount' },
                },
            },
        ]);
        return result[0] || { totalPayments: 0, totalAmount: 0 };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(payment_schema_1.Payment.name)),
    __param(1, (0, mongoose_1.InjectModel)(tuition_fee_schema_1.TuitionFee.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map
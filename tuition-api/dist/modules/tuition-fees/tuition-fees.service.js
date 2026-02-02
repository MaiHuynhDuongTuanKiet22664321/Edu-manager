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
exports.TuitionFeesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const tuition_fee_schema_1 = require("./schemas/tuition-fee.schema");
const student_schema_1 = require("../students/schemas/student.schema");
const class_schema_1 = require("../classes/schemas/class.schema");
const vietqr_1 = require("../../shared/vietqr");
let TuitionFeesService = class TuitionFeesService {
    tuitionFeeModel;
    studentModel;
    classModel;
    vietQRService;
    constructor(tuitionFeeModel, studentModel, classModel, vietQRService) {
        this.tuitionFeeModel = tuitionFeeModel;
        this.studentModel = studentModel;
        this.classModel = classModel;
        this.vietQRService = vietQRService;
    }
    generateTransferCode(schoolCode, classCode, studentCode, month, year) {
        const monthStr = month.toString().padStart(2, '0');
        return `${schoolCode}${classCode}${studentCode}${monthStr}${year}`.toUpperCase();
    }
    async create(createTuitionFeeDto) {
        const student = await this.studentModel
            .findById(createTuitionFeeDto.studentId)
            .populate({
            path: 'classId',
            populate: { path: 'schoolId' },
        })
            .exec();
        if (!student) {
            throw new common_1.NotFoundException(`Student ${createTuitionFeeDto.studentId} not found`);
        }
        const classData = student.classId;
        const schoolData = classData.schoolId;
        const transferCode = this.generateTransferCode(schoolData.code, classData.code, student.studentCode, createTuitionFeeDto.month, createTuitionFeeDto.year);
        const existing = await this.tuitionFeeModel
            .findOne({
            studentId: createTuitionFeeDto.studentId,
            month: createTuitionFeeDto.month,
            year: createTuitionFeeDto.year,
        })
            .exec();
        if (existing) {
            throw new common_1.ConflictException(`Tuition fee for student ${student.name} in ${createTuitionFeeDto.month}/${createTuitionFeeDto.year} already exists`);
        }
        const tuitionFee = new this.tuitionFeeModel({
            ...createTuitionFeeDto,
            studentId: new mongoose_2.Types.ObjectId(createTuitionFeeDto.studentId),
            classId: new mongoose_2.Types.ObjectId(createTuitionFeeDto.classId),
            transferCode,
        });
        return tuitionFee.save();
    }
    async generateMonthlyFees(dto) {
        const classData = await this.classModel
            .findById(dto.classId)
            .populate('schoolId')
            .exec();
        if (!classData) {
            throw new common_1.NotFoundException(`Class ${dto.classId} not found`);
        }
        const schoolData = classData.schoolId;
        const students = await this.studentModel
            .find({ classId: new mongoose_2.Types.ObjectId(dto.classId), isActive: true })
            .exec();
        if (students.length === 0) {
            throw new common_1.BadRequestException('No active students in this class');
        }
        let created = 0;
        let skipped = 0;
        const fees = [];
        for (const student of students) {
            const existing = await this.tuitionFeeModel
                .findOne({
                studentId: student._id,
                month: dto.month,
                year: dto.year,
            })
                .exec();
            if (existing) {
                skipped++;
                continue;
            }
            const transferCode = this.generateTransferCode(schoolData.code, classData.code, student.studentCode, dto.month, dto.year);
            const tuitionFee = new this.tuitionFeeModel({
                studentId: student._id,
                classId: classData._id,
                month: dto.month,
                year: dto.year,
                amount: classData.feePerMonth,
                transferCode,
                dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
            });
            const saved = await tuitionFee.save();
            fees.push(saved);
            created++;
        }
        return { created, skipped, fees };
    }
    async findAll(query) {
        const { classId, studentId, month, year, status, page = 1, limit = 10, } = query;
        const filter = {};
        if (classId) {
            filter.classId = new mongoose_2.Types.ObjectId(classId);
        }
        if (studentId) {
            filter.studentId = new mongoose_2.Types.ObjectId(studentId);
        }
        if (month) {
            filter.month = month;
        }
        if (year) {
            filter.year = year;
        }
        if (status) {
            filter.status = status;
        }
        const [data, total] = await Promise.all([
            this.tuitionFeeModel
                .find(filter)
                .populate({
                path: 'studentId',
                select: 'name studentCode phone parentPhone',
            })
                .populate({
                path: 'classId',
                select: 'name code feePerMonth',
                populate: { path: 'schoolId', select: 'name code' },
            })
                .sort({ year: -1, month: -1, createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .exec(),
            this.tuitionFeeModel.countDocuments(filter).exec(),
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
        const fee = await this.tuitionFeeModel
            .findById(id)
            .populate({
            path: 'studentId',
            select: 'name studentCode phone parentPhone',
        })
            .populate({
            path: 'classId',
            select: 'name code feePerMonth',
            populate: { path: 'schoolId', select: 'name code' },
        })
            .exec();
        if (!fee) {
            throw new common_1.NotFoundException(`Tuition fee ${id} not found`);
        }
        return fee;
    }
    async findByTransferCode(transferCode) {
        return this.tuitionFeeModel
            .findOne({ transferCode: transferCode.toUpperCase() })
            .populate({
            path: 'studentId',
            select: 'name studentCode',
        })
            .exec();
    }
    async updateStatus(id, updateDto) {
        const fee = await this.tuitionFeeModel
            .findByIdAndUpdate(id, { status: updateDto.status, note: updateDto.note }, { new: true })
            .exec();
        if (!fee) {
            throw new common_1.NotFoundException(`Tuition fee ${id} not found`);
        }
        return fee;
    }
    async getClassFeesByMonth(classId, month, year) {
        return this.tuitionFeeModel
            .find({
            classId: new mongoose_2.Types.ObjectId(classId),
            month,
            year,
        })
            .populate({
            path: 'studentId',
            select: 'name studentCode phone parentPhone',
        })
            .populate({
            path: 'classId',
            select: 'name code feePerMonth',
            populate: { path: 'schoolId', select: 'name code' },
        })
            .sort({ 'studentId.name': 1 })
            .exec();
    }
    async getQRCode(id) {
        const fee = await this.findOne(id);
        const bankInfo = this.vietQRService.getDefaultBankInfo();
        const qrUrl = this.vietQRService.generateQRUrl({
            ...bankInfo,
            amount: fee.amount,
            memo: fee.transferCode,
        });
        return { qrUrl, tuitionFee: fee };
    }
    async getStatsByClass(classId, month, year) {
        const fees = await this.tuitionFeeModel
            .find({
            classId: new mongoose_2.Types.ObjectId(classId),
            month,
            year,
        })
            .exec();
        const stats = {
            total: fees.length,
            pending: 0,
            paid: 0,
            overdue: 0,
            cancelled: 0,
            totalAmount: 0,
            paidAmount: 0,
        };
        fees.forEach((fee) => {
            stats.totalAmount += fee.amount;
            switch (fee.status) {
                case tuition_fee_schema_1.TuitionFeeStatus.PENDING:
                    stats.pending++;
                    break;
                case tuition_fee_schema_1.TuitionFeeStatus.PAID:
                    stats.paid++;
                    stats.paidAmount += fee.amount;
                    break;
                case tuition_fee_schema_1.TuitionFeeStatus.OVERDUE:
                    stats.overdue++;
                    break;
                case tuition_fee_schema_1.TuitionFeeStatus.CANCELLED:
                    stats.cancelled++;
                    break;
            }
        });
        return stats;
    }
};
exports.TuitionFeesService = TuitionFeesService;
exports.TuitionFeesService = TuitionFeesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(tuition_fee_schema_1.TuitionFee.name)),
    __param(1, (0, mongoose_1.InjectModel)(student_schema_1.Student.name)),
    __param(2, (0, mongoose_1.InjectModel)(class_schema_1.Class.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        vietqr_1.VietQRService])
], TuitionFeesService);
//# sourceMappingURL=tuition-fees.service.js.map
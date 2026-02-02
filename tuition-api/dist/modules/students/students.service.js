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
exports.StudentsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const student_schema_1 = require("./schemas/student.schema");
let StudentsService = class StudentsService {
    studentModel;
    constructor(studentModel) {
        this.studentModel = studentModel;
    }
    async create(createStudentDto) {
        const existing = await this.studentModel
            .findOne({ studentCode: createStudentDto.studentCode.toUpperCase() })
            .exec();
        if (existing) {
            throw new common_1.ConflictException(`Student code ${createStudentDto.studentCode} already exists`);
        }
        const student = new this.studentModel({
            ...createStudentDto,
            studentCode: createStudentDto.studentCode.toUpperCase(),
            classId: new mongoose_2.Types.ObjectId(createStudentDto.classId),
        });
        return student.save();
    }
    async findAll(query) {
        const { classId, schoolId, search, isActive, page = 1, limit = 10 } = query;
        const filter = {};
        if (classId) {
            filter.classId = new mongoose_2.Types.ObjectId(classId);
        }
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { studentCode: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
                { parentPhone: { $regex: search, $options: 'i' } },
            ];
        }
        if (isActive !== undefined) {
            filter.isActive = isActive;
        }
        let pipeline = [{ $match: filter }];
        if (schoolId) {
            pipeline = [
                {
                    $lookup: {
                        from: 'classes',
                        localField: 'classId',
                        foreignField: '_id',
                        as: 'class',
                    },
                },
                { $unwind: '$class' },
                {
                    $match: {
                        'class.schoolId': new mongoose_2.Types.ObjectId(schoolId),
                        ...filter,
                    },
                },
                {
                    $lookup: {
                        from: 'schools',
                        localField: 'class.schoolId',
                        foreignField: '_id',
                        as: 'school',
                    },
                },
                { $unwind: { path: '$school', preserveNullAndEmptyArrays: true } },
            ];
        }
        let dataResult;
        let total;
        if (schoolId) {
            const [data, countData] = await Promise.all([
                this.studentModel
                    .aggregate([
                    ...pipeline,
                    { $sort: { createdAt: -1 } },
                    { $skip: (page - 1) * limit },
                    { $limit: limit },
                ])
                    .exec(),
                this.studentModel.aggregate([...pipeline, { $count: 'total' }]).exec(),
            ]);
            dataResult = data;
            total = countData[0]?.total || 0;
        }
        else {
            const [data, count] = await Promise.all([
                this.studentModel
                    .find(filter)
                    .populate({
                    path: 'classId',
                    select: 'name code schoolId feePerMonth',
                    populate: { path: 'schoolId', select: 'name code' },
                })
                    .sort({ createdAt: -1 })
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .exec(),
                this.studentModel.countDocuments(filter).exec(),
            ]);
            dataResult = data;
            total = count;
        }
        return {
            data: dataResult,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id) {
        const student = await this.studentModel
            .findById(id)
            .populate({
            path: 'classId',
            select: 'name code schoolId feePerMonth',
            populate: { path: 'schoolId', select: 'name code' },
        })
            .exec();
        if (!student) {
            throw new common_1.NotFoundException(`Student with ID ${id} not found`);
        }
        return student;
    }
    async findByCode(code) {
        const student = await this.studentModel
            .findOne({ studentCode: code.toUpperCase() })
            .populate({
            path: 'classId',
            select: 'name code schoolId feePerMonth',
            populate: { path: 'schoolId', select: 'name code' },
        })
            .exec();
        if (!student) {
            throw new common_1.NotFoundException(`Student with code ${code} not found`);
        }
        return student;
    }
    async update(id, updateStudentDto) {
        const updateData = { ...updateStudentDto };
        if (updateStudentDto.classId) {
            updateData.classId = new mongoose_2.Types.ObjectId(updateStudentDto.classId);
        }
        const student = await this.studentModel
            .findByIdAndUpdate(id, updateData, { new: true })
            .populate({
            path: 'classId',
            select: 'name code schoolId feePerMonth',
            populate: { path: 'schoolId', select: 'name code' },
        })
            .exec();
        if (!student) {
            throw new common_1.NotFoundException(`Student with ID ${id} not found`);
        }
        return student;
    }
    async remove(id) {
        const result = await this.studentModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new common_1.NotFoundException(`Student with ID ${id} not found`);
        }
    }
    async findByClass(classId) {
        return this.studentModel
            .find({ classId: new mongoose_2.Types.ObjectId(classId), isActive: true })
            .sort({ name: 1 })
            .exec();
    }
    async countByClass(classId) {
        return this.studentModel
            .countDocuments({ classId: new mongoose_2.Types.ObjectId(classId), isActive: true })
            .exec();
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(student_schema_1.Student.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], StudentsService);
//# sourceMappingURL=students.service.js.map
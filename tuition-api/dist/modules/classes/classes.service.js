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
exports.ClassesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const class_schema_1 = require("./schemas/class.schema");
let ClassesService = class ClassesService {
    classModel;
    constructor(classModel) {
        this.classModel = classModel;
    }
    async create(createClassDto) {
        const existing = await this.classModel
            .findOne({ code: createClassDto.code.toUpperCase() })
            .exec();
        if (existing) {
            throw new common_1.ConflictException(`Class code ${createClassDto.code} already exists`);
        }
        const classEntity = new this.classModel({
            ...createClassDto,
            code: createClassDto.code.toUpperCase(),
            schoolId: new mongoose_2.Types.ObjectId(createClassDto.schoolId),
        });
        return classEntity.save();
    }
    async findAll(query) {
        const { schoolId, search, isActive, page = 1, limit = 10 } = query;
        const filter = {};
        if (schoolId) {
            filter.schoolId = new mongoose_2.Types.ObjectId(schoolId);
        }
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { code: { $regex: search, $options: 'i' } },
            ];
        }
        if (isActive !== undefined) {
            filter.isActive = isActive;
        }
        const [data, total] = await Promise.all([
            this.classModel
                .find(filter)
                .populate('schoolId', 'name code')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .exec(),
            this.classModel.countDocuments(filter).exec(),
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
        const classEntity = await this.classModel
            .findById(id)
            .populate('schoolId', 'name code')
            .exec();
        if (!classEntity) {
            throw new common_1.NotFoundException(`Class with ID ${id} not found`);
        }
        return classEntity;
    }
    async findByCode(code) {
        const classEntity = await this.classModel
            .findOne({ code: code.toUpperCase() })
            .populate('schoolId', 'name code')
            .exec();
        if (!classEntity) {
            throw new common_1.NotFoundException(`Class with code ${code} not found`);
        }
        return classEntity;
    }
    async update(id, updateClassDto) {
        if (updateClassDto.code) {
            const existing = await this.classModel
                .findOne({
                code: updateClassDto.code.toUpperCase(),
                _id: { $ne: id },
            })
                .exec();
            if (existing) {
                throw new common_1.ConflictException(`Class code ${updateClassDto.code} already exists`);
            }
            updateClassDto.code = updateClassDto.code.toUpperCase();
        }
        const classEntity = await this.classModel
            .findByIdAndUpdate(id, updateClassDto, { new: true })
            .populate('schoolId', 'name code')
            .exec();
        if (!classEntity) {
            throw new common_1.NotFoundException(`Class with ID ${id} not found`);
        }
        return classEntity;
    }
    async remove(id) {
        const result = await this.classModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new common_1.NotFoundException(`Class with ID ${id} not found`);
        }
    }
    async findBySchool(schoolId) {
        return this.classModel
            .find({ schoolId: new mongoose_2.Types.ObjectId(schoolId), isActive: true })
            .sort({ name: 1 })
            .exec();
    }
    async getActiveClasses() {
        return this.classModel
            .find({ isActive: true })
            .populate('schoolId', 'name code')
            .sort({ name: 1 })
            .exec();
    }
};
exports.ClassesService = ClassesService;
exports.ClassesService = ClassesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(class_schema_1.Class.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ClassesService);
//# sourceMappingURL=classes.service.js.map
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
exports.SchoolsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const school_schema_1 = require("./schemas/school.schema");
let SchoolsService = class SchoolsService {
    schoolModel;
    constructor(schoolModel) {
        this.schoolModel = schoolModel;
    }
    async create(createSchoolDto) {
        const existing = await this.schoolModel
            .findOne({ code: createSchoolDto.code.toUpperCase() })
            .exec();
        if (existing) {
            throw new common_1.ConflictException(`School code ${createSchoolDto.code} already exists`);
        }
        const school = new this.schoolModel({
            ...createSchoolDto,
            code: createSchoolDto.code.toUpperCase(),
        });
        return school.save();
    }
    async findAll(query) {
        const { search, isActive, page = 1, limit = 10 } = query;
        const filter = {};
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
            this.schoolModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .exec(),
            this.schoolModel.countDocuments(filter).exec(),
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
        const school = await this.schoolModel.findById(id).exec();
        if (!school) {
            throw new common_1.NotFoundException(`School with ID ${id} not found`);
        }
        return school;
    }
    async findByCode(code) {
        const school = await this.schoolModel
            .findOne({ code: code.toUpperCase() })
            .exec();
        if (!school) {
            throw new common_1.NotFoundException(`School with code ${code} not found`);
        }
        return school;
    }
    async update(id, updateSchoolDto) {
        const updateData = { ...updateSchoolDto };
        if ('code' in updateSchoolDto && updateSchoolDto.code) {
            const newCode = updateSchoolDto.code.toUpperCase();
            const existing = await this.schoolModel
                .findOne({
                code: newCode,
                _id: { $ne: id },
            })
                .exec();
            if (existing) {
                throw new common_1.ConflictException(`School code ${updateSchoolDto.code} already exists`);
            }
            updateData.code = newCode;
        }
        const school = await this.schoolModel
            .findByIdAndUpdate(id, updateData, { new: true })
            .exec();
        if (!school) {
            throw new common_1.NotFoundException(`School with ID ${id} not found`);
        }
        return school;
    }
    async remove(id) {
        const result = await this.schoolModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new common_1.NotFoundException(`School with ID ${id} not found`);
        }
    }
    async getActiveSchools() {
        return this.schoolModel.find({ isActive: true }).sort({ name: 1 }).exec();
    }
};
exports.SchoolsService = SchoolsService;
exports.SchoolsService = SchoolsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(school_schema_1.School.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], SchoolsService);
//# sourceMappingURL=schools.service.js.map
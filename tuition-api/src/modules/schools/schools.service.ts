import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { School, SchoolDocument } from './schemas/school.schema';
import { CreateSchoolDto, UpdateSchoolDto } from './dto';

import { Class, ClassDocument } from '../classes/schemas/class.schema';

@Injectable()
export class SchoolsService {
  constructor(
    @InjectModel(School.name) private schoolModel: Model<SchoolDocument>,
    @InjectModel(Class.name) private classModel: Model<ClassDocument>,
  ) {}

  async create(createSchoolDto: CreateSchoolDto): Promise<School> {
    const existing = await this.schoolModel
      .findOne({ code: createSchoolDto.code.toUpperCase() })
      .exec();
    if (existing) {
      throw new ConflictException(`School code ${createSchoolDto.code} already exists`);
    }

    const school = new this.schoolModel({
      ...createSchoolDto,
      code: createSchoolDto.code.toUpperCase(),
    });
    return school.save();
  }

  async findAll(query: {
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }) {
    const { search, isActive, page = 1, limit = 10 } = query;

    const filter: any = {};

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

  async findOne(id: string): Promise<School> {
    const school = await this.schoolModel.findById(id).exec();
    if (!school) {
      throw new NotFoundException(`School with ID ${id} not found`);
    }
    return school;
  }

  async findByCode(code: string): Promise<School> {
    const school = await this.schoolModel
      .findOne({ code: code.toUpperCase() })
      .exec();
    if (!school) {
      throw new NotFoundException(`School with code ${code} not found`);
    }
    return school;
  }

  async update(id: string, updateSchoolDto: UpdateSchoolDto): Promise<School> {
    const updateData: Record<string, any> = { ...updateSchoolDto };
    
    if ('code' in updateSchoolDto && updateSchoolDto.code) {
      const newCode = (updateSchoolDto.code as string).toUpperCase();
      const existing = await this.schoolModel
        .findOne({
          code: newCode,
          _id: { $ne: id },
        })
        .exec();
      if (existing) {
        throw new ConflictException(`School code ${updateSchoolDto.code} already exists`);
      }
      updateData.code = newCode;
    }

    const school = await this.schoolModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!school) {
      throw new NotFoundException(`School with ID ${id} not found`);
    }

    return school;
  }

  async remove(id: string): Promise<void> {
    // Check if there are any classes in this school
    const classCount = await this.classModel.countDocuments({ schoolId: new Types.ObjectId(id) });
    if (classCount > 0) {
      throw new ConflictException('Không thể xóa trường học đã có lớp học. Vui lòng xóa lớp học trước.');
    }

    const result = await this.schoolModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`School with ID ${id} not found`);
    }
  }

  async getActiveSchools(): Promise<School[]> {
    return this.schoolModel.find({ isActive: true }).sort({ name: 1 }).exec();
  }
}

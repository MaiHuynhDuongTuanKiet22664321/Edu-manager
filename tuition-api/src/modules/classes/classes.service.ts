import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Class, ClassDocument } from './schemas/class.schema';
import { CreateClassDto, UpdateClassDto } from './dto';

import { Student, StudentDocument } from '../students/schemas/student.schema';

@Injectable()
export class ClassesService {
  constructor(
    @InjectModel(Class.name) private classModel: Model<ClassDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
  ) {}

  async create(createClassDto: CreateClassDto): Promise<Class> {
    const existing = await this.classModel
      .findOne({ code: createClassDto.code.toUpperCase() })
      .exec();
    if (existing) {
      throw new ConflictException(`Class code ${createClassDto.code} already exists`);
    }

    const classEntity = new this.classModel({
      ...createClassDto,
      code: createClassDto.code.toUpperCase(),
      schoolId: new Types.ObjectId(createClassDto.schoolId),
    });
    return classEntity.save();
  }

  async findAll(query: {
    schoolId?: string;
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }) {
    const { schoolId, search, isActive, page = 1, limit = 10 } = query;

    const filter: any = {};

    if (schoolId) {
      filter.schoolId = new Types.ObjectId(schoolId);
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

  async findOne(id: string): Promise<Class> {
    const classEntity = await this.classModel
      .findById(id)
      .populate('schoolId', 'name code')
      .exec();
    if (!classEntity) {
      throw new NotFoundException(`Class with ID ${id} not found`);
    }
    return classEntity;
  }

  async findByCode(code: string): Promise<Class> {
    const classEntity = await this.classModel
      .findOne({ code: code.toUpperCase() })
      .populate('schoolId', 'name code')
      .exec();
    if (!classEntity) {
      throw new NotFoundException(`Class with code ${code} not found`);
    }
    return classEntity;
  }

  async update(id: string, updateClassDto: UpdateClassDto): Promise<Class> {
    if (updateClassDto.code) {
      const existing = await this.classModel
        .findOne({
          code: updateClassDto.code.toUpperCase(),
          _id: { $ne: id },
        })
        .exec();
      if (existing) {
        throw new ConflictException(`Class code ${updateClassDto.code} already exists`);
      }
      updateClassDto.code = updateClassDto.code.toUpperCase();
    }

    const classEntity = await this.classModel
      .findByIdAndUpdate(id, updateClassDto, { new: true })
      .populate('schoolId', 'name code')
      .exec();

    if (!classEntity) {
      throw new NotFoundException(`Class with ID ${id} not found`);
    }

    return classEntity;
  }

  async remove(id: string): Promise<void> {
    // Check if there are any students in this class
    const studentCount = await this.studentModel.countDocuments({ classId: new Types.ObjectId(id) });
    if (studentCount > 0) {
      throw new ConflictException('Không thể xóa lớp học đã có học sinh. Vui lòng xóa học sinh trước.');
    }

    const result = await this.classModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Class with ID ${id} not found`);
    }
  }

  async findBySchool(schoolId: string): Promise<Class[]> {
    return this.classModel
      .find({ schoolId: new Types.ObjectId(schoolId), isActive: true })
      .sort({ name: 1 })
      .exec();
  }

  async getActiveClasses(): Promise<Class[]> {
    return this.classModel
      .find({ isActive: true })
      .populate('schoolId', 'name code')
      .sort({ name: 1 })
      .exec();
  }
}

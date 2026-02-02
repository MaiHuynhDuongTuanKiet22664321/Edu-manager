import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Student, StudentDocument } from './schemas/student.schema';
import { CreateStudentDto, UpdateStudentDto } from './dto';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
  ) {}

  async create(createStudentDto: CreateStudentDto): Promise<Student> {
    const existing = await this.studentModel
      .findOne({ studentCode: createStudentDto.studentCode.toUpperCase() })
      .exec();
    if (existing) {
      throw new ConflictException(
        `Student code ${createStudentDto.studentCode} already exists`,
      );
    }

    const student = new this.studentModel({
      ...createStudentDto,
      studentCode: createStudentDto.studentCode.toUpperCase(),
      classId: new Types.ObjectId(createStudentDto.classId),
    });
    return student.save();
  }

  async findAll(query: {
    classId?: string;
    schoolId?: string;
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }) {
    const { classId, schoolId, search, isActive, page = 1, limit = 10 } = query;

    const filter: any = {};

    if (classId) {
      filter.classId = new Types.ObjectId(classId);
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

    let pipeline: any[] = [{ $match: filter }];

    // If filtering by schoolId, we need to join with classes collection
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
            'class.schoolId': new Types.ObjectId(schoolId),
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

    let dataResult: any[];
    let total: number;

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
    } else {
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

  async findOne(id: string): Promise<Student> {
    const student = await this.studentModel
      .findById(id)
      .populate({
        path: 'classId',
        select: 'name code schoolId feePerMonth',
        populate: { path: 'schoolId', select: 'name code' },
      })
      .exec();
    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }
    return student;
  }

  async findByCode(code: string): Promise<Student> {
    const student = await this.studentModel
      .findOne({ studentCode: code.toUpperCase() })
      .populate({
        path: 'classId',
        select: 'name code schoolId feePerMonth',
        populate: { path: 'schoolId', select: 'name code' },
      })
      .exec();
    if (!student) {
      throw new NotFoundException(`Student with code ${code} not found`);
    }
    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto): Promise<Student> {
    const updateData: any = { ...updateStudentDto };

    if (updateStudentDto.classId) {
      updateData.classId = new Types.ObjectId(updateStudentDto.classId);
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
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    return student;
  }

  async remove(id: string): Promise<void> {
    const result = await this.studentModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }
  }

  async findByClass(classId: string): Promise<Student[]> {
    return this.studentModel
      .find({ classId: new Types.ObjectId(classId), isActive: true })
      .sort({ name: 1 })
      .exec();
  }

  async countByClass(classId: string): Promise<number> {
    return this.studentModel
      .countDocuments({ classId: new Types.ObjectId(classId), isActive: true })
      .exec();
  }
}

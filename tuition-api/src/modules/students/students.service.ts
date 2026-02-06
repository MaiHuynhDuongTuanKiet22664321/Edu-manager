import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Student, StudentDocument } from './schemas/student.schema';
import { CreateStudentDto, UpdateStudentDto, AutoCreateStudentDto } from './dto';

import { TuitionFee, TuitionFeeDocument } from '../tuition-fees/schemas/tuition-fee.schema';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(TuitionFee.name) private tuitionFeeModel: Model<TuitionFeeDocument>,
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
    // Check if there are any tuition fees for this student
    const feeCount = await this.tuitionFeeModel.countDocuments({ studentId: new Types.ObjectId(id) });
    if (feeCount > 0) {
      throw new ConflictException('Không thể xóa học sinh đã có thông tin học phí. Vui lòng xóa học phí trước.');
    }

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

  /**
   * Generate unique student code for a class
   * Format: {CLASS_CODE}{STT} (e.g., 10A1001, 10A1002)
   */
  async generateStudentCode(classId: string): Promise<string> {
    // Get class information using raw MongoDB query
    const db = this.studentModel.db;
    const classCollection = db.collection('classes');
    
    const classInfo = await classCollection.findOne({
      _id: new Types.ObjectId(classId)
    });
    
    if (!classInfo) {
      throw new NotFoundException('Class not found');
    }

    const classCode = classInfo.code || 'UNK';
    
    // Find the highest existing student code for this class
    const students = await this.studentModel
      .find({ classId: new Types.ObjectId(classId) })
      .sort({ studentCode: -1 })
      .limit(1)
      .exec();
    
    let nextNumber = 1;
    
    if (students.length > 0) {
      const lastStudentCode = students[0].studentCode;
      // Extract the numeric part from the last student code
      const numericPart = lastStudentCode.replace(/[^0-9]/g, '');
      const lastNumber = parseInt(numericPart.slice(-3)) || 0;
      nextNumber = lastNumber + 1;
    }
    
    // Generate new student code with 3-digit padding
    const newStudentCode = `${classCode}${String(nextNumber).padStart(3, '0')}`;
    
    // Double-check if the generated code already exists
    const existingStudent = await this.studentModel
      .findOne({ studentCode: newStudentCode })
      .exec();
    
    if (existingStudent) {
      // If somehow the code still exists, increment and try again
      return this.generateStudentCode(classId);
    }
    
    return newStudentCode;
  }

  /**
   * Create student with auto-generated student code
   */
  async createWithAutoCode(createStudentDto: AutoCreateStudentDto): Promise<Student> {
    const studentCode = await this.generateStudentCode(createStudentDto.classId);
    
    const student = new this.studentModel({
      ...createStudentDto,
      studentCode: studentCode.toUpperCase(),
      classId: new Types.ObjectId(createStudentDto.classId),
    });
    
    return student.save();
  }
}

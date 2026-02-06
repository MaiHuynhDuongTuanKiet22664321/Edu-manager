import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  TuitionFee,
  TuitionFeeDocument,
  TuitionFeeStatus,
} from './schemas/tuition-fee.schema';
import { Student, StudentDocument } from '../students/schemas/student.schema';
import { Class, ClassDocument } from '../classes/schemas/class.schema';
import {
  CreateTuitionFeeDto,
  GenerateMonthlyFeesDto,
  UpdateTuitionFeeStatusDto,
} from './dto';
import { VietQRService } from '../../shared/vietqr';

import { Payment, PaymentDocument } from '../payments/schemas/payment.schema';

@Injectable()
export class TuitionFeesService {
  constructor(
    @InjectModel(TuitionFee.name)
    private tuitionFeeModel: Model<TuitionFeeDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(Class.name) private classModel: Model<ClassDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    private vietQRService: VietQRService,
  ) {}

  // ... (rest of the file until remove method or equivalent) - wait, remove method is not in outline but likely exists or needs to be added. 
  // Checking list_dir again or view_file to confirm remove method existence. 
  // Outline didn't show `remove`. I'll add it or check first.
  
  // Actually, I should probably check if `remove` exists first. The outline didn't explicitly show `remove` but it showed truncated content.
  // I will check the file content first to be safe.
  async remove(id: string): Promise<void> {
     // Check if there are any payments for this tuition fee
    const paymentCount = await this.paymentModel.countDocuments({ tuitionFeeId: new Types.ObjectId(id) });
    if (paymentCount > 0) {
      throw new ConflictException('Không thể xóa khoản học phí đã có thanh toán. Vui lòng xóa thanh toán trước.');
    }

    const result = await this.tuitionFeeModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`TuitionFee with ID ${id} not found`);
    }
  }

  /**
   * Generate transfer code format: {SCHOOL_CODE}{CLASS_CODE}{STUDENT_CODE}{MMYYYY}
   */
  private generateTransferCode(
    schoolCode: string,
    classCode: string,
    studentCode: string,
    month: number,
    year: number,
  ): string {
    const monthStr = month.toString().padStart(2, '0');
    return `${schoolCode}${classCode}${studentCode}${monthStr}${year}`.toUpperCase();
  }

  async create(createTuitionFeeDto: CreateTuitionFeeDto): Promise<TuitionFee> {
    const student = await this.studentModel
      .findById(createTuitionFeeDto.studentId)
      .populate({
        path: 'classId',
        populate: { path: 'schoolId' },
      })
      .exec();

    if (!student) {
      throw new NotFoundException(
        `Student ${createTuitionFeeDto.studentId} not found`,
      );
    }

    const classData = student.classId as any;
    const schoolData = classData.schoolId as any;

    const transferCode = this.generateTransferCode(
      schoolData.code,
      classData.code,
      student.studentCode,
      createTuitionFeeDto.month,
      createTuitionFeeDto.year,
    );

    // Check for duplicate
    const existing = await this.tuitionFeeModel
      .findOne({
        studentId: createTuitionFeeDto.studentId,
        month: createTuitionFeeDto.month,
        year: createTuitionFeeDto.year,
      })
      .exec();

    if (existing) {
      throw new ConflictException(
        `Tuition fee for student ${student.name} in ${createTuitionFeeDto.month}/${createTuitionFeeDto.year} already exists`,
      );
    }

    const tuitionFee = new this.tuitionFeeModel({
      ...createTuitionFeeDto,
      studentId: new Types.ObjectId(createTuitionFeeDto.studentId),
      classId: new Types.ObjectId(createTuitionFeeDto.classId),
      transferCode,
    });

    return tuitionFee.save();
  }

  async generateMonthlyFees(
    dto: GenerateMonthlyFeesDto,
  ): Promise<{ created: number; skipped: number; fees: TuitionFee[] }> {
    const classData = await this.classModel
      .findById(dto.classId)
      .populate('schoolId')
      .exec();

    if (!classData) {
      throw new NotFoundException(`Class ${dto.classId} not found`);
    }

    const schoolData = classData.schoolId as any;
    const students = await this.studentModel
      .find({ classId: new Types.ObjectId(dto.classId), isActive: true })
      .exec();

    if (students.length === 0) {
      throw new BadRequestException('No active students in this class');
    }

    let created = 0;
    let skipped = 0;
    const fees: TuitionFee[] = [];

    for (const student of students) {
      // Check if already exists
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

      const transferCode = this.generateTransferCode(
        schoolData.code,
        classData.code,
        student.studentCode,
        dto.month,
        dto.year,
      );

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

  async findAll(query: {
    classId?: string;
    studentId?: string;
    month?: number;
    year?: number;
    status?: TuitionFeeStatus;
    page?: number;
    limit?: number;
  }) {
    const {
      classId,
      studentId,
      month,
      year,
      status,
      page = 1,
      limit = 10,
    } = query;

    const filter: any = {};

    if (classId) {
      filter.classId = new Types.ObjectId(classId);
    }
    if (studentId) {
      filter.studentId = new Types.ObjectId(studentId);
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

  async findOne(id: string): Promise<TuitionFee> {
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
      throw new NotFoundException(`Tuition fee ${id} not found`);
    }

    return fee;
  }

  async findByTransferCode(transferCode: string): Promise<TuitionFee | null> {
    return this.tuitionFeeModel
      .findOne({ transferCode: transferCode.toUpperCase() })
      .populate({
        path: 'studentId',
        select: 'name studentCode',
      })
      .exec();
  }

  async updateStatus(
    id: string,
    updateDto: UpdateTuitionFeeStatusDto,
  ): Promise<TuitionFee> {
    const fee = await this.tuitionFeeModel
      .findByIdAndUpdate(
        id,
        { status: updateDto.status, note: updateDto.note },
        { new: true },
      )
      .exec();

    if (!fee) {
      throw new NotFoundException(`Tuition fee ${id} not found`);
    }

    return fee;
  }

  async getClassFeesByMonth(
    classId: string,
    month: number,
    year: number,
  ): Promise<TuitionFee[]> {
    return this.tuitionFeeModel
      .find({
        classId: new Types.ObjectId(classId),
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

  /**
   * Get QR code URL for a tuition fee
   */
  async getQRCode(id: string): Promise<{ qrUrl: string; tuitionFee: TuitionFee }> {
    const fee = await this.findOne(id);
    const bankInfo = this.vietQRService.getDefaultBankInfo();

    const qrUrl = this.vietQRService.generateQRUrl({
      ...bankInfo,
      amount: fee.amount,
      memo: fee.transferCode,
    });

    return { qrUrl, tuitionFee: fee };
  }

  async getStatsByClass(classId: string, month: number, year: number) {
    const fees = await this.tuitionFeeModel
      .find({
        classId: new Types.ObjectId(classId),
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
        case TuitionFeeStatus.PENDING:
          stats.pending++;
          break;
        case TuitionFeeStatus.PAID:
          stats.paid++;
          stats.paidAmount += fee.amount;
          break;
        case TuitionFeeStatus.OVERDUE:
          stats.overdue++;
          break;
        case TuitionFeeStatus.CANCELLED:
          stats.cancelled++;
          break;
      }
    });

    return stats;
  }
}

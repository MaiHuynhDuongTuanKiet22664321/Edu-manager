import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment, PaymentDocument } from './schemas/payment.schema';
import {
  TuitionFee,
  TuitionFeeDocument,
  TuitionFeeStatus,
} from '../tuition-fees/schemas/tuition-fee.schema';
import { CreatePaymentDto, ReconcilePaymentDto } from './dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(TuitionFee.name)
    private tuitionFeeModel: Model<TuitionFeeDocument>,
  ) {}

  async create(createPaymentDto: CreatePaymentDto): Promise<Payment> {
    const tuitionFee = await this.tuitionFeeModel
      .findById(createPaymentDto.tuitionFeeId)
      .exec();

    if (!tuitionFee) {
      throw new NotFoundException(
        `Tuition fee ${createPaymentDto.tuitionFeeId} not found`,
      );
    }

    if (tuitionFee.status === TuitionFeeStatus.PAID) {
      throw new BadRequestException('This tuition fee has already been paid');
    }

    const payment = new this.paymentModel({
      ...createPaymentDto,
      tuitionFeeId: new Types.ObjectId(createPaymentDto.tuitionFeeId),
      paidAt: createPaymentDto.paidAt
        ? new Date(createPaymentDto.paidAt)
        : new Date(),
    });

    const savedPayment = await payment.save();

    // Update tuition fee status to paid
    await this.tuitionFeeModel.findByIdAndUpdate(createPaymentDto.tuitionFeeId, {
      status: TuitionFeeStatus.PAID,
    });

    return savedPayment;
  }

  /**
   * Reconcile payment by matching transfer content with transfer code
   */
  async reconcile(dto: ReconcilePaymentDto): Promise<{
    success: boolean;
    payment?: Payment;
    tuitionFee?: TuitionFee;
    message: string;
  }> {
    // Extract transfer code from transfer content
    // Users might include extra text, so we search for the pattern
    const transferContent = dto.transferContent.toUpperCase().replace(/\s+/g, '');

    // Find tuition fee by transfer code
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
      // Try to find by exact match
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

    const fee = tuitionFee!;

    if (fee.status === TuitionFeeStatus.PAID) {
      return {
        success: false,
        tuitionFee: fee,
        message: 'This tuition fee has already been paid',
      };
    }

    // Validate amount
    if (dto.amount < fee.amount) {
      return {
        success: false,
        tuitionFee: fee,
        message: `Payment amount (${dto.amount}) is less than required amount (${fee.amount})`,
      };
    }

    // Create payment
    const payment = new this.paymentModel({
      tuitionFeeId: fee._id,
      amount: dto.amount,
      transferContent: dto.transferContent,
      bankRef: dto.bankRef,
      paidAt: dto.paidAt ? new Date(dto.paidAt) : new Date(),
    });

    const savedPayment = await payment.save();

    // Update tuition fee status
    await this.tuitionFeeModel.findByIdAndUpdate(fee._id, {
      status: TuitionFeeStatus.PAID,
    });

    return {
      success: true,
      payment: savedPayment,
      tuitionFee: fee,
      message: 'Payment reconciled successfully',
    };
  }

  async findAll(query: {
    tuitionFeeId?: string;
    page?: number;
    limit?: number;
  }) {
    const { tuitionFeeId, page = 1, limit = 10 } = query;

    const filter: any = {};

    if (tuitionFeeId) {
      filter.tuitionFeeId = new Types.ObjectId(tuitionFeeId);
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

  async findOne(id: string): Promise<Payment> {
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
      throw new NotFoundException(`Payment ${id} not found`);
    }

    return payment;
  }

  async getPaymentsByDateRange(startDate: Date, endDate: Date) {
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

  async getStats(query: { startDate?: Date; endDate?: Date }) {
    const filter: any = {};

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
}

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum TuitionFeeStatus {
  PENDING = 'pending',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

export type TuitionFeeDocument = TuitionFee & Document;

@Schema({ timestamps: true })
export class TuitionFee {
  @Prop({ type: Types.ObjectId, ref: 'Student', required: true, index: true })
  studentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Class', required: true, index: true })
  classId: Types.ObjectId;

  @Prop({ required: true, min: 1, max: 12 })
  month: number;

  @Prop({ required: true, min: 2020 })
  year: number;

  @Prop({ required: true, min: 0 })
  amount: number;

  @Prop({
    type: String,
    enum: TuitionFeeStatus,
    default: TuitionFeeStatus.PENDING,
    index: true,
  })
  status: TuitionFeeStatus;

  @Prop({ type: Date })
  dueDate: Date;

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  transferCode: string;

  @Prop({ trim: true })
  note: string;
}

export const TuitionFeeSchema = SchemaFactory.createForClass(TuitionFee);

// Compound indexes
TuitionFeeSchema.index({ studentId: 1, month: 1, year: 1 }, { unique: true });
TuitionFeeSchema.index({ classId: 1, month: 1, year: 1 });
TuitionFeeSchema.index({ transferCode: 1 }, { unique: true });
TuitionFeeSchema.index({ status: 1, dueDate: 1 });

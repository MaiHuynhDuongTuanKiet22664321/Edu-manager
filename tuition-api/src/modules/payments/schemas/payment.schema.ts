import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentDocument = Payment & Document;

@Schema({ timestamps: true })
export class Payment {
  @Prop({ type: Types.ObjectId, ref: 'TuitionFee', required: true, index: true })
  tuitionFeeId: Types.ObjectId;

  @Prop({ required: true, min: 0 })
  amount: number;

  @Prop({ type: Date, default: Date.now })
  paidAt: Date;

  @Prop({ trim: true })
  transferContent: string;

  @Prop({ trim: true })
  bankRef: string;

  @Prop({ trim: true })
  note: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);

// Indexes
PaymentSchema.index({ tuitionFeeId: 1 });
PaymentSchema.index({ paidAt: -1 });
PaymentSchema.index({ transferContent: 'text' });

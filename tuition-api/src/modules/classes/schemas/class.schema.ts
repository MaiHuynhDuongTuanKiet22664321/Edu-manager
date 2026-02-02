import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ClassDocument = Class & Document;

@Schema({ timestamps: true })
export class Class {
  @Prop({ type: Types.ObjectId, ref: 'School', required: true, index: true })
  schoolId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ trim: true })
  description: string;

  @Prop({ required: true, min: 0 })
  feePerMonth: number;

  @Prop({ trim: true })
  schedule: string;

  @Prop({ trim: true })
  teacher: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const ClassSchema = SchemaFactory.createForClass(Class);

// Indexes
ClassSchema.index({ code: 1 }, { unique: true });
ClassSchema.index({ schoolId: 1, isActive: 1 });
ClassSchema.index({ name: 'text' });

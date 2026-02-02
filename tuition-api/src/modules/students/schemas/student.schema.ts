import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type StudentDocument = Student & Document;

@Schema({ timestamps: true })
export class Student {
  @Prop({ type: Types.ObjectId, ref: 'Class', required: true, index: true })
  classId: Types.ObjectId;

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  studentCode: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  phone: string;

  @Prop({ trim: true })
  parentName: string;

  @Prop({ trim: true })
  parentPhone: string;

  @Prop({ trim: true, lowercase: true })
  email: string;

  @Prop({ trim: true })
  address: string;

  @Prop({ type: Date, default: Date.now })
  enrollDate: Date;

  @Prop({ trim: true })
  note: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const StudentSchema = SchemaFactory.createForClass(Student);

// Indexes
StudentSchema.index({ studentCode: 1 }, { unique: true });
StudentSchema.index({ classId: 1, isActive: 1 });
StudentSchema.index({ name: 'text' });

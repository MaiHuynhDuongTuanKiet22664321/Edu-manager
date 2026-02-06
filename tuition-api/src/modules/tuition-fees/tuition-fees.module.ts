import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TuitionFeesController } from './tuition-fees.controller';
import { TuitionFeesService } from './tuition-fees.service';
import { TuitionFee, TuitionFeeSchema } from './schemas/tuition-fee.schema';
import { Student, StudentSchema } from '../students/schemas/student.schema';
import { Class, ClassSchema } from '../classes/schemas/class.schema';

import { Payment, PaymentSchema } from '../payments/schemas/payment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TuitionFee.name, schema: TuitionFeeSchema },
      { name: Student.name, schema: StudentSchema },
      { name: Class.name, schema: ClassSchema },
      { name: Payment.name, schema: PaymentSchema },
    ]),
  ],
  controllers: [TuitionFeesController],
  providers: [TuitionFeesService],
  exports: [TuitionFeesService],
})
export class TuitionFeesModule {}

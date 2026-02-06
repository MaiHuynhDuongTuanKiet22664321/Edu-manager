import { 
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Res,
  BadRequestException
} from '@nestjs/common';
import { TuitionFeesService } from './tuition-fees.service';
import {
  CreateTuitionFeeDto,
  GenerateMonthlyFeesDto,
  UpdateTuitionFeeStatusDto,
} from './dto';
import { TuitionFeeStatus } from './schemas/tuition-fee.schema';
import { JwtAuthGuard } from '../../common/guards';

@Controller('tuition-fees')
@UseGuards(JwtAuthGuard)
export class TuitionFeesController {
  constructor(private readonly tuitionFeesService: TuitionFeesService) {}

  @Post()
  create(@Body() createTuitionFeeDto: CreateTuitionFeeDto) {
    return this.tuitionFeesService.create(createTuitionFeeDto);
  }

  @Post('generate')
  generateMonthlyFees(@Body() dto: GenerateMonthlyFeesDto) {
    return this.tuitionFeesService.generateMonthlyFees(dto);
  }

  @Get()
  findAll(
    @Query('classId') classId?: string,
    @Query('studentId') studentId?: string,
    @Query('month') month?: number,
    @Query('year') year?: number,
    @Query('status') status?: TuitionFeeStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.tuitionFeesService.findAll({
      classId,
      studentId,
      month,
      year,
      status,
      page,
      limit,
    });
  }

  @Get('by-class/:classId/:month/:year')
  getClassFeesByMonth(
    @Param('classId') classId: string,
    @Param('month') month: number,
    @Param('year') year: number,
  ) {
    return this.tuitionFeesService.getClassFeesByMonth(classId, month, year);
  }

  @Get('stats/:classId/:month/:year')
  getStatsByClass(
    @Param('classId') classId: string,
    @Param('month') month: number,
    @Param('year') year: number,
  ) {
    return this.tuitionFeesService.getStatsByClass(classId, month, year);
  }

  @Get('statistics')
  getStatistics(
    @Query('classId') classId?: string,
    @Query('month') month?: number,
    @Query('year') year?: number,
  ) {
    if (!classId || !month || !year) {
      return {
        total: 0,
        pending: 0,
        paid: 0,
        overdue: 0,
        cancelled: 0,
        totalAmount: 0,
        paidAmount: 0,
      };
    }
    return this.tuitionFeesService.getStatsByClass(classId, month, year);
  }

  @Get('qr/:id')
  getQRCode(@Param('id') id: string) {
    return this.tuitionFeesService.getQRCode(id);
  }

  @Get('by-transfer-code/:code')
  findByTransferCode(@Param('code') code: string) {
    return this.tuitionFeesService.findByTransferCode(code);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    // Validate ObjectId format (24 hex characters)
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      throw new BadRequestException('Invalid ID format');
    }
    return this.tuitionFeesService.findOne(id);
  }

  @Put(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateTuitionFeeStatusDto,
  ) {
    return this.tuitionFeesService.updateStatus(id, updateDto);
  }
}

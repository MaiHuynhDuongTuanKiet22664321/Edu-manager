import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto, ReconcilePaymentDto } from './dto';
import { JwtAuthGuard } from '../../common/guards';
import { VietQRService } from '../../shared/vietqr';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly vietQRService: VietQRService,
  ) {}

  @Post()
  create(@Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentsService.create(createPaymentDto);
  }

  @Post('reconcile')
  reconcile(@Body() dto: ReconcilePaymentDto) {
    return this.paymentsService.reconcile(dto);
  }

  @Get()
  findAll(
    @Query('tuitionFeeId') tuitionFeeId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.paymentsService.findAll({ tuitionFeeId, page, limit });
  }

  @Get('stats')
  getStats(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.paymentsService.getStats({
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('statistics')
  getStatistics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.paymentsService.getStats({
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('all')
  getAllPayments() {
    return this.paymentsService.findAll({});
  }

  @Get('balance-history')
  async getBalanceHistory(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    
    const balanceHistory = await this.vietQRService.getBalanceHistory(start, end);
    return balanceHistory;
  }

  @Get('current-balance')
  async getCurrentBalance() {
    const balance = await this.vietQRService.getCurrentBalance();
    return { balance };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    // Validate ObjectId format (24 hex characters)
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      throw new BadRequestException('Invalid ID format');
    }
    return this.paymentsService.findOne(id);
  }
}

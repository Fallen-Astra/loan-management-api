import {
  Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards,
} from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { RoleName } from '../common/role.enum';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentsService } from './payments.service';

@Controller('repayment-schedules')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get(':id/payments')
  findAll(@Param('id', ParseIntPipe) id: number, @Req() req: { user: AuthUser }) {
    return this.paymentsService.findAll(id, req.user);
  }

  @Post(':id/payments')
  @Roles(RoleName.LoanOfficer)
  create(@Param('id', ParseIntPipe) id: number, @Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(id, dto);
  }
}
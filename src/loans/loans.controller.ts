import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { RoleName } from '../common/role.enum';
import { CreateLoanDto } from './dto/create-loan.dto';
import { ListLoansQueryDto } from './dto/list-loans-query.dto';
import { UpdateLoanStatusDto } from './dto/update-loan-status.dto';
import { LoansService } from './loans.service';

@Controller('loans')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get()
  findAll(@Query() query: ListLoansQueryDto, @Req() req: { user: AuthUser }) {
    return this.loansService.findAll(req.user, query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: { user: AuthUser }) {
    return this.loansService.findOne(id, req.user);
  }

  @Post()
  @Roles(RoleName.Borrower)
  create(@Body() dto: CreateLoanDto, @Req() req: { user: AuthUser }) {
    return this.loansService.create(dto, req.user);
  }

  @Patch(':id')
  @Roles(RoleName.LoanOfficer)
  decide(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLoanStatusDto,
    @Req() req: { user: AuthUser },
  ) {
    return this.loansService.decide(id, dto, req.user);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles(RoleName.Borrower)
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: { user: AuthUser }) {
    return this.loansService.remove(id, req.user);
  }

  @Get(':id/repayment-schedules')
  findSchedules(@Param('id', ParseIntPipe) id: number, @Req() req: { user: AuthUser }) {
    return this.loansService.findSchedules(id, req.user);
  }
}
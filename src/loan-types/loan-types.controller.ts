import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { RoleName } from '../common/role.enum';
import { CreateLoanTypeDto } from './dto/create-loan-type.dto';
import { LoanTypesService } from './loan-types.service';

@Controller('loan-types')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LoanTypesController {
  constructor(private readonly loanTypesService: LoanTypesService) {}

  @Get()
  findAll() {
    return this.loanTypesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.loanTypesService.findOne(id);
  }

  @Post()
  @Roles(RoleName.LoanOfficer)
  create(@Body() dto: CreateLoanTypeDto) {
    return this.loanTypesService.create(dto);
  }

  @Put(':id')
  @Roles(RoleName.LoanOfficer)
  replace(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateLoanTypeDto) {
    return this.loanTypesService.replace(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles(RoleName.LoanOfficer)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.loanTypesService.remove(id);
  }
}
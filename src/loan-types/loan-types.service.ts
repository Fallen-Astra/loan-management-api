import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Loan } from '../loans/loan.entity';
import { CreateLoanTypeDto } from './dto/create-loan-type.dto';
import { LoanType } from './loan-type.entity';

@Injectable()
export class LoanTypesService {
  constructor(
    @InjectRepository(LoanType) private readonly loanTypes: Repository<LoanType>,
    @InjectRepository(Loan) private readonly loans: Repository<Loan>,
  ) {}

  findAll() {
    return this.loanTypes.find({ order: { loanTypeId: 'ASC' } });
  }

  async findOne(id: number) {
    const loanType = await this.loanTypes.findOne({ where: { loanTypeId: id } });
    if (!loanType) throw new NotFoundException('Loan type not found.');
    return loanType;
  }

  async create(dto: CreateLoanTypeDto) {
    await this.assertNameFree(dto.typeName);
    return this.loanTypes.save(this.loanTypes.create(dto));
  }

  // PUT replaces every field
  async replace(id: number, dto: CreateLoanTypeDto) {
    const loanType = await this.findOne(id);
    await this.assertNameFree(dto.typeName, id);
    loanType.typeName = dto.typeName;
    loanType.interestRate = dto.interestRate;
    loanType.maxTermMonths = dto.maxTermMonths;
    return this.loanTypes.save(loanType);
  }

  async remove(id: number) {
    await this.findOne(id);
    const used = await this.loans.count({ where: { loanType: { loanTypeId: id } } });
    if (used > 0) {
      throw new ConflictException('Loan type is used by existing loans and cannot be deleted.');
    }
    await this.loanTypes.delete(id);
  }

  private async assertNameFree(name: string, ignoreId?: number) {
    const existing = await this.loanTypes.findOne({ where: { typeName: name } });
    if (existing && existing.loanTypeId !== ignoreId) {
      throw new ConflictException('A loan type with this name already exists.');
    }
  }
}
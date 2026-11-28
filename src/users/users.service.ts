import {
  ConflictException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AuthUser } from '../auth/auth.types';
import { RoleName } from '../common/role.enum';
import { Loan } from '../loans/loan.entity';
import { Notification } from '../notifications/notification.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Loan) private readonly loans: Repository<Loan>,
    @InjectRepository(Notification) private readonly notifications: Repository<Notification>,
  ) {}

  private toResponse(user: User) {
    return {
      userId: user.userId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role?.roleName,
      isEmailVerified: user.isEmailVerified,
      dateRegistered: user.dateRegistered,
    };
  }

  // Borrowers may only touch their own account; loan officers may touch any.
  private assertSelfOrOfficer(id: number, requester: AuthUser) {
    if (requester.role !== RoleName.LoanOfficer && requester.userId !== id) {
      throw new ForbiddenException('You can only access your own account.');
    }
  }

  private async findOrFail(id: number): Promise<User> {
    const user = await this.users.findOne({ where: { userId: id }, relations: { role: true } });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  async findAll() {
    const list = await this.users.find({ relations: { role: true }, order: { userId: 'ASC' } });
    return list.map((u) => this.toResponse(u));
  }

  async findOne(id: number, requester: AuthUser) {
    this.assertSelfOrOfficer(id, requester);
    return this.toResponse(await this.findOrFail(id));
  }

  async update(id: number, dto: UpdateUserDto, requester: AuthUser) {
    this.assertSelfOrOfficer(id, requester);
    const user = await this.findOrFail(id);
    if (dto.firstName !== undefined) user.firstName = dto.firstName;
    if (dto.lastName !== undefined) user.lastName = dto.lastName;
    if (dto.password) user.passwordHash = await bcrypt.hash(dto.password, 10);
    await this.users.save(user);
    return this.toResponse(user);
  }

  async remove(id: number) {
    await this.findOrFail(id);
    const loanCount = await this.loans.count({
      where: [{ borrower: { userId: id } }, { approvedBy: { userId: id } }],
    });
    if (loanCount > 0) {
      throw new ConflictException('User has loan records and cannot be deleted.');
    }
    await this.notifications
      .createQueryBuilder()
      .delete()
      .where('UserID = :id', { id })
      .execute();
    await this.users.delete(id);
  }

  async findNotifications(id: number, requester: AuthUser) {
    this.assertSelfOrOfficer(id, requester);
    await this.findOrFail(id);
    const list = await this.notifications.find({
      where: { user: { userId: id } },
      order: { notificationId: 'DESC' },
    });
    return list.map((n) => ({
      notificationId: n.notificationId,
      message: n.message,
      type: n.type,
      dateSent: n.dateSent,
    }));
  }
}
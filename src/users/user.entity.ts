import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../roles/role.entity';
import { Loan } from '../loans/loan.entity';
import { Notification } from '../notifications/notification.entity';

@Entity('User')
export class User {
  @PrimaryGeneratedColumn({ name: 'UserID' })
  userId: number;

  @ManyToOne(() => Role, (role) => role.users, { nullable: false })
  @JoinColumn({ name: 'RoleID' })
  role: Role;

  @Column({ name: 'FirstName', type: 'varchar', length: 50 })
  firstName: string;

  @Column({ name: 'LastName', type: 'varchar', length: 50 })
  lastName: string;

  @Column({ name: 'Email', type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ name: 'PasswordHash', type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({ name: 'IsEmailVerified', type: 'boolean', default: false })
  isEmailVerified: boolean;

  @CreateDateColumn({ name: 'DateRegistered' })
  dateRegistered: Date;

  @OneToMany(() => Loan, (loan) => loan.borrower)
  borrowedLoans: Loan[];

  @OneToMany(() => Loan, (loan) => loan.approvedBy)
  approvedLoans: Loan[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];
}
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity('role')
export class Role {
  @PrimaryGeneratedColumn({ name: 'RoleID' })
  roleId: number;

  @Column({ name: 'RoleName', type: 'varchar', length: 30, unique: true })
  roleName: string;

  @OneToMany(() => User, (user) => user.role)
  users: User[];
}
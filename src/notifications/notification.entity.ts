import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

@Entity('notification')
export class Notification {
  @PrimaryGeneratedColumn({ name: 'NotificationID' })
  notificationId: number;

  @ManyToOne(() => User, (user) => user.notifications, { nullable: false })
  @JoinColumn({ name: 'UserID' })
  user: User;

  @Column({ name: 'Message', type: 'varchar', length: 255 })
  message: string;

  @Column({ name: 'Type', type: 'varchar', length: 30 })
  type: string;

  @CreateDateColumn({ name: 'DateSent' })
  dateSent: Date;
}
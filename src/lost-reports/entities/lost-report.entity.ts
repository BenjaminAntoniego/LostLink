
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';

export enum LostReportStatus {
  OPEN = 'OPEN',
  MATCHED = 'MATCHED',
  CLOSED = 'CLOSED',
}

@Entity('lost_reports')
export class LostReport {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 150 })
  itemName!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ length: 100 })
  category!: string;

  @Column({ type: 'date' })
  dateLost!: string;

  @Column({ length: 255 })
  locationLost!: string;

  @Column({ type: 'text', nullable: true })
  imageUrl!: string | null;

  @Column({
    type: 'enum',
    enum: LostReportStatus,
    default: LostReportStatus.OPEN,
  })
  status!: LostReportStatus;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}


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
import { FoundItem } from '../../found-items/entities/found-item.entity';

export enum ClaimStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity('claims')
export class Claim {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'text' })
  claimDescription!: string;

  @Column({
    type: 'enum',
    enum: ClaimStatus,
    default: ClaimStatus.PENDING,
  })
  status!: ClaimStatus;

  // User who submitted the claim
  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  // Found item being claimed
  @ManyToOne(() => FoundItem, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'foundItemId' })
  foundItem!: FoundItem;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

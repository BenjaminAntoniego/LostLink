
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
import { Organization } from '../../organizations/entities/organization.entity';

export enum FoundItemStatus {
  AVAILABLE = 'AVAILABLE',
  CLAIMED = 'CLAIMED',
  RETURNED = 'RETURNED',
}

@Entity('found_items')
export class FoundItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 150 })
  itemName!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ length: 100 })
  category!: string;

  @Column({ type: 'date' })
  dateFound!: string;

  @Column({ length: 255 })
  locationFound!: string;

  @Column({ type: 'text', nullable: true })
  imageUrl!: string | null;

  @Column({
    type: 'enum',
    enum: FoundItemStatus,
    default: FoundItemStatus.AVAILABLE,
  })
  status!: FoundItemStatus;

  // User who surrendered the found item
  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'reportedByUserId' })
  reportedBy!: User;

  // Organization responsible for storing the item
  @ManyToOne(() => Organization, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'organizationId' })
  organization!: Organization;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

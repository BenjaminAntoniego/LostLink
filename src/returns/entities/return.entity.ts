
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Claim } from '../../claims/entities/claim.entity';
import { User } from '../../users/entities/user.entity';
import { FoundItem } from '../../found-items/entities/found-item.entity';

@Entity('returns')
export class Return {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Claim, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'claimId' })
  claim!: Claim;

  @ManyToOne(() => FoundItem, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'foundItemId' })
  foundItem!: FoundItem;

  // Organization account that processed the return
  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'returnedById' })
  returnedBy!: User;

  // User who received the item
  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'receivedById' })
  receivedBy!: User;

  @Column({ type: 'date' })
  returnDate!: string;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}

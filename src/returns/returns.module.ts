
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Return } from './entities/return.entity';
import { ReturnsController } from './returns.controller';
import { ReturnsService } from './returns.service';

import { Claim } from '../claims/entities/claim.entity';
import { User } from '../users/entities/user.entity';
import { FoundItem } from '../found-items/entities/found-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Return, Claim, User, FoundItem]),
  ],
  controllers: [ReturnsController],
  providers: [ReturnsService],
  exports: [ReturnsService],
})
export class ReturnsModule {}

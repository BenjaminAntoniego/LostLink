
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Claim } from './entities/claim.entity';
import { ClaimsController } from './claims.controller';
import { ClaimsService } from './claims.service';

import { User } from '../users/entities/user.entity';
import { FoundItem } from '../found-items/entities/found-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Claim, User, FoundItem]),
  ],
  controllers: [ClaimsController],
  providers: [ClaimsService],
  exports: [ClaimsService],
})
export class ClaimsModule {}

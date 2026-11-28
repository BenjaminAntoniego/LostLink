
import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Return } from './entities/return.entity';
import { CreateReturnDto } from './dto/create-return.dto';

import { Claim } from '../claims/entities/claim.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { FoundItem } from '../found-items/entities/found-item.entity';

@Injectable()
export class ReturnsService {
  constructor(
    @InjectRepository(Return)
    private readonly returnRepository: Repository<Return>,

    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(FoundItem)
    private readonly foundItemRepository: Repository<FoundItem>,
  ) {}

  // Create a return record
  async create(dto: CreateReturnDto, userId: number) {
    const organizationUser = await this.userRepository.findOne({
      where: { id: userId },
      relations: { organization: true },
    });

    if (
      !organizationUser ||
      organizationUser.role !== UserRole.ORGANIZATION ||
      !organizationUser.organization
    ) {
      throw new ForbiddenException(
        'Only an organization account can record item returns',
      );
    }

    const claim = await this.claimRepository.findOne({
      where: { id: dto.claimId },
      relations: {
        user: true,
        foundItem: {
          organization: true,
        },
      },
    });

    if (!claim) {
      throw new NotFoundException('Claim not found');
    }

    if (
      claim.foundItem.organization.id !==
      organizationUser.organization.id
    ) {
      throw new ForbiddenException(
        'You cannot process returns for another organization',
      );
    }

    if (claim.status !== 'APPROVED') {
      throw new BadRequestException(
        'Only approved claims can be returned',
      );
    }

    if (claim.foundItem.status !== 'CLAIMED') {
      throw new BadRequestException(
        'This found item is not currently marked as claimed',
      );
    }

    const existingReturn = await this.returnRepository.findOne({
      where: {
        claim: { id: claim.id },
      },
    });

    if (existingReturn) {
      throw new BadRequestException(
        'A return record already exists for this claim',
      );
    }

    const returnRecord = this.returnRepository.create({
      claim,
      foundItem: claim.foundItem,
      returnedBy: organizationUser,
      receivedBy: claim.user,
      returnDate: dto.returnDate,
      notes: dto.notes ?? null,
    });

    const savedReturn = await this.returnRepository.save(returnRecord);

    claim.foundItem.status =
      'RETURNED' as typeof claim.foundItem.status;

    await this.foundItemRepository.save(claim.foundItem);

    return savedReturn;
  }

  // View return records received by the logged-in user
  async findMyReturns(userId: number) {
    return this.returnRepository.find({
      where: {
        receivedBy: { id: userId },
      },
      relations: {
        claim: true,
        foundItem: true,
        returnedBy: true,
        receivedBy: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // View return records processed by the logged-in organization
  async findOrganizationReturns(userId: number) {
    const organizationUser = await this.userRepository.findOne({
      where: { id: userId },
      relations: { organization: true },
    });

    if (
      !organizationUser ||
      organizationUser.role !== UserRole.ORGANIZATION ||
      !organizationUser.organization
    ) {
      throw new ForbiddenException(
        'Only an organization account can view its return records',
      );
    }

    return this.returnRepository
      .createQueryBuilder('return')
      .leftJoinAndSelect('return.claim', 'claim')
      .leftJoinAndSelect('return.foundItem', 'foundItem')
      .leftJoinAndSelect('return.returnedBy', 'returnedBy')
      .leftJoinAndSelect('return.receivedBy', 'receivedBy')
      .leftJoin('foundItem.organization', 'organization')
      .where('organization.id = :organizationId', {
        organizationId: organizationUser.organization.id,
      })
      .orderBy('return.createdAt', 'DESC')
      .getMany();
  }
}

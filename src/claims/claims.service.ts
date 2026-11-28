
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Claim,
  ClaimStatus,
} from './entities/claim.entity';

import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimStatusDto } from './dto/update-claim-status.dto';

import { User, UserRole } from '../users/entities/user.entity';
import {
  FoundItem,
  FoundItemStatus,
} from '../found-items/entities/found-item.entity';

@Injectable()
export class ClaimsService {
  constructor(
    @InjectRepository(Claim)
    private readonly claimsRepository: Repository<Claim>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(FoundItem)
    private readonly foundItemsRepository: Repository<FoundItem>,
  ) {}

  // Submit a claim
  async create(
    createClaimDto: CreateClaimDto,
    userId: number,
  ): Promise<Claim> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== UserRole.USER) {
      throw new ForbiddenException(
        'Only regular users can submit claims',
      );
    }

    const foundItem = await this.foundItemsRepository.findOne({
      where: { id: createClaimDto.foundItemId },
    });

    if (!foundItem) {
      throw new NotFoundException('Found item not found');
    }

    if (foundItem.status !== FoundItemStatus.AVAILABLE) {
      throw new BadRequestException(
        'This found item is no longer available for claiming',
      );
    }

    const claim = this.claimsRepository.create({
      claimDescription: createClaimDto.claimDescription,
      status: ClaimStatus.PENDING,
      user,
      foundItem,
    });

    return this.claimsRepository.save(claim);
  }

  // View claims submitted by the logged-in user
  async findMyClaims(userId: number): Promise<Claim[]> {
    return this.claimsRepository.find({
      where: {
        user: { id: userId },
      },
      relations: {
        foundItem: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // View claims received by the logged-in organization
  async findOrganizationClaims(userId: number): Promise<Claim[]> {
    const organizationUser = await this.usersRepository.findOne({
      where: { id: userId },
      relations: {
        organization: true,
      },
    });

    if (!organizationUser) {
      throw new NotFoundException('User not found');
    }

    if (organizationUser.role !== UserRole.ORGANIZATION) {
      throw new ForbiddenException(
        'Only organization accounts can view incoming claims',
      );
    }

    if (!organizationUser.organization) {
      throw new ForbiddenException(
        'This account is not linked to an organization',
      );
    }

    return this.claimsRepository.find({
      where: {
        foundItem: {
          organization: {
            id: organizationUser.organization.id,
          },
        },
      },
      relations: {
        user: true,
        foundItem: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // View an individual claim
  async findOne(id: number, userId: number): Promise<Claim> {
    const organizationUser = await this.usersRepository.findOne({
      where: { id: userId },
      relations: {
        organization: true,
      },
    });

    if (!organizationUser) {
      throw new NotFoundException('User not found');
    }

    if (organizationUser.role !== UserRole.ORGANIZATION) {
      throw new ForbiddenException(
        'Only organization accounts can view claim details',
      );
    }

    if (!organizationUser.organization) {
      throw new ForbiddenException(
        'This account is not linked to an organization',
      );
    }

    const claim = await this.claimsRepository.findOne({
      where: { id },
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
        'You cannot view claims belonging to another organization',
      );
    }

    return claim;
  }

  // Approve or reject a claim
  async updateStatus(
    id: number,
    updateClaimStatusDto: UpdateClaimStatusDto,
    userId: number,
  ): Promise<Claim> {
    const organizationUser = await this.usersRepository.findOne({
      where: { id: userId },
      relations: {
        organization: true,
      },
    });

    if (!organizationUser) {
      throw new NotFoundException('User not found');
    }

    if (organizationUser.role !== UserRole.ORGANIZATION) {
      throw new ForbiddenException(
        'Only organization accounts can review claims',
      );
    }

    if (!organizationUser.organization) {
      throw new ForbiddenException(
        'This account is not linked to an organization',
      );
    }

    const claim = await this.claimsRepository.findOne({
      where: { id },
      relations: {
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
        'You cannot review claims belonging to another organization',
      );
    }

    if (claim.status !== ClaimStatus.PENDING) {
      throw new BadRequestException(
        'This claim has already been reviewed',
      );
    }

    if (
      updateClaimStatusDto.status !== ClaimStatus.APPROVED &&
      updateClaimStatusDto.status !== ClaimStatus.REJECTED
    ) {
      throw new BadRequestException(
        'Claim status must be APPROVED or REJECTED',
      );
    }

    if (updateClaimStatusDto.status === ClaimStatus.APPROVED) {
      if (claim.foundItem.status !== FoundItemStatus.AVAILABLE) {
        throw new BadRequestException(
          'This found item is no longer available',
        );
      }

      claim.foundItem.status = FoundItemStatus.CLAIMED;

      await this.foundItemsRepository.save(claim.foundItem);
    }

    claim.status = updateClaimStatusDto.status;

    return this.claimsRepository.save(claim);
  }
}

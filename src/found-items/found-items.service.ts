
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  FoundItem,
  FoundItemStatus,
} from './entities/found-item.entity';
import { CreateFoundItemDto } from './dto/create-found-item.dto';
import { UpdateFoundItemDto } from './dto/update-found-item.dto';
import { User, UserRole } from '../users/entities/user.entity';

@Injectable()
export class FoundItemsService {
  constructor(
    @InjectRepository(FoundItem)
    private readonly foundItemsRepository: Repository<FoundItem>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  // Register a surrendered found item
  async create(
    createFoundItemDto: CreateFoundItemDto,
    userId: number,
  ): Promise<FoundItem> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: { organization: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== UserRole.ORGANIZATION || !user.organization) {
      throw new ForbiddenException(
        'Only organization accounts can register found items',
      );
    }

    const foundItem = this.foundItemsRepository.create({
      ...createFoundItemDto,
      status: FoundItemStatus.AVAILABLE,
      reportedBy: user,
      organization: user.organization,
    });

    return this.foundItemsRepository.save(foundItem);
  }

  // Get available found items
  async findAll(): Promise<FoundItem[]> {
    return this.foundItemsRepository.find({
      where: {
        status: FoundItemStatus.AVAILABLE,
      },
      relations: {
        organization: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // Get a found item by ID
  async findOne(id: number): Promise<FoundItem> {
    const foundItem = await this.foundItemsRepository.findOne({
      where: { id },
      relations: {
        organization: true,
      },
    });

    if (!foundItem) {
      throw new NotFoundException('Found item not found');
    }

    return foundItem;
  }

  // Update a found item
  async update(
    id: number,
    userId: number,
    updateFoundItemDto: UpdateFoundItemDto,
  ): Promise<FoundItem> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: { organization: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== UserRole.ORGANIZATION || !user.organization) {
      throw new ForbiddenException(
        'Only organization accounts can update found items',
      );
    }

    const foundItem = await this.findOne(id);

    if (foundItem.organization.id !== user.organization.id) {
      throw new ForbiddenException(
        'You can only update found items managed by your organization',
      );
    }

    if (foundItem.status === FoundItemStatus.RETURNED) {
      throw new ConflictException(
        'Returned found items cannot be modified',
      );
    }

    Object.assign(foundItem, updateFoundItemDto);

    return this.foundItemsRepository.save(foundItem);
  }

  // Delete a found item
  async remove(id: number, userId: number): Promise<void> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: { organization: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== UserRole.ORGANIZATION || !user.organization) {
      throw new ForbiddenException(
        'Only organization accounts can delete found items',
      );
    }

    const foundItem = await this.findOne(id);

    if (foundItem.organization.id !== user.organization.id) {
      throw new ForbiddenException(
        'You can only delete found items managed by your organization',
      );
    }

    if (foundItem.status === FoundItemStatus.RETURNED) {
      throw new ConflictException(
        'Returned found items cannot be deleted',
      );
    }

    await this.foundItemsRepository.remove(foundItem);
  }
}

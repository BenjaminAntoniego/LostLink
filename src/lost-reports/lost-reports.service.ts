
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LostReport } from './entities/lost-report.entity';
import { CreateLostReportDto } from './dto/create-lost-report.dto';
import { UpdateLostReportDto } from './dto/update-lost-report.dto';
import { User, UserRole } from '../users/entities/user.entity';

@Injectable()
export class LostReportsService {
  constructor(
    @InjectRepository(LostReport)
    private readonly lostReportsRepository: Repository<LostReport>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Create a new lost report
  async create(
    createLostReportDto: CreateLostReportDto,
    userId: number,
  ): Promise<LostReport> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (
      !user ||
      ![UserRole.USER, UserRole.ORGANIZATION].includes(user.role)
    ) {
      throw new ForbiddenException(
        'Only regular users and organizations can submit lost reports',
      );
    }

    // Normalize item name and location
    const normalizedItemName = createLostReportDto.itemName
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();

    const normalizedLocation = createLostReportDto.locationLost
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();

    // Check for duplicate reports across all accounts
    const existingReports = await this.lostReportsRepository.find({
      select: {
        id: true,
        itemName: true,
        locationLost: true,
        dateLost: true,
      },
    });

    const isDuplicate = existingReports.some((report) => {
      const existingItemName = report.itemName
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();

      const existingLocation = report.locationLost
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();

      return (
        existingItemName === normalizedItemName &&
        existingLocation === normalizedLocation &&
        String(report.dateLost).slice(0, 10) ===
          String(createLostReportDto.dateLost).slice(0, 10)
      );
    });

    if (isDuplicate) {
      throw new ConflictException(
        'This lost item has already been reported',
      );
    }

    const lostReport = this.lostReportsRepository.create({
      ...createLostReportDto,
      user: { id: userId } as User,
    });

    return this.lostReportsRepository.save(lostReport);
  }

  // Get all lost reports belonging to the logged-in user
  async findAll(userId: number): Promise<LostReport[]> {
    return this.lostReportsRepository.find({
      where: {
        user: { id: userId },
      },
      relations: {
        user: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // Get one lost report by ID
  async findOne(id: number, userId: number): Promise<LostReport> {
    const lostReport = await this.lostReportsRepository.findOne({
      where: {
        id,
        user: { id: userId },
      },
    });

    if (!lostReport) {
      throw new NotFoundException('Lost report not found');
    }

    return lostReport;
  }

  // Update a lost report
  async update(
    id: number,
    userId: number,
    updateLostReportDto: UpdateLostReportDto,
  ): Promise<LostReport> {
    const lostReport = await this.findOne(id, userId);

    Object.assign(lostReport, updateLostReportDto);

    return this.lostReportsRepository.save(lostReport);
  }

  // Delete a lost report
  async remove(id: number, userId: number): Promise<{ message: string }> {
    const lostReport = await this.findOne(id, userId);

    await this.lostReportsRepository.remove(lostReport);

    return {
      message: 'Lost report deleted successfully',
    };
  }
}

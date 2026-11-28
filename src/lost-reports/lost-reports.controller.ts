
import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  UseGuards,
  Request,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { LostReportsService } from './lost-reports.service';
import { CreateLostReportDto } from './dto/create-lost-report.dto';
import { UpdateLostReportDto } from './dto/update-lost-report.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('lost-reports')
@UseGuards(JwtAuthGuard)
export class LostReportsController {
  constructor(
    private readonly lostReportsService: LostReportsService,
  ) {}

  // Create a new lost report
  @Post()
  create(
    @Body() createLostReportDto: CreateLostReportDto,
    @Request() req: { user: { userId: number } },
  ) {
    return this.lostReportsService.create(
      createLostReportDto,
      req.user.userId,
    );
  }

  // Get all lost reports
  @Get()
  findAll(
    @Request() req: { user: { userId: number } },
  ) {
    return this.lostReportsService.findAll(
      req.user.userId,
    );
  }

  // Get one lost report by ID
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { userId: number } },
  ) {
    return this.lostReportsService.findOne(
      id,
      req.user.userId,
    );
  }

  // Update a lost report
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLostReportDto: UpdateLostReportDto,
    @Request() req: { user: { userId: number } },
  ) {
    return this.lostReportsService.update(
      id,
      req.user.userId,
      updateLostReportDto,
    );
  }

  // Delete a lost report
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { userId: number } },
  ) {
    return this.lostReportsService.remove(
      id,
      req.user.userId,
    );
  }
}

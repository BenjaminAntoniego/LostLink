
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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import { FoundItemsService } from './found-items.service';
import { CreateFoundItemDto } from './dto/create-found-item.dto';
import { UpdateFoundItemDto } from './dto/update-found-item.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('found-items')
@UseGuards(JwtAuthGuard)
export class FoundItemsController {
  constructor(
    private readonly foundItemsService: FoundItemsService,
  ) {}

  // Register a surrendered found item
  @Post()
  create(
    @Body() createFoundItemDto: CreateFoundItemDto,
    @Request() req: { user: { userId: number } },
  ) {
    return this.foundItemsService.create(
      createFoundItemDto,
      req.user.userId,
    );
  }

  // Get all available found items
  @Get()
  findAll() {
    return this.foundItemsService.findAll();
  }

  // Get a found item by ID
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.foundItemsService.findOne(id);
  }

  // Update a found item
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFoundItemDto: UpdateFoundItemDto,
    @Request() req: { user: { userId: number } },
  ) {
    return this.foundItemsService.update(
      id,
      req.user.userId,
      updateFoundItemDto,
    );
  }

  // Delete a found item
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { userId: number } },
  ) {
    return this.foundItemsService.remove(
      id,
      req.user.userId,
    );
  }
}

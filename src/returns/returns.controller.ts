
import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';

import { ReturnsService } from './returns.service';
import { CreateReturnDto } from './dto/create-return.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('returns')
@UseGuards(JwtAuthGuard)
export class ReturnsController {
  constructor(
    private readonly returnsService: ReturnsService,
  ) {}

  // Create a return record
  @Post()
  create(
    @Body() dto: CreateReturnDto,
    @Request() req: any,
  ) {
    return this.returnsService.create(
      dto,
      req.user.userId,
    );
  }

  // View returns received by the logged-in user
  @Get('my-returns')
  findMyReturns(@Request() req: any) {
    return this.returnsService.findMyReturns(
      req.user.userId,
    );
  }

  // View returns processed by the logged-in organization
  @Get()
  findOrganizationReturns(@Request() req: any) {
    return this.returnsService.findOrganizationReturns(
      req.user.userId,
    );
  }
}

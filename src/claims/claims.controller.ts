
import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimStatusDto } from './dto/update-claim-status.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('claims')
@UseGuards(JwtAuthGuard)
export class ClaimsController {
  constructor(
    private readonly claimsService: ClaimsService,
  ) {}

  // Submit a claim
  @Post()
  create(
    @Body() createClaimDto: CreateClaimDto,
    @Request() req: { user: { userId: number } },
  ) {
    return this.claimsService.create(
      createClaimDto,
      req.user.userId,
    );
  }

  // View claims submitted by the logged-in user
  @Get('my-claims')
  findMyClaims(
    @Request() req: { user: { userId: number } },
  ) {
    return this.claimsService.findMyClaims(
      req.user.userId,
    );
  }

  // View claims received by the logged-in organization
  @Get()
  findOrganizationClaims(
    @Request() req: { user: { userId: number } },
  ) {
    return this.claimsService.findOrganizationClaims(
      req.user.userId,
    );
  }

  // View an individual claim
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: { userId: number } },
  ) {
    return this.claimsService.findOne(
      id,
      req.user.userId,
    );
  }

  // Approve or reject a claim
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateClaimStatusDto: UpdateClaimStatusDto,
    @Request() req: { user: { userId: number } },
  ) {
    return this.claimsService.updateStatus(
      id,
      updateClaimStatusDto,
      req.user.userId,
    );
  }
}

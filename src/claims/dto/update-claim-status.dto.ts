
import {
  IsEnum,
} from 'class-validator';

import { ClaimStatus } from '../entities/claim.entity';

export class UpdateClaimStatusDto {
  @IsEnum(ClaimStatus)
  status!: ClaimStatus;
}

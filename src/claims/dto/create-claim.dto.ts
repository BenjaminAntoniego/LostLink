
import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  MaxLength,
} from 'class-validator';

export class CreateClaimDto {
  @IsInt()
  @Min(1)
  foundItemId!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  claimDescription!: string;
}

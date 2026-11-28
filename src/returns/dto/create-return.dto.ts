
import {
  IsInt,
  IsDateString,
  IsOptional,
  IsString,
  IsNotEmpty,
  Min,
  MaxLength,
} from 'class-validator';

export class CreateReturnDto {
  @IsInt()
  @Min(1)
  claimId!: number;

  @IsDateString()
  returnDate!: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  notes?: string;
}


import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class CreateFoundItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  itemName!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  category!: string;

  @IsDateString()
  dateFound!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  locationFound!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;
}

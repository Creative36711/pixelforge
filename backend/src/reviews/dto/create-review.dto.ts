import { IsBoolean, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({ example: 'dungeon-escape' })
  @IsString()
  gameSlug!: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  isPositive!: boolean;

  @ApiProperty({ example: 'Great game! Loved the puzzle mechanics.' })
  @IsString()
  @MinLength(10)
  content!: string;
}
import {
  IsString,
  IsNumber,
  IsEnum,
  IsArray,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Genre } from '@prisma/client';

export class CreateGameDto {
  @ApiProperty()
  @IsString()
  title!: string;

  @ApiProperty()
  @IsString()
  slug!: string;

  @ApiProperty()
  @IsString()
  description!: string;

  @ApiProperty()
  @IsString()
  shortDesc!: string;

  @ApiProperty()
  @IsNumber()
  price!: number;

  @ApiProperty()
  @IsString()
  coverUrl!: string;

  @ApiProperty()
  @IsArray()
  screenshots!: string[];

  @ApiProperty({ enum: Genre })
  @IsEnum(Genre)
  genre!: Genre;

  @ApiProperty()
  @IsArray()
  tags!: string[];

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isFree?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Ранний доступ — видна всем, играть могут только Premium/Tester/Moderator/Developer' })
  @IsBoolean()
  @IsOptional()
  isEarlyAccess?: boolean;

  // ❌ gameUrl удалён — не используется

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  avgPlayTime?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  version?: string;

  @ApiPropertyOptional({
    description: 'YouTube Shorts URL или video id',
    example: 'https://www.youtube.com/shorts/xHN1Cw2OLtA',
  })
  @IsString()
  @IsOptional()
  youtubeVideoId?: string;
}
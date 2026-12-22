// backend/src/admin/dto/admin.dto.ts

import {
  IsString, IsNumber, IsEnum, IsOptional,
  IsBoolean, IsArray, IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole, Genre } from '@prisma/client';

export class UpdateUserRoleDto {
  @ApiProperty({ enum: UserRole })
  @IsEnum(UserRole)
  role!: UserRole;
}

export class BanUserDto {
  @ApiPropertyOptional({ example: 'Нарушение правил платформы' })
  @IsString()
  @IsOptional()
  reason?: string;
}

export class AdjustSparksDto {
  @ApiProperty({ example: 100 })
  @IsNumber()
  amount!: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  reason?: string;
}

export class AdjustRatingDto {
  @ApiProperty({ example: 50 })
  @IsNumber()
  amount!: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  reason?: string;
}

// ✅ Новый DTO для выдачи Premium
export class GrantPremiumDto {
  @ApiProperty({
    example: 1,
    description: 'Количество месяцев: 1, 3, 6 или 12',
    enum: [1, 3, 6, 12],
  })
  @IsNumber()
  @IsIn([1, 3, 6, 12])
  months!: number;
}

export class AdminUpdateGameDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  shortDesc?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  price?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  coverUrl?: string;

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  screenshots?: string[];

  @ApiPropertyOptional({ description: 'YouTube Shorts URL или Video ID' })
  @IsString()
  @IsOptional()
  youtubeVideoId?: string;

  @ApiPropertyOptional({ enum: Genre })
  @IsEnum(Genre)
  @IsOptional()
  genre?: Genre;

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isFree?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isEarlyAccess?: boolean;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  gameUrl?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  avgPlayTime?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  version?: string;
}

export class AdminCreatePatchDto {
  @ApiProperty()
  @IsString()
  version!: string;

  @ApiProperty()
  @IsString()
  title!: string;

  @ApiProperty()
  @IsString()
  content!: string;
}

export class AdminUpdatePatchDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  version?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  content?: string;
}

export class UploadScreenshotsDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  screenshots!: string[];
}
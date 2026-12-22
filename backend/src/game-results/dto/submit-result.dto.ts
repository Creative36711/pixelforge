import { IsString, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubmitResultDto {
  @ApiProperty({ example: 'dungeons-of-doom' })
  @IsString()
  gameSlug!: string;

  @ApiProperty({ example: 85 })
  @IsNumber()
  @Min(0)
  @Max(100)
  completionPercent!: number;

  @ApiProperty({ example: 150 })
  @IsNumber()
  ratingChange!: number;

  @ApiProperty({ example: 0 })
  @IsNumber()
  sparksChange!: number;

  @ApiProperty({ example: 1800 })
  @IsNumber()
  @Min(0)
  playTimeSeconds!: number;

  @ApiProperty({
    example: 'a3f9c2b1d4e5f6...',
    description: 'Одноразовый токен полученный при старте сессии (/api/game-sessions/start)',
  })
  @IsString()
  nonce!: string;

  @ApiProperty({
    example: 'b7d4e1a2c3f8...',
    description: 'HMAC-SHA256 подпись тела запроса, сформированная с помощью hmacSecret',
  })
  @IsString()
  signature!: string;
}
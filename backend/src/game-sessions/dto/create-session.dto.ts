import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSessionDto {
  @ApiProperty({ example: 'dungeons-of-doom' })
  @IsString()
  gameSlug!: string;
}
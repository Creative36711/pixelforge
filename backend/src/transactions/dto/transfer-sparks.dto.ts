import { IsString, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TransferSparksDto {
  @ApiProperty({ example: 'CoolPlayer' })
  @IsString()
  toUsername!: string;

  @ApiProperty({ example: 100 })
  @IsNumber()
  @Min(1)
  @Max(10000)
  amount!: number;
}
// backend/src/yoomoney/dto/create-payment.dto.ts

import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty({ example: 'pack1', description: 'ID пакета Sparks' })
  @IsString()
  packId!: string;
}
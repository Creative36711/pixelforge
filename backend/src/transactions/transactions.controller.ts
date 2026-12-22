// backend/src/transactions/transactions.controller.ts

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { TransferSparksDto } from './dto/transfer-sparks.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Transactions')
@Controller('transactions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TransactionsController {
  constructor(private transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user transactions' })
  getTransactions(
    @CurrentUser('id') userId: string,
    @Query('page') page?: number,
  ) {
    return this.transactionsService.getUserTransactions(userId, page || 1);
  }

  @Post('transfer')
  @ApiOperation({ summary: 'Transfer Sparks to another player (requires rank 5+)' })
  transferSparks(
    @CurrentUser('id') userId: string,
    @Body() dto: TransferSparksDto,
  ) {
    return this.transactionsService.transferSparks(userId, dto);
  }

  @Post('purchase/:gameSlug')
  @ApiOperation({ summary: 'Purchase game with Sparks' })
  purchaseGame(
    @CurrentUser('id') userId: string,
    @Param('gameSlug') gameSlug: string,
  ) {
    return this.transactionsService.purchaseGame(userId, gameSlug);
  }

  @Get('library')
  @ApiOperation({ summary: 'Get user game library' })
  getLibrary(@CurrentUser('id') userId: string) {
    return this.transactionsService.getUserLibrary(userId);
  }
}
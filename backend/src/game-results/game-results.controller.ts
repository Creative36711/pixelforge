// backend/src/game-results/game-results.controller.ts

import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { GameResultsService } from './game-results.service';
import { SubmitResultDto } from './dto/submit-result.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Game Results')
@Controller('game-results')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GameResultsController {
  constructor(private gameResultsService: GameResultsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit game result (win or loss)' })
  submitResult(
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitResultDto,
  ) {
    return this.gameResultsService.submitResult(userId, dto);
  }

  // ← НОВЫЙ эндпоинт: игра запрашивает баланс игрока
  @Get('player-balance')
  @ApiOperation({ summary: 'Get current player balance (for game use)' })
  getPlayerBalance(@CurrentUser('id') userId: string) {
    return this.gameResultsService.getPlayerBalance(userId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get user game history' })
  getHistory(@CurrentUser('id') userId: string) {
    return this.gameResultsService.getUserHistory(userId);
  }
}
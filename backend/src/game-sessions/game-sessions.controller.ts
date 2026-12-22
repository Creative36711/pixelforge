import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { GameSessionsService } from './game-sessions.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Game Sessions')
@Controller('game-sessions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GameSessionsController {
  constructor(private gameSessionsService: GameSessionsService) {}

  @Post('start')
  @ApiOperation({
    summary: 'Начать игровую сессию — получить nonce + hmacSecret',
    description:
      'Вызывается автоматически когда игра загружается. ' +
      'Возвращает одноразовый nonce и hmacSecret для подписи результата. ' +
      'Каждая новая загрузка страницы = новая сессия.',
  })
  startSession(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateSessionDto,
  ) {
    return this.gameSessionsService.createSession(userId, dto.gameSlug);
  }
}
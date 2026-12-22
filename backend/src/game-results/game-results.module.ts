import { Module } from '@nestjs/common';
import { GameResultsService } from './game-results.service';
import { GameResultsController } from './game-results.controller';
import { UsersModule } from '../users/users.module';
import { GameSessionsModule } from '../game-sessions/game-sessions.module';

@Module({
  imports: [
    UsersModule,
    GameSessionsModule,
  ],
  controllers: [GameResultsController],
  providers: [GameResultsService],
})
export class GameResultsModule {}
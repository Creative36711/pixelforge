import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { UsersModule } from '../users/users.module';
import { GamesModule } from '../games/games.module';

@Module({
  imports: [UsersModule, GamesModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
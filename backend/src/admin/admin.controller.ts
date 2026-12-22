// backend/src/admin/admin.controller.ts

import {
  Controller, Get, Post, Put, Delete,
  Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard, PanelGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import {
  UpdateUserRoleDto, AdjustSparksDto, AdjustRatingDto,
  AdminUpdateGameDto, AdminCreatePatchDto, AdminUpdatePatchDto,
  BanUserDto, GrantPremiumDto,
} from './dto/admin.dto';
import { CreateGameDto } from '../games/dto/create-game.dto';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, PanelGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private adminService: AdminService) {}

  // ─── СТАТИСТИКА ────────────────────────────────────────
  @Get('stats')
  @ApiOperation({ summary: 'Статистика платформы' })
  getStats() {
    return this.adminService.getPlatformStats();
  }

  // ─── ПОЛЬЗОВАТЕЛИ ─────────────────────────────────────
  @Get('users')
  @ApiOperation({ summary: 'Список пользователей' })
  getUsers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.adminService.getUsers(page || 1, limit || 20, search);
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Пользователь по ID' })
  getUserById(@Param('id') id: string) {
    return this.adminService.getUserById(id);
  }

  @Put('users/:id/role')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Изменить роль пользователя (Developer only)' })
  updateUserRole(@Param('id') id: string, @Body() dto: UpdateUserRoleDto) {
    return this.adminService.updateUserRole(id, dto);
  }

  // ✅ Новый endpoint — выдать Premium на срок
  @Post('users/:id/premium')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Выдать Premium на срок (Developer only)' })
  grantPremium(
    @Param('id') id: string,
    @Body() dto: GrantPremiumDto,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.grantPremium(id, dto, adminId);
  }

  @Post('users/:id/ban')
  @ApiOperation({ summary: 'Заблокировать пользователя' })
  banUser(
    @Param('id') id: string,
    @Body() dto: BanUserDto,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.banUser(id, dto, adminId);
  }

  @Post('users/:id/unban')
  @ApiOperation({ summary: 'Разблокировать пользователя' })
  unbanUser(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.unbanUser(id, adminId);
  }

  @Post('users/:id/sparks')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Начислить/списать Sparks (Developer only)' })
  adjustSparks(
    @Param('id') id: string,
    @Body() dto: AdjustSparksDto,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.adjustSparks(id, dto, adminId);
  }

  @Post('users/:id/rating')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Начислить/списать рейтинг (Developer only)' })
  adjustRating(
    @Param('id') id: string,
    @Body() dto: AdjustRatingDto,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.adjustRating(id, dto, adminId);
  }

  // ─── ИГРЫ ─────────────────────────────────────────────
  @Get('games')
  @ApiOperation({ summary: 'Все игры (panel)' })
  getGames(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.adminService.getGamesAdmin(page || 1, limit || 20, search);
  }

  @Post('games')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Создать игру (Developer only)' })
  createGame(@Body() dto: CreateGameDto) {
    return this.adminService.createGame(dto);
  }

  @Put('games/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Редактировать игру (Developer only)' })
  updateGame(@Param('id') id: string, @Body() dto: AdminUpdateGameDto) {
    return this.adminService.updateGame(id, dto);
  }

  @Delete('games/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Деактивировать игру (Developer only)' })
  deleteGame(@Param('id') id: string) {
    return this.adminService.deleteGame(id);
  }

  @Delete('games/:id/hard')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Полностью удалить игру из БД (Developer only)' })
  hardDeleteGame(@Param('id') id: string) {
    return this.adminService.hardDeleteGame(id);
  }

  // ─── ПАТЧИ ────────────────────────────────────────────
  @Post('games/:gameId/patches')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Добавить патч (Developer only)' })
  createPatch(@Param('gameId') gameId: string, @Body() dto: AdminCreatePatchDto) {
    return this.adminService.createPatch(gameId, dto);
  }

  @Put('patches/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Редактировать патч (Developer only)' })
  updatePatch(@Param('id') id: string, @Body() dto: AdminUpdatePatchDto) {
    return this.adminService.updatePatch(id, dto);
  }

  @Delete('patches/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Удалить патч (Developer only)' })
  deletePatch(@Param('id') id: string) {
    return this.adminService.deletePatch(id);
  }

  @Get('games/:gameId/patches')
  @ApiOperation({ summary: 'Получить патчи игры' })
  getPatches(@Param('gameId') gameId: string) {
    return this.adminService.getPatches(gameId);
  }

  // ─── ОТЗЫВЫ ───────────────────────────────────────────
  @Get('reviews')
  @ApiOperation({ summary: 'Последние отзывы для модерации' })
  getReviews(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.adminService.getReviews(page || 1, limit || 30);
  }

  @Delete('reviews/:id')
  @ApiOperation({ summary: 'Удалить отзыв' })
  deleteReview(@Param('id') id: string) {
    return this.adminService.deleteReview(id);
  }

  // ─── ТРАНЗАКЦИИ ───────────────────────────────────────
  @Get('transactions')
  @ApiOperation({ summary: 'Все транзакции платформы' })
  getAllTransactions(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('userId') userId?: string,
    @Query('type') type?: string,
  ) {
    return this.adminService.getAllTransactions(page || 1, limit || 50, userId, type);
  }

  // ─── ИСТОРИЯ ПРОХОЖДЕНИЙ ──────────────────────────────
  @Get('game-results')
  @ApiOperation({ summary: 'История прохождений' })
  getAllGameResults(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('userId') userId?: string,
    @Query('gameId') gameId?: string,
  ) {
    return this.adminService.getAllGameResults(page || 1, limit || 50, userId, gameId);
  }
}
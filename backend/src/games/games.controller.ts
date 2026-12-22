import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GamesService } from './games.service';
import { QueryGamesDto } from './dto/query-games.dto';
import { CreateGameDto } from './dto/create-game.dto';

@ApiTags('Games')
@Controller('games')
export class GamesController {
  constructor(private gamesService: GamesService) {}

  @Get()
  @ApiOperation({ summary: 'Get games with filters' })
  findAll(@Query() query: QueryGamesDto) {
    return this.gamesService.findAll(query);
  }

  @Get('tags')
  @ApiOperation({ summary: 'Get all tags' })
  getTags() {
    return this.gamesService.getAllTags();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get game by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.gamesService.findBySlug(slug);
  }

  @Post()
  @ApiOperation({ summary: 'Create game (admin)' })
  create(@Body() dto: CreateGameDto) {
    return this.gamesService.create(dto);
  }
}
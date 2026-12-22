import {
  Controller, Get, Delete, UseGuards, Res, Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { DiscordService } from './discord.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Discord')
@Controller('discord')
export class DiscordController {
  constructor(private discordService: DiscordService) {}

  @Get('oauth-url')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get Discord OAuth2 URL' })
  getOAuthUrl(@CurrentUser('id') userId: string) {
    const url = this.discordService.getOAuthUrl(userId);
    return { url };
  }

  @Get('callback')
  @ApiOperation({ summary: 'Discord OAuth2 callback' })
  async callback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Query('error') error: string,         // ✅ Discord может вернуть error
    @Query('error_description') errorDesc: string,
    @Res() res: Response,
  ) {
    // ✅ Пользователь нажал "Отмена" в Discord
    if (error) {
      console.error('Discord OAuth error:', error, errorDesc);
      return res.redirect(
        `${process.env.FRONTEND_URL}/profile?discord=error&message=${encodeURIComponent(errorDesc || error)}`,
      );
    }

    if (!code || !state) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/profile?discord=error&message=${encodeURIComponent('Отсутствует код или state')}`,
      );
    }

    try {
      const { username } = await this.discordService.handleCallback(code, state);
      return res.redirect(
        `${process.env.FRONTEND_URL}/profile?discord=connected&username=${encodeURIComponent(username)}`,
      );
    } catch (error: any) {
      console.error('Discord callback error:', error.message);
      return res.redirect(
        `${process.env.FRONTEND_URL}/profile?discord=error&message=${encodeURIComponent(error.message)}`,
      );
    }
  }

  @Delete('disconnect')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Disconnect Discord account' })
  async disconnect(@CurrentUser('id') userId: string) {
    await this.discordService.disconnectDiscord(userId);
    return { success: true, message: 'Discord аккаунт отвязан' };
  }
}
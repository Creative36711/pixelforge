import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

// ─── Маппинг ранг → Discord Role ID ────────────────────────────────────
export const RANK_ROLE_IDS: Record<string, string> = {
  'Новичок':      '1519339690044559481',
  'Игрок':        '1519341556463571034',
  'Казуал':       '1519342423468408842',
  'Азартный':     '1519342567223722064',
  'Скилловый':    '1519342668159783064',
  'Знаток':       '1519342825270022365',
  'Геймер':       '1519342906782253196',
  'Профи':        '1519343001263013988',
  'Мастер':       '1519343092812087406',
  'Ветеран':      '1519343140975149139',
  'Лидер':        '1519343248865366228',
  'Гроссмейстер': '1519343306083926188',
  'Эксперт':      '1519343380373569536',
  'Спец':         '1519343438649229332',
  'Элита':        '1519343533226721380',
  'Чемпион':      '1519343709987279079',
  'Триумфатор':   '1519343778484191353',
  'Титан':        '1519343843990962388',
  'Кумир':        '1519343898282037288',
  'Легенда':      '1519343952606531664',
};

// Все ID ранговых ролей (только они будут меняться, спецроли не трогаем)
const ALL_RANK_ROLE_IDS = new Set(Object.values(RANK_ROLE_IDS));

// ID общего чата для уведомлений о смене ранга
const RANK_UP_CHANNEL_ID = process.env.DISCORD_RANK_UP_CHANNEL_ID || '1448986215704690720';

// Эмодзи для рангов
const RANK_EMOJI: Record<string, string> = {
  'Новичок': '⚪', 'Игрок': '🔘', 'Казуал': '🟢',
  'Азартный': '🟩', 'Скилловый': '🔵', 'Знаток': '🔷',
  'Геймер': '💙', 'Профи': '🟣', 'Мастер': '💜',
  'Ветеран': '🟡', 'Лидер': '💛', 'Гроссмейстер': '🟠',
  'Эксперт': '🔶', 'Спец': '🔴', 'Элита': '❤️',
  'Чемпион': '🏆', 'Триумфатор': '👑', 'Титан': '⚡',
  'Кумир': '💎', 'Легенда': '🌟',
};

@Injectable()
export class DiscordService {
  private readonly botToken = process.env.DISCORD_BOT_TOKEN!;
  private readonly guildId = process.env.DISCORD_GUILD_ID!;
  private readonly clientId = process.env.DISCORD_CLIENT_ID!;
  private readonly clientSecret = process.env.DISCORD_CLIENT_SECRET!;
  private readonly redirectUri = process.env.DISCORD_REDIRECT_URI!;

  // 🔀 PROXY: URL воркера и секретный ключ
  private readonly proxyUrl = (process.env.DISCORD_PROXY_URL || 'https://discord.com').replace(/\/$/, '');
  private readonly proxySecret = process.env.DISCORD_PROXY_SECRET || '';

  // 🔀 PROXY: botApi теперь ходит через Cloudflare Worker
  private readonly botApi = axios.create({
    baseURL: `${process.env.DISCORD_PROXY_URL || 'https://discord.com'}/api/v10`,
    headers: {
      Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
      'X-Proxy-Key': process.env.DISCORD_PROXY_SECRET || '',
    },
  });

  constructor(private prisma: PrismaService) {}

  // ─── OAuth2 ────────────────────────────────────────────────────────────

  getOAuthUrl(userId: string): string {
    // ⚠️ Этот URL открывается в браузере ПОЛЬЗОВАТЕЛЯ —
    // здесь остаётся discord.com, пользователь сам открывает Discord
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'identify',
      state: userId,
    });
    return `https://discord.com/oauth2/authorize?${params}`;
  }

  async handleCallback(
    code: string,
    state: string,
  ): Promise<{ success: boolean; username: string }> {

    // ✅ Логируем параметры запроса
    console.log('Discord callback params:', {
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      code: code?.substring(0, 10) + '...',
      state,
    });

    // 1. Обмениваем code на access_token
    // 🔀 PROXY: запрос идёт через Cloudflare Worker
    let tokenData: any;
    try {
      const tokenRes = await axios.post(
        `${this.proxyUrl}/api/oauth2/token`,
        new URLSearchParams({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          grant_type: 'authorization_code',
          code,
          redirect_uri: this.redirectUri,
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'X-Proxy-Key': this.proxySecret,
          },
        },
      );
      tokenData = tokenRes.data;
      console.log('Discord token OK, scope:', tokenData.scope);
    } catch (err: any) {
      const discordError = err.response?.data;
      console.error('Discord token exchange FAILED:', JSON.stringify(discordError));
      throw new BadRequestException(
        `Ошибка получения токена Discord: ${discordError?.error_description || discordError?.error || err.message}`,
      );
    }

    // 2. Получаем данные пользователя Discord
    // 🔀 PROXY: запрос идёт через Cloudflare Worker
    let discordUser: any;
    try {
      const userRes = await axios.get(`${this.proxyUrl}/api/users/@me`, {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          'X-Proxy-Key': this.proxySecret,
        },
      });
      discordUser = userRes.data;
      console.log('Discord user:', discordUser.username, discordUser.id);
    } catch (err: any) {
      console.error('Discord user fetch FAILED:', err.response?.data || err.message);
      throw new BadRequestException('Ошибка получения данных Discord пользователя');
    }

    // 3. Ищем пользователя в нашей БД (state = userId сайта)
    const user = await this.prisma.user.findUnique({ where: { id: state } });
    if (!user) throw new BadRequestException('Пользователь сайта не найден');

    // 4. Проверяем не занят ли discordId другим пользователем
    const existing = await this.prisma.user.findFirst({
      where: { discordId: discordUser.id, NOT: { id: state } },
    });
    if (existing) {
      throw new BadRequestException(
        'Этот Discord аккаунт уже привязан к другому пользователю',
      );
    }

    // 5. ✅ Формируем URL аватарки Discord
    const discordAvatarUrl = discordUser.avatar
      ? `${this.proxyUrl}/cdn/avatars/${discordUser.id}/${discordUser.avatar}.png?size=256`
      : null;

    // 6. Сохраняем данные + автоматически ставим аватарку сайта = аватарке Discord
    await this.prisma.user.update({
      where: { id: state },
      data: {
        discordId: discordUser.id,
        discordUsername: discordUser.username,
        discordAvatar: discordAvatarUrl,
        // ✅ Если у Discord есть аватарка — ставим её и на сайт
        ...(discordAvatarUrl && { avatarUrl: discordAvatarUrl }),
      },
    });

    console.log('Discord linked successfully:', discordUser.username, '→ user', user.username);
    return { success: true, username: discordUser.username };
  }

  async disconnectDiscord(userId: string): Promise<void> {
    // ✅ Читаем текущие данные, чтобы понять — была ли аватарка от Discord
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { discordAvatar: true, avatarUrl: true },
    });

    const isAvatarFromDiscord =
      user?.avatarUrl !== null &&
      user?.avatarUrl === user?.discordAvatar;

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        discordId: null,
        discordUsername: null,
        discordAvatar: null,
        // ✅ Очищаем avatarUrl только если он был взят из Discord
        ...(isAvatarFromDiscord && { avatarUrl: null }),
      },
    });
  }

  // ─── Проверка членства в сервере ──────────────────────────────────────
  // 🔀 PROXY: использует this.botApi — уже ходит через Worker

  async isUserInGuild(discordId: string): Promise<boolean> {
    try {
      await this.botApi.get(`/guilds/${this.guildId}/members/${discordId}`);
      return true;
    } catch (err: any) {
      if (err.response?.status === 404) return false;
      console.error('isUserInGuild error:', err.response?.data || err.message);
      return false;
    }
  }

  // ─── Управление ролями ─────────────────────────────────────────────────
  // 🔀 PROXY: использует this.botApi — уже ходит через Worker

  async syncRankRole(discordId: string, rank: string): Promise<void> {
    const newRoleId = RANK_ROLE_IDS[rank];
    if (!newRoleId) return;

    // Получаем текущие роли участника
    let currentRoles: string[] = [];
    try {
      const memberRes = await this.botApi.get(
        `/guilds/${this.guildId}/members/${discordId}`,
      );
      currentRoles = memberRes.data.roles || [];
    } catch (err: any) {
      if (err.response?.status === 404) return; // не в сервере
      console.error('syncRankRole get member error:', err.response?.data || err.message);
      return;
    }

    // Убираем старые ранговые роли
    const rankRolesToRemove = currentRoles.filter(
      (roleId) => ALL_RANK_ROLE_IDS.has(roleId) && roleId !== newRoleId,
    );

    for (const roleId of rankRolesToRemove) {
      try {
        await this.botApi.delete(
          `/guilds/${this.guildId}/members/${discordId}/roles/${roleId}`,
        );
        await new Promise((r) => setTimeout(r, 150));
      } catch (err: any) {
        console.error('Remove role error:', err.response?.data || err.message);
      }
    }

    // Добавляем новую ранговую роль
    if (!currentRoles.includes(newRoleId)) {
      try {
        await this.botApi.put(
          `/guilds/${this.guildId}/members/${discordId}/roles/${newRoleId}`,
        );
      } catch (err: any) {
        console.error('Add role error:', err.response?.data || err.message);
      }
    }
  }

  // ─── Уведомление о смене ранга в общий чат ────────────────────────────
  // 🔀 PROXY: использует this.botApi — уже ходит через Worker

  async sendRankUpMessage(
    discordId: string,
    username: string,
    oldRank: string,
    newRank: string,
  ): Promise<void> {
    const emoji = RANK_EMOJI[newRank] || '⭐';
    const oldEmoji = RANK_EMOJI[oldRank] || '⚪';

    const embed = {
      title: `${emoji} Повышение ранга!`,
      description: `Игрок **${username}** получил новый ранг на Pixelforge!`,
      color: 0x6c47ff,
      fields: [
        {
          name: 'Предыдущий ранг',
          value: `${oldEmoji} ${oldRank}`,
          inline: true,
        },
        {
          name: 'Новый ранг',
          value: `${emoji} **${newRank}**`,
          inline: true,
        },
      ],
      footer: {
        text: 'Pixelforge Gaming Platform',
      },
      timestamp: new Date().toISOString(),
    };

    try {
      await this.botApi.post(`/channels/${RANK_UP_CHANNEL_ID}/messages`, {
        content: `<@${discordId}>`,
        embeds: [embed],
      });
      console.log(`Rank up message sent: ${username} → ${newRank}`);
    } catch (err: any) {
      console.error('sendRankUpMessage error:', err.response?.data || err.message);
    }
  }
}
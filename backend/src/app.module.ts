import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';
import { join } from 'path';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { GamesModule } from './games/games.module';
import { ReviewsModule } from './reviews/reviews.module';
import { GameResultsModule } from './game-results/game-results.module';
import { GameSessionsModule } from './game-sessions/game-sessions.module';
import { TransactionsModule } from './transactions/transactions.module';
import { AdminModule } from './admin/admin.module';
import { DiscordModule } from './discord/discord.module';
import { YoomoneyModule } from './yoomoney/yoomoney.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),

    MailerModule.forRoot({
      transport: {
        host: process.env.MAIL_HOST || 'smtp.mail.ru',
        port: Number(process.env.MAIL_PORT) || 465,
        secure: Number(process.env.MAIL_PORT) === 465,
        auth: {
          user: process.env.MAIL_USER,
          pass: process.env.MAIL_PASS,
        },
      },
      defaults: {
        from: process.env.MAIL_FROM || '"Pixelforge" <noreply@pixelforge.com>',
      },
      template: {
        dir: join(
          process.cwd(),
          process.env.NODE_ENV === 'production' ? 'dist/templates' : 'src/templates',
        ),
        adapter: new HandlebarsAdapter(),
        options: { strict: true },
      },
    }),

    PrismaModule,
    AuthModule,
    UsersModule,
    GamesModule,
    ReviewsModule,
    GameResultsModule,
    GameSessionsModule,
    TransactionsModule,
    AdminModule,
    DiscordModule,
    YoomoneyModule,
  ],
})
export class AppModule {}
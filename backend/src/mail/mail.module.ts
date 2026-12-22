import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MailService } from './mail.service';

@Module({
  imports: [
    // ✅ Добавляем JwtModule — теперь MailService может использовать JwtService
    JwtModule.register({
      secret: process.env.JWT_EMAIL_SECRET || 'email-secret',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
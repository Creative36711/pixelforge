import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { YoomoneyService } from './yoomoney.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('YooMoney')
@Controller('yoomoney')
export class YoomoneyController {
  private readonly logger = new Logger(YoomoneyController.name);

  constructor(private yoomoneyService: YoomoneyService) {}

  // ─── Создать платёж (вызывает фронтенд) ──────────────────────────────────
  @Post('create-payment')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Создать платёж ЮMoney' })
  async createPayment(
    @CurrentUser('id') userId: string,
    @Body() dto: CreatePaymentDto,
  ) {
    return this.yoomoneyService.createPayment(userId, dto);
  }

  // ─── Callback от ЮMoney ──────────────────────────────────────────────────
  @Post('callback')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Webhook от ЮMoney' })
  async callback(
    @Body() body: Record<string, string>,
    @Res() res: Response,
  ) {
    this.logger.log(`📨 YooMoney callback получен, body keys: ${Object.keys(body).join(', ')}`);

    try {
      await this.yoomoneyService.handleCallback(body);
      this.logger.log('✅ Callback обработан успешно');
    } catch (e: any) {
      // Логируем ошибку, но ВСЕГДА возвращаем 200,
      // иначе ЮMoney будет повторять запросы
      this.logger.error(`❌ Ошибка обработки callback: ${e.message}`, e.stack);
    }

    return res.status(200).send('OK');
  }
}
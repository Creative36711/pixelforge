// backend/src/yoomoney/yoomoney.service.ts

import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UserRole } from '@prisma/client';

export const SPARK_PACKS: Record<
  string,
  { sparks: number; price: number; label: string }
> = {
  pack1: { sparks: 100,   price: 99,    label: 'Стартовый' },
  pack2: { sparks: 500,   price: 449,  label: 'Базовый' },
  pack3: { sparks: 1000,  price: 849,  label: 'Стандартный' },
  pack4: { sparks: 2500,  price: 1999, label: 'Продвинутый' },
  pack5: { sparks: 5000,  price: 3699, label: 'Выгодный' },
  pack6: { sparks: 10000, price: 6999, label: 'Максимальный' },
};

export const PREMIUM_PLANS: Record<
  string,
  { months: number; price: number; label: string }
> = {
  premium_1:  { months: 1,  price: 499,    label: '1 месяц' },
  premium_3:  { months: 3,  price: 1287, label: '3 месяца' },
  premium_6:  { months: 6,  price: 2094, label: '6 месяцев' },
  premium_12: { months: 12, price: 3348, label: '12 месяцев' },
};

@Injectable()
export class YoomoneyService {
  private readonly logger = new Logger(YoomoneyService.name);

  constructor(private prisma: PrismaService) {}

  async createPayment(userId: string, dto: CreatePaymentDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Пользователь не найден');

    const isPremium = dto.packId.startsWith('premium_');
    const label = crypto.randomUUID();
    const baseSuccessUrl = process.env.YOOMONEY_SUCCESS_URL || 'https://pixforge.ru/payment/success';

    if (isPremium) {
      const plan = PREMIUM_PLANS[dto.packId];
      if (!plan) throw new BadRequestException(`Неизвестный план: ${dto.packId}`);

      await this.prisma.yoomoneyPayment.create({
        data: {
          userId,
          label,
          packId: dto.packId,
          price: plan.price,
          sparks: 0,
          type: 'PREMIUM',
          premiumMonths: plan.months,
        },
      });

      const quickPayParams = {
        receiver:        process.env.YOOMONEY_WALLET!,
        'quickpay-form': 'button',
        targets:         `Pixelforge Premium — ${plan.label}`,
        sum:             plan.price.toFixed(2),
        label,
        // ✅ Передаём тип платежа в successURL
        successURL:      `${baseSuccessUrl}?type=premium&months=${plan.months}`,
      };

      this.logger.log(
        `✅ Premium платёж создан: label=${label}, userId=${userId}, plan=${dto.packId}, price=${plan.price}₽`,
      );

      return { label, quickPayParams };
    } else {
      const pack = SPARK_PACKS[dto.packId];
      if (!pack) throw new BadRequestException(`Неизвестный пакет: ${dto.packId}`);

      await this.prisma.yoomoneyPayment.create({
        data: {
          userId,
          label,
          packId: dto.packId,
          price: pack.price,
          sparks: pack.sparks,
          type: 'SPARKS',
        },
      });

      const quickPayParams = {
        receiver:        process.env.YOOMONEY_WALLET!,
        'quickpay-form': 'button',
        targets:         `Пополнение Sparks — ${pack.label} (${pack.sparks} Sparks)`,
        sum:             pack.price.toFixed(2),
        label,
        // ✅ Передаём тип платежа в successURL
        successURL:      `${baseSuccessUrl}?type=sparks&amount=${pack.sparks}`,
      };

      this.logger.log(
        `✅ Sparks платёж создан: label=${label}, userId=${userId}, pack=${dto.packId}, price=${pack.price}₽`,
      );

      return { label, quickPayParams };
    }
  }

  async handleCallback(body: Record<string, string>): Promise<void> {
    this.logger.log(`📨 Получен callback: ${JSON.stringify(body)}`);

    const {
      notification_type,
      operation_id,
      amount,
      withdraw_amount,
      codepro,
      label,
    } = body;

    if (!notification_type || !operation_id || !amount || !label) {
      this.logger.error('❌ Callback без обязательных полей');
      throw new BadRequestException('Missing required fields');
    }

    if (notification_type !== 'p2p-incoming' && notification_type !== 'card-incoming') {
      this.logger.warn(`⚠️ Неизвестный notification_type: ${notification_type}`);
      return;
    }

    this.logger.log(`📋 Тип: ${notification_type}, operation_id: ${operation_id}, amount: ${amount}, label: ${label}`);

    if (codepro === 'true') {
      this.logger.warn(`⚠️ Перевод с кодом протекции: label=${label}`);
      return;
    }

    const payment = await this.prisma.yoomoneyPayment.findUnique({ where: { label } });

    if (!payment) {
      this.logger.warn(`⚠️ Платёж не найден в БД: label=${label} — игнорируем`);
      return;
    }

    if (payment.status === 'COMPLETED') {
      this.logger.warn(`⚠️ Дублирующийся callback (уже COMPLETED): label=${label}`);
      return;
    }

    const paidAmount     = parseFloat(withdraw_amount || amount);
    const expectedAmount = payment.price;

    if (paidAmount < expectedAmount - 1) {
      this.logger.error(
        `❌ Сумма не совпадает: ожидали ${expectedAmount}₽, заплачено ${paidAmount}₽, label=${label}`,
      );
      await this.prisma.yoomoneyPayment.update({
        where: { label },
        data: { status: 'FAILED' },
      });
      return;
    }

    if (payment.type === 'PREMIUM') {
      await this.grantPremium(payment.userId, payment.premiumMonths!, label, operation_id);
    } else {
      await this.grantSparks(payment.userId, payment.sparks, payment.packId, payment.price, label, operation_id);
    }
  }

  private async grantSparks(
    userId: string,
    sparks: number,
    packId: string,
    price: number,
    label: string,
    operationId: string,
  ) {
    const packLabel = SPARK_PACKS[packId]?.label ?? packId;

    await this.prisma.$transaction([
      this.prisma.yoomoneyPayment.update({
        where: { label },
        data: { status: 'COMPLETED', operationId },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { sparks: { increment: sparks } },
      }),
      this.prisma.transaction.create({
        data: {
          userId,
          type: 'REAL_PURCHASE',
          amount: sparks,
          description: `Пополнение: ${sparks} Sparks за ${price} ₽ (${packLabel})`,
        },
      }),
    ]);

    this.logger.log(`🎉 Sparks начислены: userId=${userId}, +${sparks} Sparks, label=${label}`);
  }

  private async grantPremium(
    userId: string,
    months: number,
    label: string,
    operationId: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;

    const now = new Date();
    const baseDate = (user.premiumUntil && user.premiumUntil > now) ? user.premiumUntil : now;
    const premiumUntil = new Date(baseDate);
    premiumUntil.setMonth(premiumUntil.getMonth() + months);

    const planLabel = PREMIUM_PLANS[`premium_${months}`]?.label ?? `${months} мес.`;
    const price = PREMIUM_PLANS[`premium_${months}`]?.price ?? 0;

    await this.prisma.$transaction([
      this.prisma.yoomoneyPayment.update({
        where: { label },
        data: { status: 'COMPLETED', operationId },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: {
          role: UserRole.PREMIUM,
          isPremium: true,
          premiumUntil,
        },
      }),
      this.prisma.transaction.create({
        data: {
          userId,
          type: 'PREMIUM_PURCHASE',
          amount: price,
          description: `Premium подписка: ${planLabel} (до ${premiumUntil.toLocaleDateString('ru-RU')})`,
        },
      }),
    ]);

    this.logger.log(
      `👑 Premium выдан: userId=${userId}, ${months} мес., до ${premiumUntil.toISOString()}, label=${label}`,
    );
  }
}
import { PoolClient } from 'pg';
import { env } from '../config/env';
import { logger } from '../logs/logger';
import {
  NotificationRecord,
  notificationsRepository,
  NotificationType,
} from '../modules/notifications/repositories/notifications.repository';

export interface DispatchNotificationInput {
  tenantId: string;
  chamadoId?: string | null;
  tipo: NotificationType;
  titulo: string;
  mensagem: string;
  sendWebhook?: boolean;
  webhookPayload?: Record<string, unknown>;
}

export const notificationDispatcher = {
  async dispatch(
    input: DispatchNotificationInput,
    client?: PoolClient,
  ): Promise<NotificationRecord> {
    const notification = await notificationsRepository.create(
      {
        tenantId: input.tenantId,
        chamadoId: input.chamadoId ?? null,
        tipo: input.tipo,
        titulo: input.titulo,
        mensagem: input.mensagem,
        canal: input.sendWebhook && env.SLA_WEBHOOK_URL ? 'in_app+webhook' : 'in_app',
      },
      client,
    );

    if (input.sendWebhook && env.SLA_WEBHOOK_URL) {
      void this.postWebhook({
        event: input.tipo,
        tenantId: input.tenantId,
        notificationId: notification.id,
        titulo: input.titulo,
        mensagem: input.mensagem,
        chamadoId: input.chamadoId ?? null,
        createdAt: notification.created_at,
        ...(input.webhookPayload ?? {}),
      });
    }

    return notification;
  },

  async postWebhook(payload: Record<string, unknown>): Promise<void> {
    if (!env.SLA_WEBHOOK_URL) {
      return;
    }

    try {
      const response = await fetch(env.SLA_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(4000),
      });

      if (!response.ok) {
        logger.warn(
          { status: response.status, url: env.SLA_WEBHOOK_URL },
          'SLA webhook responded with non-2xx status',
        );
      }
    } catch (error) {
      logger.warn(
        { err: error, url: env.SLA_WEBHOOK_URL },
        'Failed to deliver SLA webhook notification',
      );
    }
  },
};

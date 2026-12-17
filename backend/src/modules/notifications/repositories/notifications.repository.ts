import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { loadSql } from '../../pulse_desk/utils/sql-loader.util';

export type NotificationType =
  | 'sla_risco'
  | 'sla_estourado'
  | 'chamado_criado'
  | 'status_alterado'
  | 'atribuicao';

export interface NotificationRecord {
  id: string;
  tenant_id: string;
  chamado_id: string | null;
  tipo: NotificationType;
  titulo: string;
  mensagem: string;
  canal: string;
  lida: boolean;
  created_at: string;
}

export const notificationsRepository = {
  async list(params: {
    tenantId: string;
    onlyUnread: boolean;
    limit: number;
  }): Promise<NotificationRecord[]> {
    const sql = loadSql('notifications/sql/notifications/list_notifications.sql');
    const result = await query<NotificationRecord>(sql, [
      params.tenantId,
      params.onlyUnread,
      params.limit,
    ]);
    return result.rows;
  },

  async create(
    params: {
      tenantId: string;
      chamadoId?: string | null;
      tipo: NotificationType;
      titulo: string;
      mensagem: string;
      canal?: string;
    },
    client?: PoolClient,
  ): Promise<NotificationRecord> {
    const sql = loadSql('notifications/sql/notifications/create_notification.sql');
    const result = await query<NotificationRecord>(
      sql,
      [
        params.tenantId,
        params.chamadoId ?? null,
        params.tipo,
        params.titulo,
        params.mensagem,
        params.canal ?? 'in_app',
      ],
      client,
    );
    return result.rows[0];
  },

  async markAsRead(
    id: string,
    tenantId: string,
  ): Promise<NotificationRecord | null> {
    const sql = loadSql('notifications/sql/notifications/mark_notification_read.sql');
    const result = await query<NotificationRecord>(sql, [id, tenantId]);
    return result.rows[0] ?? null;
  },
};

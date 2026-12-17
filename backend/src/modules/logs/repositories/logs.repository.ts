import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { loadSql } from '../../pulse_desk/utils/sql-loader.util';

export interface AuditLogRecord {
  id: string;
  tenant_id: string;
  actor_id: string | null;
  actor_name: string;
  entity: string;
  entity_id: string;
  action: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export const logsRepository = {
  async list(params: {
    tenantId: string;
    entity?: string;
    action?: string;
    limit: number;
  }): Promise<AuditLogRecord[]> {
    const sql = loadSql('logs/sql/logs/list_audit_logs.sql');
    const result = await query<AuditLogRecord>(sql, [
      params.tenantId,
      params.entity ?? null,
      params.action ?? null,
      params.limit,
    ]);
    return result.rows;
  },

  async create(
    params: {
      tenantId: string;
      actorId?: string | null;
      actorName: string;
      entity: string;
      entityId: string;
      action: string;
      metadata?: Record<string, unknown>;
    },
    client?: PoolClient,
  ): Promise<AuditLogRecord> {
    const sql = loadSql('logs/sql/logs/create_audit_log.sql');
    const result = await query<AuditLogRecord>(
      sql,
      [
        params.tenantId,
        params.actorId ?? null,
        params.actorName,
        params.entity,
        params.entityId,
        params.action,
        JSON.stringify(params.metadata ?? {}),
      ],
      client,
    );
    return result.rows[0];
  },
};

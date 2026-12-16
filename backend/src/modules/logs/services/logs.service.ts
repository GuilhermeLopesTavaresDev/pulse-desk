import { PoolClient } from 'pg';
import { logger } from '../../../logs/logger';
import { AuditLogRecord, logsRepository } from '../repositories/logs.repository';
import { ListAuditLogsQuery } from '../schemas/logs.schema';

export const logsService = {
  async listAuditLogs(queryParams: ListAuditLogsQuery): Promise<AuditLogRecord[]> {
    return logsRepository.list(queryParams);
  },

  async recordEvent(
    params: {
      actorId?: string | null;
      actorName: string;
      entity: string;
      entityId: string;
      action: string;
      metadata?: Record<string, unknown>;
    },
    client?: PoolClient,
  ): Promise<AuditLogRecord | null> {
    try {
      const record = await logsRepository.create(params, client);
      logger.info(
        {
          auditId: record.id,
          entity: params.entity,
          entityId: params.entityId,
          action: params.action,
          actorName: params.actorName,
        },
        'Audit event recorded',
      );
      return record;
    } catch (error) {
      logger.warn({ err: error, params }, 'Failed to persist audit event');
      return null;
    }
  },
};

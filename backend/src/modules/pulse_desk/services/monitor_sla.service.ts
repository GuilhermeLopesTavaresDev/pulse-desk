import { notificationDispatcher } from '../../../notifications/dispatcher';
import { logsService } from '../../logs/services/logs.service';
import {
  monitorSlaRepository,
  SlaRiskChamadoRecord,
} from '../repositories/monitor_sla.repository';
import {
  DispatchSlaAlertsBody,
  ListSlaRiskQuery,
} from '../schemas/monitor_sla.schema';
import { buildSlaAlertMessage } from '../templates/sla_alerta.template';
import { evaluateSla, SlaRiskStatus } from '../utils/sla-calculator.util';

export interface SlaRiskItem extends SlaRiskChamadoRecord {
  sla_status: SlaRiskStatus;
  sla_remaining_minutes: number;
}

export const monitorSlaService = {
  async getMetrics(tenantId: string): Promise<{
    total_abertos: number;
    em_risco: number;
    estourados: number;
    resolvidos: number;
    resolvidos_no_prazo: number;
    taxa_cumprimento: number;
  }> {
    const metrics = await monitorSlaRepository.getMetrics(tenantId);
    const taxaCumprimento =
      metrics.resolvidos > 0
        ? Math.round((metrics.resolvidos_no_prazo / metrics.resolvidos) * 1000) / 10
        : 100;

    return {
      ...metrics,
      taxa_cumprimento: taxaCumprimento,
    };
  },

  async listChamadosEmRisco(
    tenantId: string,
    queryParams: ListSlaRiskQuery,
  ): Promise<SlaRiskItem[]> {
    const rows = await monitorSlaRepository.listRisco({
      tenantId,
      filaId: queryParams.filaId,
      limit: queryParams.limit,
    });

    return rows
      .map((row) => {
        const evaluation = evaluateSla(row.created_at, row.sla_due_at, row.status);
        return {
          ...row,
          sla_status: evaluation.riskStatus,
          sla_remaining_minutes: evaluation.remainingMinutes,
        };
      })
      .filter((item) => item.sla_status === 'em_risco' || item.sla_status === 'estourado');
  },

  async dispatchAlerts(
    tenantId: string,
    body: DispatchSlaAlertsBody,
    actor: { id?: string | null; name: string },
  ): Promise<{ dispatched: number; protocols: string[] }> {
    const atRisk = await this.listChamadosEmRisco(tenantId, {
      filaId: body.filaId,
      limit: 50,
    });

    const targets = body.forceRenotify
      ? atRisk
      : atRisk.filter((item) => item.sla_notified_at === null);

    const protocols: string[] = [];

    for (const item of targets) {
      const content = buildSlaAlertMessage({
        protocolo: item.protocolo,
        titulo: item.titulo,
        filaNome: item.fila_nome,
        prioridade: item.prioridade,
        riskStatus: item.sla_status,
        remainingMinutes: item.sla_remaining_minutes,
        responsavelNome: item.responsavel_nome,
      });

      await notificationDispatcher.dispatch({
        tenantId,
        chamadoId: item.id,
        tipo: item.sla_status === 'estourado' ? 'sla_estourado' : 'sla_risco',
        titulo: content.titulo,
        mensagem: content.mensagem,
        sendWebhook: item.sla_status === 'estourado',
        webhookPayload: {
          protocolo: item.protocolo,
          fila: item.fila_nome,
          prioridade: item.prioridade,
          remainingMinutes: item.sla_remaining_minutes,
        },
      });

      await monitorSlaRepository.markNotified(item.id, tenantId);
      await logsService.recordEvent({
        tenantId,
        actorId: actor.id ?? null,
        actorName: actor.name,
        entity: 'chamado',
        entityId: item.id,
        action: 'sla_alert_dispatched',
        metadata: {
          protocolo: item.protocolo,
          riskStatus: item.sla_status,
          remainingMinutes: item.sla_remaining_minutes,
        },
      });

      protocols.push(item.protocolo);
    }

    return {
      dispatched: protocols.length,
      protocols,
    };
  },
};

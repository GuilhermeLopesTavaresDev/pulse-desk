import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { ChamadoPrioridade, ChamadoStatus } from '../utils/sla-calculator.util';
import { loadSql } from '../utils/sql-loader.util';

export interface SlaRiskChamadoRecord {
  id: string;
  protocolo: string;
  titulo: string;
  fila_id: string;
  fila_nome: string;
  prioridade: ChamadoPrioridade;
  status: ChamadoStatus;
  solicitante_nome: string;
  responsavel_nome: string | null;
  sla_due_at: string;
  sla_notified_at: string | null;
  created_at: string;
}

export interface SlaMetricsRecord {
  total_abertos: number;
  estourados: number;
  em_risco: number;
  resolvidos: number;
  resolvidos_no_prazo: number;
}

export const monitorSlaRepository = {
  async listRisco(params: {
    filaId?: string;
    limit: number;
  }): Promise<SlaRiskChamadoRecord[]> {
    const sql = loadSql('pulse_desk/sql/monitor_sla/list_chamados_risco_sla.sql');
    const result = await query<SlaRiskChamadoRecord>(sql, [
      params.filaId ?? null,
      params.limit,
    ]);
    return result.rows;
  },

  async getMetrics(): Promise<SlaMetricsRecord> {
    const sql = loadSql('pulse_desk/sql/monitor_sla/get_sla_metrics.sql');
    const result = await query<SlaMetricsRecord>(sql);
    return (
      result.rows[0] ?? {
        total_abertos: 0,
        estourados: 0,
        em_risco: 0,
        resolvidos: 0,
        resolvidos_no_prazo: 0,
      }
    );
  },

  async markNotified(
    chamadoId: string,
    client?: PoolClient,
  ): Promise<{ id: string; protocolo: string; sla_notified_at: string } | null> {
    const sql = loadSql('pulse_desk/sql/monitor_sla/mark_sla_notified.sql');
    const result = await query<{ id: string; protocolo: string; sla_notified_at: string }>(
      sql,
      [chamadoId],
      client,
    );
    return result.rows[0] ?? null;
  },
};

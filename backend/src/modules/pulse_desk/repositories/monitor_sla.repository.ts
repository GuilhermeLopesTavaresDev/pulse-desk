import { query } from '../../../config/database';
import { ChamadoPrioridade, ChamadoStatus } from '../utils/sla-calculator.util';
import { loadSql } from '../utils/sql-loader.util';

export interface SlaMetricsRow {
  total_abertos: number;
  em_risco: number;
  estourados: number;
  resolvidos: number;
  resolvidos_no_prazo: number;
}

export interface SlaRiskChamadoRecord {
  id: string;
  tenant_id: string;
  protocolo: string;
  titulo: string;
  fila_id: string;
  fila_nome: string;
  prioridade: ChamadoPrioridade;
  status: ChamadoStatus;
  responsavel_id: string | null;
  responsavel_nome: string | null;
  sla_due_at: string;
  sla_notified_at: string | null;
  created_at: string;
}

export interface ActiveTenantRow {
  id: string;
  nome: string;
  slug: string;
}

export const monitorSlaRepository = {
  async getMetrics(tenantId: string): Promise<SlaMetricsRow> {
    const sql = loadSql('pulse_desk/sql/monitor_sla/get_sla_metrics.sql');
    const result = await query<SlaMetricsRow>(sql, [tenantId]);
    return (
      result.rows[0] ?? {
        total_abertos: 0,
        em_risco: 0,
        estourados: 0,
        resolvidos: 0,
        resolvidos_no_prazo: 0,
      }
    );
  },

  async listRisco(params: {
    tenantId: string;
    filaId?: string;
    limit: number;
  }): Promise<SlaRiskChamadoRecord[]> {
    const sql = loadSql('pulse_desk/sql/monitor_sla/list_chamados_risco_sla.sql');
    const result = await query<SlaRiskChamadoRecord>(sql, [
      params.tenantId,
      params.filaId ?? null,
      params.limit,
    ]);
    return result.rows;
  },

  async markNotified(id: string, tenantId: string): Promise<void> {
    const sql = loadSql('pulse_desk/sql/monitor_sla/mark_sla_notified.sql');
    await query(sql, [id, tenantId]);
  },

  async listActiveTenants(): Promise<ActiveTenantRow[]> {
    const sql = loadSql('pulse_desk/sql/monitor_sla/list_active_tenants.sql');
    const result = await query<ActiveTenantRow>(sql);
    return result.rows;
  },
};

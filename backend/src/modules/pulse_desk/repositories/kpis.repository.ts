import { query } from '../../../config/database';
import { ChamadoPrioridade, ChamadoStatus } from '../utils/sla-calculator.util';
import { loadSql } from '../utils/sql-loader.util';

export interface KpiPessoalSummaryRow {
  meus_abertos: number;
  meus_resolvidos: number;
  meus_no_prazo: number;
  meu_tempo_medio_min: number;
}

export interface KpiPrioridadeRow {
  prioridade: ChamadoPrioridade;
  total: number;
  abertos: number;
}

export interface KpiUrgenteRow {
  id: string;
  protocolo: string;
  titulo: string;
  prioridade: ChamadoPrioridade;
  status: ChamadoStatus;
  sla_due_at: string;
  created_at: string;
  fila_nome: string;
}

export interface KpiGlobalSummaryRow {
  total_chamados: number;
  abertos: number;
  resolvidos: number;
  resolvidos_no_prazo: number;
  em_risco: number;
  estourados: number;
  tempo_medio_global_min: number;
}

export interface KpiRankingRow {
  id: string;
  name: string;
  cargo: string;
  total_atribuidos: number;
  resolvidos: number;
  resolvidos_no_prazo: number;
  tempo_medio_min: number;
}

export interface KpiFilaRow {
  fila_id: string;
  fila_nome: string;
  total: number;
  abertos: number;
  estourados: number;
}

export const kpisRepository = {
  async getPessoalSummary(
    tenantId: string,
    userId: string,
    since: Date | null,
  ): Promise<KpiPessoalSummaryRow> {
    const sql = loadSql('pulse_desk/sql/kpis/get_kpi_pessoal_summary.sql');
    const result = await query<KpiPessoalSummaryRow>(sql, [tenantId, userId, since]);
    return (
      result.rows[0] ?? {
        meus_abertos: 0,
        meus_resolvidos: 0,
        meus_no_prazo: 0,
        meu_tempo_medio_min: 0,
      }
    );
  },

  async getPessoalPorPrioridade(
    tenantId: string,
    userId: string,
    since: Date | null,
  ): Promise<KpiPrioridadeRow[]> {
    const sql = loadSql('pulse_desk/sql/kpis/get_kpi_pessoal_por_prioridade.sql');
    const result = await query<KpiPrioridadeRow>(sql, [tenantId, userId, since]);
    return result.rows;
  },

  async getPessoalUrgentes(
    tenantId: string,
    userId: string,
  ): Promise<KpiUrgenteRow[]> {
    const sql = loadSql('pulse_desk/sql/kpis/get_kpi_pessoal_urgentes.sql');
    const result = await query<KpiUrgenteRow>(sql, [tenantId, userId]);
    return result.rows;
  },

  async getGlobalSummary(
    tenantId: string,
    since: Date | null,
  ): Promise<KpiGlobalSummaryRow> {
    const sql = loadSql('pulse_desk/sql/kpis/get_kpi_global_summary.sql');
    const result = await query<KpiGlobalSummaryRow>(sql, [tenantId, since]);
    return (
      result.rows[0] ?? {
        total_chamados: 0,
        abertos: 0,
        resolvidos: 0,
        resolvidos_no_prazo: 0,
        em_risco: 0,
        estourados: 0,
        tempo_medio_global_min: 0,
      }
    );
  },

  async getGlobalRanking(
    tenantId: string,
    since: Date | null,
  ): Promise<KpiRankingRow[]> {
    const sql = loadSql('pulse_desk/sql/kpis/get_kpi_global_ranking.sql');
    const result = await query<KpiRankingRow>(sql, [tenantId, since]);
    return result.rows;
  },

  async getGlobalPorFila(
    tenantId: string,
    since: Date | null,
  ): Promise<KpiFilaRow[]> {
    const sql = loadSql('pulse_desk/sql/kpis/get_kpi_global_por_fila.sql');
    const result = await query<KpiFilaRow>(sql, [tenantId, since]);
    return result.rows;
  },

  async getGlobalPorPrioridade(
    tenantId: string,
    since: Date | null,
  ): Promise<KpiPrioridadeRow[]> {
    const sql = loadSql('pulse_desk/sql/kpis/get_kpi_global_por_prioridade.sql');
    const result = await query<KpiPrioridadeRow>(sql, [tenantId, since]);
    return result.rows;
  },
};

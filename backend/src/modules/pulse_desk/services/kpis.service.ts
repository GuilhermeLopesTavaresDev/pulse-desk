import { kpisRepository } from '../repositories/kpis.repository';
import { KpiRangeQuery } from '../schemas/kpis.schema';
import { evaluateSla } from '../utils/sla-calculator.util';

function rangeToSinceDate(range: KpiRangeQuery['range']): Date | null {
  if (range === 'all') {
    return null;
  }
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

function calcSlaPct(resolvidos: number, noPrazo: number): number {
  if (resolvidos <= 0) {
    return 100;
  }
  return Math.round((noPrazo / resolvidos) * 1000) / 10;
}

export const kpisService = {
  async getKpiPessoal(
    tenantId: string,
    userId: string,
    range: KpiRangeQuery['range'],
  ) {
    const since = rangeToSinceDate(range);
    const [summary, porPrioridade, urgentesRaw] = await Promise.all([
      kpisRepository.getPessoalSummary(tenantId, userId, since),
      kpisRepository.getPessoalPorPrioridade(tenantId, userId, since),
      kpisRepository.getPessoalUrgentes(tenantId, userId),
    ]);

    const chamadosUrgentes = urgentesRaw.map((item) => {
      const sla = evaluateSla(item.created_at, item.sla_due_at, item.status);
      return {
        ...item,
        sla_status: sla.riskStatus,
        sla_remaining_minutes: sla.remainingMinutes,
      };
    });

    return {
      range,
      meus_abertos: summary.meus_abertos,
      meus_resolvidos: summary.meus_resolvidos,
      meus_no_prazo: summary.meus_no_prazo,
      minha_taxa_sla: calcSlaPct(summary.meus_resolvidos, summary.meus_no_prazo),
      meu_tempo_medio_min: summary.meu_tempo_medio_min,
      por_prioridade: porPrioridade,
      chamados_urgentes: chamadosUrgentes,
    };
  },

  async getKpiGlobal(tenantId: string, range: KpiRangeQuery['range']) {
    const since = rangeToSinceDate(range);
    const [summary, rankingRaw, porFila, porPrioridade] = await Promise.all([
      kpisRepository.getGlobalSummary(tenantId, since),
      kpisRepository.getGlobalRanking(tenantId, since),
      kpisRepository.getGlobalPorFila(tenantId, since),
      kpisRepository.getGlobalPorPrioridade(tenantId, since),
    ]);

    const rankingFuncionarios = rankingRaw.map((row) => ({
      ...row,
      taxa_sla_pct: calcSlaPct(row.resolvidos, row.resolvidos_no_prazo),
    }));

    return {
      range,
      total_chamados: summary.total_chamados,
      abertos: summary.abertos,
      resolvidos: summary.resolvidos,
      em_risco: summary.em_risco,
      estourados: summary.estourados,
      taxa_sla_global: calcSlaPct(summary.resolvidos, summary.resolvidos_no_prazo),
      tempo_medio_global_min: summary.tempo_medio_global_min,
      ranking_funcionarios: rankingFuncionarios,
      por_fila: porFila,
      por_prioridade: porPrioridade,
    };
  },
};

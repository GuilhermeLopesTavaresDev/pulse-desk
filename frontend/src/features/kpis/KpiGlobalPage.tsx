import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Inbox,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { Badge, BadgeVariant } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { apiClient } from '../../services/api';
import {
  KpiFilaItem,
  KpiGlobalData,
  KpiPrioridadeItem,
  KpiRange,
  KpiRankingItem,
} from '../../types';
import {
  formatMinutesCompact,
  PRIORITY_DOT_COLORS,
  PRIORITY_LABELS,
} from '../../utils/formatters';

const RANGES: Array<{ key: KpiRange; label: string }> = [
  { key: '7d', label: '7d' },
  { key: '30d', label: '30d' },
  { key: '90d', label: '90d' },
  { key: 'all', label: 'Tudo' },
];

const EMPTY_GLOBAL: KpiGlobalData = {
  range: '30d',
  total_chamados: 0,
  abertos: 0,
  resolvidos: 0,
  em_risco: 0,
  estourados: 0,
  taxa_sla_global: 100,
  tempo_medio_global_min: 0,
  ranking_funcionarios: [],
  por_fila: [],
  por_prioridade: [],
};

function getSlaBadgeVariant(pct: number): BadgeVariant {
  if (pct >= 90) return 'ok';
  if (pct >= 75) return 'risk';
  return 'breached';
}

function RankingPanel({ rows }: { rows: KpiRankingItem[] }) {
  return (
    <section className="pd-panel">
      <div className="pd-panel-header">
        <h2 className="pd-panel-title">Ranking de Funcionários ({rows.length})</h2>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          icon={<BarChart3 size={18} />}
          title="Sem dados de ranking no período"
          description="Atribua e resolva chamados para visualizar o comparativo de produtividade da equipe."
        />
      ) : (
        <div className="pd-table-wrap">
          <table className="pd-table">
            <thead>
              <tr>
                <th>Funcionário</th>
                <th>Cargo</th>
                <th style={{ textAlign: 'right' }}>Atribuídos</th>
                <th style={{ textAlign: 'right' }}>Resolvidos</th>
                <th style={{ textAlign: 'right' }}>Taxa SLA</th>
                <th style={{ textAlign: 'right' }}>Tempo Médio</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td style={{ fontWeight: 500 }}>{row.name}</td>
                  <td className="text-secondary">{row.cargo}</td>
                  <td className="mono" style={{ textAlign: 'right' }}>{row.total_atribuidos}</td>
                  <td className="mono" style={{ textAlign: 'right' }}>{row.resolvidos}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Badge variant={getSlaBadgeVariant(row.taxa_sla_pct)} mono>
                      {row.taxa_sla_pct}%
                    </Badge>
                  </td>
                  <td className="mono" style={{ textAlign: 'right' }}>
                    {formatMinutesCompact(row.tempo_medio_min)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function QueueDistributionPanel({ items }: { items: KpiFilaItem[] }) {
  const maxTotal = Math.max(1, ...items.map((f) => f.total));
  return (
    <section className="pd-panel">
      <div className="pd-panel-header">
        <h2 className="pd-panel-title">Distribuição por Fila</h2>
      </div>
      <div style={{ padding: 'var(--card-pad)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.length === 0 ? (
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>
            Nenhuma fila com chamados no período.
          </div>
        ) : (
          items.map((fila) => {
            const pct = Math.round((fila.total / maxTotal) * 100);
            return (
              <div key={fila.fila_id} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                  <span style={{ fontWeight: 500 }}>{fila.fila_nome}</span>
                  <span className="mono text-secondary">
                    {fila.total} total · {fila.abertos} abertos · {fila.estourados} estourados
                  </span>
                </div>
                <div className="pd-sla-track">
                  <div
                    className="pd-sla-fill"
                    style={{
                      width: `${Math.max(4, pct)}%`,
                      backgroundColor:
                        fila.estourados > 0 ? 'var(--sla-breached)' : 'var(--accent-cobalt)',
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

function PriorityDistributionPanel({ items }: { items: KpiPrioridadeItem[] }) {
  const maxTotal = Math.max(1, ...items.map((p) => p.total));
  return (
    <section className="pd-panel">
      <div className="pd-panel-header">
        <h2 className="pd-panel-title">Distribuição por Prioridade</h2>
      </div>
      <div style={{ padding: 'var(--card-pad)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.length === 0 ? (
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>
            Nenhum chamado registrado no período.
          </div>
        ) : (
          items.map((row) => {
            const pct = Math.round((row.total / maxTotal) * 100);
            return (
              <div key={row.prioridade} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                    <span
                      className="pd-priority-dot"
                      style={{ backgroundColor: PRIORITY_DOT_COLORS[row.prioridade] }}
                    />
                    {PRIORITY_LABELS[row.prioridade]}
                  </span>
                  <span className="mono text-secondary">
                    {row.total} total · {row.abertos} abertos
                  </span>
                </div>
                <div className="pd-sla-track">
                  <div
                    className="pd-sla-fill"
                    style={{
                      width: `${Math.max(4, pct)}%`,
                      backgroundColor: PRIORITY_DOT_COLORS[row.prioridade],
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export function KpiGlobalPage() {
  const [range, setRange] = useState<KpiRange>('30d');
  const [data, setData] = useState<KpiGlobalData>(EMPTY_GLOBAL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getKpiGlobal(range);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar KPIs globais.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>KPIs Globais</h1>
          <p className="text-secondary" style={{ margin: '3px 0 0', fontSize: '0.82rem' }}>
            Visão executiva da operação, ranking comparativo da equipe e carga por fila.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="pd-segmented" role="group" aria-label="Período">
            {RANGES.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`pd-segmented-btn ${range === item.key ? 'active' : ''}`}
                onClick={() => setRange(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw size={13} />
          </Button>
        </div>
      </div>

      {error && (
        <div className="pd-error-banner" role="alert">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <AlertCircle size={14} />
            {error}
          </span>
          <Button variant="secondary" size="sm" onClick={() => void load()}>
            Tentar novamente
          </Button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Total de Chamados</span>
            <BarChart3 size={14} color="var(--accent-cobalt)" />
          </div>
          <div className="pd-kpi-value">{data.total_chamados}</div>
          <div className="pd-kpi-sub">{data.resolvidos} resolvidos no período</div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Em Aberto</span>
            <Inbox size={14} color="var(--accent-cobalt)" />
          </div>
          <div className="pd-kpi-value">{data.abertos}</div>
          <div className="pd-kpi-sub">Ativos em fila operacional</div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Taxa SLA Global</span>
            <CheckCircle2 size={14} color="var(--sla-ok)" />
          </div>
          <div className="pd-kpi-value" style={{ color: 'var(--sla-ok)' }}>
            {data.taxa_sla_global}%
          </div>
          <div className="pd-kpi-sub">Cumprimento consolidado</div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Tempo Médio Global</span>
            <Clock size={14} color="var(--accent-cobalt)" />
          </div>
          <div className="pd-kpi-value">{formatMinutesCompact(data.tempo_medio_global_min)}</div>
          <div className="pd-kpi-sub">Resolução média da equipe</div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Em Risco / Estourados</span>
            <ShieldAlert size={14} color="var(--sla-breached)" />
          </div>
          <div className="pd-kpi-value" style={{ color: 'var(--sla-breached)' }}>
            {data.em_risco + data.estourados}
          </div>
          <div className="pd-kpi-sub">
            {data.em_risco} em risco · {data.estourados} estourados
          </div>
        </div>
      </div>

      <RankingPanel rows={data.ranking_funcionarios} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <QueueDistributionPanel items={data.por_fila} />
        <PriorityDistributionPanel items={data.por_prioridade} />
      </div>
    </div>
  );
}

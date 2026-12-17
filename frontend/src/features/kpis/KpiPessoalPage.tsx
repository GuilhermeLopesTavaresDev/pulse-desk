import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Inbox,
  RefreshCw,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { apiClient } from '../../services/api';
import { KpiPessoalData, KpiPrioridadeItem, KpiRange, KpiUrgenteItem } from '../../types';
import {
  formatMinutesCompact,
  PRIORITY_DOT_COLORS,
  PRIORITY_LABELS,
  SLA_COLOR_MAP,
  STATUS_LABELS,
} from '../../utils/formatters';

interface KpiPessoalPageProps {
  onSelectChamado: (id: string) => void;
}

const RANGES: Array<{ key: KpiRange; label: string }> = [
  { key: '7d', label: '7d' },
  { key: '30d', label: '30d' },
  { key: '90d', label: '90d' },
  { key: 'all', label: 'Tudo' },
];

const EMPTY_KPI: KpiPessoalData = {
  range: '30d',
  meus_abertos: 0,
  meus_resolvidos: 0,
  meus_no_prazo: 0,
  minha_taxa_sla: 100,
  meu_tempo_medio_min: 0,
  por_prioridade: [],
  chamados_urgentes: [],
};

function PriorityBarsPanel({ items }: { items: KpiPrioridadeItem[] }) {
  const maxTotal = Math.max(1, ...items.map((p) => p.total));
  return (
    <section className="pd-panel">
      <div className="pd-panel-header">
        <h2 className="pd-panel-title">Distribuição por Prioridade</h2>
      </div>
      <div style={{ padding: 'var(--card-pad)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.length === 0 ? (
          <div className="text-muted" style={{ fontSize: '0.8rem' }}>
            Sem chamados atribuídos no período selecionado.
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

function UrgentTicketsPanel({
  items,
  onSelectChamado,
}: {
  items: KpiUrgenteItem[];
  onSelectChamado: (id: string) => void;
}) {
  return (
    <section className="pd-panel">
      <div className="pd-panel-header">
        <h2 className="pd-panel-title">
          <AlertTriangle size={15} color="var(--sla-risk)" />
          Meus Chamados Urgentes em Aberto ({items.length})
        </h2>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 size={18} color="var(--sla-ok)" />}
          title="Nenhum chamado urgente pendente"
          description="Você não possui chamados abertos em fila prioritária no momento."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="pd-ticket-row"
              onClick={() => onSelectChamado(item.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className="pd-priority-dot"
                    style={{ backgroundColor: PRIORITY_DOT_COLORS[item.prioridade] }}
                  />
                  <span className="mono text-secondary" style={{ fontSize: '0.75rem' }}>
                    {item.protocolo}
                  </span>
                  <Badge variant="neutral">{item.fila_nome}</Badge>
                  <Badge variant="cobalt">{STATUS_LABELS[item.status]}</Badge>
                </div>
                <span
                  className="mono"
                  style={{ fontSize: '0.75rem', fontWeight: 600, color: SLA_COLOR_MAP[item.sla_status] }}
                >
                  {formatMinutesCompact(item.sla_remaining_minutes)}
                </span>
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 500 }}>{item.titulo}</div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function KpiPessoalPage({ onSelectChamado }: KpiPessoalPageProps) {
  const [range, setRange] = useState<KpiRange>('30d');
  const [data, setData] = useState<KpiPessoalData>(EMPTY_KPI);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getKpiPessoal(range);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar KPIs pessoais.');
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
          <h1 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>Meus KPIs</h1>
          <p className="text-secondary" style={{ margin: '3px 0 0', fontSize: '0.82rem' }}>
            Seus chamados atribuídos, taxa individual de SLA e fila prioritária de atendimento.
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

      <div className="pd-kpi-grid">
        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Meus Abertos</span>
            <Inbox size={14} color="var(--accent-cobalt)" />
          </div>
          <div className="pd-kpi-value">{data.meus_abertos}</div>
          <div className="pd-kpi-sub">Atualmente sob sua responsabilidade</div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Resolvidos no Período</span>
            <CheckCircle2 size={14} color="var(--sla-ok)" />
          </div>
          <div className="pd-kpi-value">{data.meus_resolvidos}</div>
          <div className="pd-kpi-sub">{data.meus_no_prazo} concluídos dentro do SLA</div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Minha Taxa de SLA</span>
            <CheckCircle2 size={14} color="var(--sla-ok)" />
          </div>
          <div className="pd-kpi-value" style={{ color: 'var(--sla-ok)' }}>
            {data.minha_taxa_sla}%
          </div>
          <div className="pd-kpi-sub">Cumprimento contratual individual</div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Tempo Médio de Resolução</span>
            <Clock size={14} color="var(--accent-cobalt)" />
          </div>
          <div className="pd-kpi-value">{formatMinutesCompact(data.meu_tempo_medio_min)}</div>
          <div className="pd-kpi-sub">Média nos chamados resolvidos</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.5fr)', gap: 16 }}>
        <PriorityBarsPanel items={data.por_prioridade} />
        <UrgentTicketsPanel items={data.chamados_urgentes} onSelectChamado={onSelectChamado} />
      </div>
    </div>
  );
}

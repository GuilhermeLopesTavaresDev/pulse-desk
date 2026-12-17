import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { Chamado, SlaMetrics, SlaRiskItem } from '../types';
import {
  formatMinutesCompact,
  PRIORITY_DOT_COLORS,
  PRIORITY_LABELS,
} from '../utils/formatters';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';
import { SlaProgressBar } from './ui/SlaProgressBar';

interface MonitorSlaViewProps {
  metrics: SlaMetrics;
  riscoItems: SlaRiskItem[];
  chamados: Chamado[];
  loading: boolean;
  dispatching: boolean;
  canDispatch: boolean;
  onRefresh: () => void;
  onDispatchAlerts: () => void;
  onSelectChamado: (chamadoId: string) => void;
}

function computeAvgElapsedMinutes(chamados: Chamado[]): number {
  if (chamados.length === 0) return 0;
  const nowMs = Date.now();
  const total = chamados.reduce((acc, c) => {
    const startMs = new Date(c.created_at).getTime();
    const endMs = c.resolved_at ? new Date(c.resolved_at).getTime() : nowMs;
    return acc + Math.max(1, (endMs - startMs) / 60_000);
  }, 0);
  return Math.round(total / chamados.length);
}

export function MonitorSlaView({
  metrics,
  riscoItems,
  chamados,
  loading,
  dispatching,
  canDispatch,
  onRefresh,
  onDispatchAlerts,
  onSelectChamado,
}: MonitorSlaViewProps) {
  const avgMinutes = computeAvgElapsedMinutes(chamados);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>
            Comando de Operações &amp; SLA
          </h1>
          <p className="text-secondary" style={{ margin: '3px 0 0', fontSize: '0.82rem' }}>
            Monitoramento contínuo de janelas de atendimento, alertas de risco e cumprimento contratual.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" onClick={onRefresh} disabled={loading}>
            <RefreshCw size={14} />
            Atualizar
          </Button>
          {canDispatch && (
            <Button variant="primary" onClick={onDispatchAlerts} disabled={dispatching}>
              <BellRing size={14} />
              {dispatching ? 'Disparando...' : 'Disparar Alerta de SLA'}
            </Button>
          )}
        </div>
      </div>

      <div className="pd-kpi-grid">
        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Taxa Dentro do SLA</span>
            <CheckCircle2 size={14} color="var(--sla-ok)" />
          </div>
          <div className="pd-kpi-value" style={{ color: 'var(--sla-ok)' }}>
            {metrics.taxa_cumprimento}%
          </div>
          <div className="pd-kpi-sub">
            {metrics.resolvidos_no_prazo} de {metrics.resolvidos} resolvidos no prazo
          </div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Em Risco</span>
            <AlertTriangle size={14} color="var(--sla-risk)" />
          </div>
          <div className="pd-kpi-value" style={{ color: 'var(--sla-risk)' }}>
            {metrics.em_risco}
          </div>
          <div className="pd-kpi-sub">Consumo acima de 75% do prazo</div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Estourados</span>
            <ShieldAlert size={14} color="var(--sla-breached)" />
          </div>
          <div className="pd-kpi-value" style={{ color: 'var(--sla-breached)' }}>
            {metrics.estourados}
          </div>
          <div className="pd-kpi-sub">Ação imediata requerida em aberto</div>
        </div>

        <div className="pd-kpi-tile">
          <div className="pd-kpi-label">
            <span>Tempo Médio</span>
            <Clock size={14} color="var(--accent-cobalt)" />
          </div>
          <div className="pd-kpi-value" style={{ color: 'var(--text-primary)' }}>
            {formatMinutesCompact(avgMinutes)}
          </div>
          <div className="pd-kpi-sub">{metrics.total_abertos} chamados ativos na fila</div>
        </div>
      </div>

      <section className="pd-panel">
        <div className="pd-panel-header">
          <h2 className="pd-panel-title">
            <ShieldAlert size={15} color="var(--sla-breached)" />
            Radar Priorizado de Risco ({riscoItems.length})
          </h2>
          <span className="text-muted mono" style={{ fontSize: '0.73rem' }}>
            ordenado por criticidade de vencimento
          </span>
        </div>

        {riscoItems.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 size={18} color="var(--sla-ok)" />}
            title="Operação 100% dentro da janela de SLA"
            description="Nenhum chamado em estado de risco ou estouro no momento."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {riscoItems.map((item) => (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectChamado(item.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectChamado(item.id);
                  }
                }}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1.5fr) 150px 210px 92px',
                  alignItems: 'center',
                  gap: 16,
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--border-hairline)',
                  cursor: 'pointer',
                  transition: 'background 100ms ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-subsurface)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                    <span
                      className="pd-priority-dot"
                      style={{ backgroundColor: PRIORITY_DOT_COLORS[item.prioridade] }}
                      title={`Prioridade ${PRIORITY_LABELS[item.prioridade]}`}
                    />
                    <span className="mono text-secondary" style={{ fontSize: '0.76rem' }}>
                      {item.protocolo}
                    </span>
                    <Badge variant="cobalt">{item.fila_nome}</Badge>
                    <Badge variant="neutral">{PRIORITY_LABELS[item.prioridade]}</Badge>
                  </div>
                  <div
                    style={{
                      fontWeight: 500,
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.titulo}
                  </div>
                </div>

                <div style={{ fontSize: '0.78rem' }}>
                  <div className="text-secondary">
                    {item.responsavel_nome ?? 'Não atribuído'}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                    {item.solicitante_nome}
                  </div>
                </div>

                <SlaProgressBar
                  status={item.sla_status}
                  remainingMinutes={item.sla_remaining_minutes}
                  createdAt={item.created_at}
                  dueAt={item.sla_due_at}
                  compact
                />

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  {item.sla_notified_at ? (
                    <Badge variant="neutral">Notificado</Badge>
                  ) : (
                    <Badge variant="risk">Pendente</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

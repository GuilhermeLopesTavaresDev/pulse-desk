import { BellRing, RefreshCw, ShieldAlert } from 'lucide-react';
import { SlaMetrics, SlaRiskItem } from '../types';
import { SlaBadge } from './SlaBadge';

interface MonitorSlaViewProps {
  metrics: SlaMetrics;
  riscoItems: SlaRiskItem[];
  loading: boolean;
  dispatching: boolean;
  onRefresh: () => void;
  onDispatchAlerts: () => void;
  onSelectChamado: (chamadoId: string) => void;
}

export function MonitorSlaView({
  metrics,
  riscoItems,
  loading,
  dispatching,
  onRefresh,
  onDispatchAlerts,
  onSelectChamado,
}: MonitorSlaViewProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <h1>Monitor de SLA</h1>
          <p>Acompanhamento em tempo real de chamados em risco, estouros e cumprimento por fila.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn" onClick={onRefresh} disabled={loading}>
            <RefreshCw size={15} />
            Atualizar
          </button>
          <button
            className="btn btn-primary"
            onClick={onDispatchAlerts}
            disabled={dispatching}
          >
            <BellRing size={15} />
            {dispatching ? 'Disparando...' : 'Disparar Alertas de SLA'}
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Chamados Ativos</span>
          <span className="kpi-value cyan">{metrics.total_abertos}</span>
          <span className="muted">Em fila ou em atendimento</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Em Risco (≤ 25%)</span>
          <span className="kpi-value amber">{metrics.em_risco}</span>
          <span className="muted">Atenção imediata da operação</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">SLA Estourado</span>
          <span className="kpi-value rose">{metrics.estourados}</span>
          <span className="muted">Prazo vencido em aberto</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Cumprimento SLA</span>
          <span className="kpi-value emerald">{metrics.taxa_cumprimento}%</span>
          <span className="muted">
            {metrics.resolvidos_no_prazo} de {metrics.resolvidos} resolvidos no prazo
          </span>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={18} color="#fb7185" />
            <h2 className="card-title">Radar de Risco & Estouros ({riscoItems.length})</h2>
          </div>
          <span className="muted">Ordenado por prazo de vencimento mais crítico</span>
        </div>

        {riscoItems.length === 0 ? (
          <p className="muted">Nenhum chamado em risco ou estourado no momento.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Protocolo</th>
                  <th>Chamado</th>
                  <th>Fila</th>
                  <th>Prioridade</th>
                  <th>Responsável</th>
                  <th>Contagem SLA</th>
                  <th>Alerta</th>
                </tr>
              </thead>
              <tbody>
                {riscoItems.map((item) => (
                  <tr
                    key={item.id}
                    className="clickable-row"
                    onClick={() => onSelectChamado(item.id)}
                  >
                    <td className="mono">{item.protocolo}</td>
                    <td>
                      <strong>{item.titulo}</strong>
                      <div className="muted">Solicitante: {item.solicitante_nome}</div>
                    </td>
                    <td>
                      <span className="badge badge-cyan">{item.fila_nome}</span>
                    </td>
                    <td style={{ textTransform: 'uppercase', fontWeight: 600 }}>
                      {item.prioridade}
                    </td>
                    <td>{item.responsavel_nome ?? <span className="muted">Não atribuído</span>}</td>
                    <td>
                      <SlaBadge
                        status={item.sla_status}
                        remainingMinutes={item.sla_remaining_minutes}
                      />
                    </td>
                    <td>
                      {item.sla_notified_at ? (
                        <span className="badge badge-neutral">Notificado</span>
                      ) : (
                        <span className="badge badge-risco">Pendente</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

import { Bell, Check, ScrollText } from 'lucide-react';
import { AuditLogItem, NotificationItem } from '../types';

interface NotificationsAuditViewProps {
  notifications: NotificationItem[];
  auditLogs: AuditLogItem[];
  onMarkRead: (id: string) => Promise<void>;
}

export function NotificationsAuditView({
  notifications,
  auditLogs,
  onMarkRead,
}: NotificationsAuditViewProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <h1>Notificações & Auditoria</h1>
          <p>Central de alertas de SLA disparados e trilha imutável de eventos operacionais.</p>
        </div>
      </div>

      <div className="split-layout">
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={18} color="#22d3ee" />
              <h2 className="card-title">Central de Notificações ({notifications.length})</h2>
            </div>
          </div>

          <div className="timeline">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="timeline-item"
                style={{
                  borderColor: !n.lida ? 'rgba(34, 211, 238, 0.4)' : undefined,
                  opacity: n.lida ? 0.72 : 1,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  <span
                    className={`badge ${
                      n.tipo === 'sla_estourado'
                        ? 'badge-estourado'
                        : n.tipo === 'sla_risco'
                          ? 'badge-risco'
                          : 'badge-cyan'
                    }`}
                  >
                    {n.tipo}
                  </span>
                  {!n.lida && (
                    <button
                      className="btn btn-sm"
                      onClick={() => onMarkRead(n.id)}
                    >
                      <Check size={13} />
                      Marcar lida
                    </button>
                  )}
                </div>
                <strong style={{ display: 'block', marginBottom: 4 }}>{n.titulo}</strong>
                <p style={{ margin: 0, fontSize: '0.84rem', color: '#cbd5e1' }}>
                  {n.mensagem}
                </p>
                <div className="muted" style={{ marginTop: 6, fontSize: '0.75rem' }}>
                  Canal: {n.canal} · {new Date(n.created_at).toLocaleString('pt-BR')}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ScrollText size={18} color="#a5b4fc" />
              <h2 className="card-title">Trilha de Auditoria ({auditLogs.length})</h2>
            </div>
          </div>

          <div className="timeline">
            {auditLogs.map((log) => (
              <div key={log.id} className="timeline-item">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 4,
                  }}
                >
                  <span className="badge badge-neutral">
                    {log.entity}.{log.action}
                  </span>
                  <span className="muted" style={{ fontSize: '0.74rem' }}>
                    {new Date(log.created_at).toLocaleString('pt-BR')}
                  </span>
                </div>
                <div style={{ fontSize: '0.84rem', marginBottom: 4 }}>
                  Ator: <strong>{log.actor_name}</strong>
                </div>
                <pre
                  className="mono"
                  style={{
                    margin: 0,
                    fontSize: '0.74rem',
                    color: '#94a3b8',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {JSON.stringify(log.metadata)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

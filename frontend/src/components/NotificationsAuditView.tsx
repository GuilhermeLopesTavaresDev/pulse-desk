import { useState } from 'react';
import { Bell, Check, ScrollText } from 'lucide-react';
import { AuditLogItem, NotificationItem } from '../types';
import { formatTimestampShort } from '../utils/formatters';
import { Badge, BadgeVariant } from './ui/Badge';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';

interface NotificationsAuditViewProps {
  notifications: NotificationItem[];
  auditLogs: AuditLogItem[];
  onMarkRead: (id: string) => Promise<void>;
}

function getNotificationVariant(tipo: NotificationItem['tipo']): BadgeVariant {
  if (tipo === 'sla_estourado') return 'breached';
  if (tipo === 'sla_risco') return 'risk';
  return 'cobalt';
}

export function NotificationsAuditView({
  notifications,
  auditLogs,
  onMarkRead,
}: NotificationsAuditViewProps) {
  const [subTab, setSubTab] = useState<'alerts' | 'audit'>('alerts');
  const unread = notifications.filter((n) => !n.lida).length;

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
            Alertas de SLA &amp; Auditoria
          </h1>
          <p className="text-secondary" style={{ margin: '3px 0 0', fontSize: '0.82rem' }}>
            Notificações disparadas pelo motor de SLA e trilha imutável de eventos.
          </p>
        </div>

        <div
          style={{
            display: 'inline-flex',
            background: 'var(--bg-panel)',
            border: '1px solid var(--border-hairline)',
            borderRadius: 'var(--radius-md)',
            padding: 3,
            gap: 3,
          }}
        >
          <Button
            variant={subTab === 'alerts' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setSubTab('alerts')}
          >
            <Bell size={13} />
            Alertas ({unread > 0 ? `${unread} novos` : notifications.length})
          </Button>
          <Button
            variant={subTab === 'audit' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setSubTab('audit')}
          >
            <ScrollText size={13} />
            Auditoria ({auditLogs.length})
          </Button>
        </div>
      </div>

      {subTab === 'alerts' ? (
        <section className="pd-panel">
          <div className="pd-panel-header">
            <h2 className="pd-panel-title">
              <Bell size={15} color="var(--accent-cobalt)" />
              Alertas Operacionais ({notifications.length})
            </h2>
          </div>

          {notifications.length === 0 ? (
            <EmptyState
              icon={<Bell size={16} />}
              title="Nenhum alerta registrado"
              description="Alertas de risco e estouro de SLA aparecerão aqui automaticamente."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '13px 16px',
                    borderBottom: '1px solid var(--border-hairline)',
                    borderLeft: n.lida
                      ? '2px solid transparent'
                      : '2px solid var(--accent-cobalt)',
                    opacity: n.lida ? 0.68 : 1,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 14,
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Badge variant={getNotificationVariant(n.tipo)} mono>
                        {n.tipo}
                      </Badge>
                      <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                        {n.canal} · {formatTimestampShort(n.created_at)}
                      </span>
                    </div>
                    <strong style={{ fontSize: '0.86rem' }}>{n.titulo}</strong>
                    <p className="text-secondary" style={{ margin: 0, fontSize: '0.8rem' }}>
                      {n.mensagem}
                    </p>
                  </div>

                  {!n.lida && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void onMarkRead(n.id)}
                    >
                      <Check size={12} />
                      Marcar lida
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="pd-panel">
          <div className="pd-panel-header">
            <h2 className="pd-panel-title">
              <ScrollText size={15} color="var(--accent-cobalt)" />
              Trilha Imutável de Auditoria ({auditLogs.length})
            </h2>
          </div>

          {auditLogs.length === 0 ? (
            <EmptyState
              icon={<ScrollText size={16} />}
              title="Sem eventos registrados"
              description="Todas as mutações de chamados, filas e alertas são gravadas aqui."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border-hairline)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Badge variant="neutral" mono>
                        {log.entity}.{log.action}
                      </Badge>
                      <span style={{ fontSize: '0.8rem' }}>
                        por <strong>{log.actor_name}</strong>
                      </span>
                    </div>
                    <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                      {formatTimestampShort(log.created_at)}
                    </span>
                  </div>
                  <pre
                    className="mono text-secondary"
                    style={{
                      margin: 0,
                      fontSize: '0.73rem',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '6px 9px',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {JSON.stringify(log.metadata)}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

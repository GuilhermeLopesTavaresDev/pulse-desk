import { ReactNode } from 'react';
import {
  Activity,
  Bell,
  Inbox,
  Layers,
  RefreshCw,
  Search,
  Terminal,
} from 'lucide-react';
import { Button } from './Button';

export type NavTabKey = 'monitor' | 'chamados' | 'filas' | 'notificacoes';

interface AppShellProps {
  activeTab: NavTabKey;
  onSelectTab: (tab: NavTabKey) => void;
  breachedCount: number;
  totalTickets: number;
  unreadNotifications: number;
  demoMode: boolean;
  toast: string | null;
  flushContent?: boolean;
  onOpenCommandBar: () => void;
  onReconnect: () => void;
  children: ReactNode;
}

const TAB_TITLES: Record<NavTabKey, string> = {
  monitor: 'Monitor de SLA',
  chamados: 'Central de Chamados',
  filas: 'Filas & Matriz de SLA',
  notificacoes: 'Notificações & Auditoria',
};

interface SidebarNavProps {
  activeTab: NavTabKey;
  onSelectTab: (tab: NavTabKey) => void;
  breachedCount: number;
  totalTickets: number;
  unreadNotifications: number;
}

function SidebarNav({
  activeTab,
  onSelectTab,
  breachedCount,
  totalTickets,
  unreadNotifications,
}: SidebarNavProps) {
  const items: Array<{
    key: NavTabKey;
    label: string;
    icon: ReactNode;
    badge?: { count: number; tone: 'breached' | 'cobalt'; title?: string };
  }> = [
    {
      key: 'monitor',
      label: 'Monitor de SLA',
      icon: <Activity size={15} />,
      badge: breachedCount > 0 ? { count: breachedCount, tone: 'breached', title: 'Chamados com SLA estourado' } : undefined,
    },
    {
      key: 'chamados',
      label: 'Chamados',
      icon: <Inbox size={15} />,
      badge: { count: totalTickets, tone: 'cobalt' },
    },
    {
      key: 'filas',
      label: 'Filas & SLA',
      icon: <Layers size={15} />,
    },
    {
      key: 'notificacoes',
      label: 'Alertas & Log',
      icon: <Bell size={15} />,
      badge: unreadNotifications > 0 ? { count: unreadNotifications, tone: 'breached' } : undefined,
    },
  ];

  return (
    <nav className="pd-nav" aria-label="Navegação principal">
      <div className="pd-nav-label">Operação</div>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className={`pd-nav-item ${activeTab === item.key ? 'active' : ''}`}
          onClick={() => onSelectTab(item.key)}
        >
          <span className="pd-nav-item-left">
            {item.icon}
            <span>{item.label}</span>
          </span>
          {item.badge && (
            <span className={`pd-nav-count ${item.badge.tone}`} title={item.badge.title}>
              {item.badge.count}
            </span>
          )}
        </button>
      ))}
    </nav>
  );
}

export function AppShell({
  activeTab,
  onSelectTab,
  breachedCount,
  totalTickets,
  unreadNotifications,
  demoMode,
  toast,
  flushContent = false,
  onOpenCommandBar,
  onReconnect,
  children,
}: AppShellProps) {
  return (
    <div className="pd-shell">
      <aside className="pd-sidebar">
        <div className="pd-brand">
          <div className="pd-brand-mark">
            <Terminal size={15} />
          </div>
          <div>
            <div className="pd-brand-name">PulseDesk</div>
            <div className="pd-brand-sub">SLA Operations</div>
          </div>
        </div>

        <SidebarNav
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          breachedCount={breachedCount}
          totalTickets={totalTickets}
          unreadNotifications={unreadNotifications}
        />

        <div className="pd-sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.74rem' }}>
            <span className={`pd-status-dot ${demoMode ? 'demo' : 'online'}`} />
            <span className="text-secondary">{demoMode ? 'Modo Demo' : 'API Live'}</span>
          </div>
          {demoMode && (
            <Button variant="ghost" size="sm" onClick={onReconnect} title="Reconectar à API">
              <RefreshCw size={12} />
            </Button>
          )}
        </div>
      </aside>

      <div className="pd-workspace">
        <header className="pd-topbar">
          <div className="pd-topbar-title">
            <span>{TAB_TITLES[activeTab]}</span>
            {breachedCount > 0 && (
              <span className="pd-badge pd-badge-breached mono">
                {breachedCount} estourado{breachedCount > 1 ? 's' : ''}
              </span>
            )}
          </div>

          <button
            type="button"
            className="pd-cmd-trigger"
            onClick={onOpenCommandBar}
            aria-label="Abrir busca rápida"
          >
            <Search size={13} />
            <span>Buscar chamado ou comando...</span>
            <span className="pd-kbd">⌘K</span>
          </button>
        </header>

        <main className={`pd-content ${flushContent ? 'flush' : ''}`}>{children}</main>
      </div>

      {toast && (
        <div className="pd-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

import { ReactNode } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  Bell,
  Inbox,
  KeyRound,
  Layers,
  LogOut,
  RefreshCw,
  Search,
  Settings,
  Terminal,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AuthenticatedUser, PermissionAction, ScreenKey } from '../../types';
import { Badge } from './Badge';
import { Button } from './Button';

export type NavTabKey =
  | 'monitor_sla'
  | 'chamados'
  | 'filas'
  | 'funcionarios'
  | 'kpi_pessoal'
  | 'kpi_global'
  | 'configuracoes'
  | 'auditoria';

interface AppShellProps {
  activeTab: NavTabKey;
  onSelectTab: (tab: NavTabKey) => void;
  brandName: string;
  tenantSlug: string;
  user: AuthenticatedUser;
  can: (screen: ScreenKey, action: PermissionAction) => boolean;
  breachedCount: number;
  totalTickets: number;
  unreadNotifications: number;
  error: string | null;
  onRetry: () => void;
  toast: string | null;
  flushContent?: boolean;
  onOpenCommandBar: () => void;
  onOpenChangePassword: () => void;
  onLogout: () => void;
  children: ReactNode;
}

export const TAB_TITLES: Record<NavTabKey, string> = {
  monitor_sla: 'Monitor de SLA',
  chamados: 'Central de Chamados',
  filas: 'Filas & Matriz de SLA',
  funcionarios: 'Funcionários',
  kpi_pessoal: 'Meus KPIs',
  kpi_global: 'KPIs Globais',
  configuracoes: 'Configurações',
  auditoria: 'Alertas & Auditoria',
};

interface NavItemDef {
  key: NavTabKey;
  label: string;
  icon: ReactNode;
  visible: boolean;
  badge?: { count: number; tone: 'breached' | 'cobalt'; title?: string };
}

function SidebarSection({
  title,
  items,
  activeTab,
  onSelectTab,
}: {
  title: string;
  items: NavItemDef[];
  activeTab: NavTabKey;
  onSelectTab: (tab: NavTabKey) => void;
}) {
  const visibleItems = items.filter((item) => item.visible);
  if (visibleItems.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div className="pd-nav-label">{title}</div>
      {visibleItems.map((item) => (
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
    </div>
  );
}

export function AppShell({
  activeTab,
  onSelectTab,
  brandName,
  tenantSlug,
  user,
  can,
  breachedCount,
  totalTickets,
  unreadNotifications,
  error,
  onRetry,
  toast,
  flushContent = false,
  onOpenCommandBar,
  onOpenChangePassword,
  onLogout,
  children,
}: AppShellProps) {
  const opsItems: NavItemDef[] = [
    {
      key: 'monitor_sla',
      label: 'Monitor de SLA',
      icon: <Activity size={15} />,
      visible: can('monitor_sla', 'view'),
      badge:
        breachedCount > 0
          ? { count: breachedCount, tone: 'breached', title: 'Chamados com SLA estourado' }
          : undefined,
    },
    {
      key: 'chamados',
      label: 'Chamados',
      icon: <Inbox size={15} />,
      visible: can('chamados', 'view'),
      badge: { count: totalTickets, tone: 'cobalt' },
    },
    {
      key: 'filas',
      label: 'Filas & SLA',
      icon: <Layers size={15} />,
      visible: can('filas', 'view'),
    },
    {
      key: 'funcionarios',
      label: 'Funcionários',
      icon: <Users size={15} />,
      visible: can('funcionarios', 'view'),
    },
  ];

  const insightsItems: NavItemDef[] = [
    {
      key: 'kpi_pessoal',
      label: 'Meus KPIs',
      icon: <TrendingUp size={15} />,
      visible: can('kpi_pessoal', 'view'),
    },
    {
      key: 'kpi_global',
      label: 'KPIs Globais',
      icon: <BarChart3 size={15} />,
      visible: can('kpi_global', 'view'),
    },
  ];

  const adminItems: NavItemDef[] = [
    {
      key: 'configuracoes',
      label: 'Configurações',
      icon: <Settings size={15} />,
      visible: can('configuracoes', 'view') || can('perfis', 'view'),
    },
    {
      key: 'auditoria',
      label: 'Alertas & Log',
      icon: <Bell size={15} />,
      visible: can('auditoria', 'view'),
      badge:
        unreadNotifications > 0
          ? { count: unreadNotifications, tone: 'breached' }
          : undefined,
    },
  ];

  return (
    <div className="pd-shell">
      <aside className="pd-sidebar">
        <div className="pd-brand">
          <div className="pd-brand-mark">
            <Terminal size={15} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              className="pd-brand-name"
              style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
            >
              {brandName}
            </div>
            <div className="pd-brand-sub mono">{tenantSlug}</div>
          </div>
        </div>

        <nav className="pd-nav" aria-label="Navegação principal" style={{ gap: 12 }}>
          <SidebarSection
            title="Operação"
            items={opsItems}
            activeTab={activeTab}
            onSelectTab={onSelectTab}
          />
          <SidebarSection
            title="Indicadores"
            items={insightsItems}
            activeTab={activeTab}
            onSelectTab={onSelectTab}
          />
          <SidebarSection
            title="Administração"
            items={adminItems}
            activeTab={activeTab}
            onSelectTab={onSelectTab}
          />
        </nav>

        <div className="pd-sidebar-footer">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user.name}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Badge variant={user.isSystemAdmin ? 'cobalt' : 'neutral'}>{user.perfilNome}</Badge>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={onOpenChangePassword}
              style={{ flex: 1 }}
              title="Trocar senha"
            >
              <KeyRound size={12} />
              Senha
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              title="Sair da conta"
              aria-label="Sair"
            >
              <LogOut size={13} />
              Sair
            </Button>
          </div>
        </div>
      </aside>

      <div className="pd-workspace">
        <header className="pd-topbar">
          <div className="pd-topbar-title">
            <span>{TAB_TITLES[activeTab]}</span>
            {breachedCount > 0 && can('monitor_sla', 'view') && (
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

        {error && (
          <div style={{ padding: '12px 20px 0' }}>
            <div className="pd-error-banner" role="alert">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <AlertCircle size={15} />
                {error}
              </span>
              <Button variant="secondary" size="sm" onClick={onRetry}>
                <RefreshCw size={12} />
                Tentar novamente
              </Button>
            </div>
          </div>
        )}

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

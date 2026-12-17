import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Inbox,
  Layers,
  Search,
  Settings,
  Ticket,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Chamado, PermissionAction, ScreenKey } from '../../types';
import { formatMinutesCompact, SLA_COLOR_MAP } from '../../utils/formatters';
import { NavTabKey } from './AppShell';

interface CommandBarProps {
  open: boolean;
  chamados: Chamado[];
  can: (screen: ScreenKey, action: PermissionAction) => boolean;
  onClose: () => void;
  onNavigate: (tab: NavTabKey) => void;
  onSelectTicket: (ticketId: string) => void;
}

interface CommandEntry {
  id: string;
  group: 'view' | 'ticket';
  label: string;
  sublabel: string;
  monoTag?: string;
  slaColor?: string;
  action: () => void;
}

const VIEW_ENTRIES: Array<{
  key: NavTabKey;
  label: string;
  sublabel: string;
  check: (can: (screen: ScreenKey, action: PermissionAction) => boolean) => boolean;
}> = [
  {
    key: 'monitor_sla',
    label: 'Monitor de SLA',
    sublabel: 'Métricas, radar de risco e alertas',
    check: (can) => can('monitor_sla', 'view'),
  },
  {
    key: 'chamados',
    label: 'Chamados',
    sublabel: 'Workbench Master-Detail e tabela modular',
    check: (can) => can('chamados', 'view'),
  },
  {
    key: 'filas',
    label: 'Filas & SLA',
    sublabel: 'Matriz de tempos por fila de suporte',
    check: (can) => can('filas', 'view'),
  },
  {
    key: 'funcionarios',
    label: 'Funcionários',
    sublabel: 'Equipe, perfis e estatísticas de atendimento',
    check: (can) => can('funcionarios', 'view'),
  },
  {
    key: 'kpi_pessoal',
    label: 'Meus KPIs',
    sublabel: 'Desempenho individual e chamados urgentes',
    check: (can) => can('kpi_pessoal', 'view'),
  },
  {
    key: 'kpi_global',
    label: 'KPIs Globais',
    sublabel: 'Indicadores da organização e ranking da equipe',
    check: (can) => can('kpi_global', 'view'),
  },
  {
    key: 'configuracoes',
    label: 'Configurações',
    sublabel: 'Perfis RBAC, cores white-label e tabelas modulares',
    check: (can) => can('configuracoes', 'view') || can('perfis', 'view'),
  },
  {
    key: 'auditoria',
    label: 'Alertas & Auditoria',
    sublabel: 'Notificações de SLA e trilha imutável de eventos',
    check: (can) => can('auditoria', 'view'),
  },
];

function renderViewIcon(key: string) {
  if (key === 'view-monitor_sla') return <Activity size={14} />;
  if (key === 'view-chamados') return <Inbox size={14} />;
  if (key === 'view-filas') return <Layers size={14} />;
  if (key === 'view-funcionarios') return <Users size={14} />;
  if (key === 'view-kpi_pessoal') return <TrendingUp size={14} />;
  if (key === 'view-kpi_global') return <BarChart3 size={14} />;
  if (key === 'view-configuracoes') return <Settings size={14} />;
  if (key === 'view-auditoria') return <Bell size={14} />;
  return <Ticket size={14} />;
}

export function CommandBar({
  open,
  chamados,
  can,
  onClose,
  onNavigate,
  onSelectTicket,
}: CommandBarProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    window.setTimeout(() => inputRef.current?.focus(), 10);
  }, [open]);

  const items = useMemo<CommandEntry[]>(() => {
    const q = query.trim().toLowerCase();

    const views: CommandEntry[] = VIEW_ENTRIES.filter(
      (v) =>
        v.check(can) &&
        (!q || v.label.toLowerCase().includes(q) || v.sublabel.toLowerCase().includes(q)),
    ).map((v) => ({
      id: `view-${v.key}`,
      group: 'view',
      label: v.label,
      sublabel: v.sublabel,
      action: () => {
        onNavigate(v.key);
        onClose();
      },
    }));

    const tickets: CommandEntry[] = can('chamados', 'view')
      ? chamados
          .filter((c) => {
            if (!q) return true;
            return (
              c.protocolo.toLowerCase().includes(q) ||
              c.titulo.toLowerCase().includes(q) ||
              (c.fila_nome ?? '').toLowerCase().includes(q) ||
              c.solicitante_nome.toLowerCase().includes(q)
            );
          })
          .slice(0, 8)
          .map((c) => ({
            id: c.id,
            group: 'ticket',
            label: c.titulo,
            sublabel: `${c.fila_nome ?? 'Geral'} · ${c.solicitante_nome}`,
            monoTag: `${c.protocolo} · ${formatMinutesCompact(c.sla_remaining_minutes)}`,
            slaColor: SLA_COLOR_MAP[c.sla_status],
            action: () => {
              onSelectTicket(c.id);
              onClose();
            },
          }))
      : [];

    return [...tickets, ...views];
  }, [can, chamados, onClose, onNavigate, onSelectTicket, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length === 0 ? 0 : (prev + 1) % items.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          items.length === 0 ? 0 : (prev - 1 + items.length) % items.length,
        );
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].action();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, items, onClose, open]);

  if (!open) return null;

  return (
    <div className="pd-cmd-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="pd-cmd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pd-cmd-input-row">
          <Search size={15} color="var(--text-muted)" />
          <input
            ref={inputRef}
            className="pd-cmd-input"
            placeholder="Ir para chamado (PD-2026-...) ou tela operacional..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="pd-kbd">ESC</span>
        </div>

        <div className="pd-cmd-list">
          {items.length === 0 ? (
            <div className="text-muted" style={{ padding: '20px 12px', textAlign: 'center' }}>
              Nenhum chamado ou comando encontrado para &ldquo;{query}&rdquo;.
            </div>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`pd-cmd-item ${idx === activeIndex ? 'active' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={item.action}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <span style={{ color: 'var(--text-muted)', display: 'flex' }}>
                    {renderViewIcon(item.id)}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 500,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.label}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                      {item.sublabel}
                    </div>
                  </div>
                </div>
                {item.monoTag && (
                  <span
                    className="mono"
                    style={{
                      fontSize: '0.71rem',
                      color: item.slaColor ?? 'var(--text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    {item.monoTag}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

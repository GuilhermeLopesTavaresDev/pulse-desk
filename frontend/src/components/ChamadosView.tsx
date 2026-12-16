import { useState } from 'react';
import { Inbox, Plus, Search } from 'lucide-react';
import { TicketFilters } from '../hooks/usePulseDesk';
import {
  Chamado,
  ChamadoPrioridade,
  ChamadoStatus,
  Comentario,
  Fila,
} from '../types';
import {
  formatMinutesCompact,
  PRIORITY_DOT_COLORS,
  SLA_COLOR_MAP,
  STATUS_LABELS,
} from '../utils/formatters';
import { NewTicketDrawer } from './NewTicketDrawer';
import { TicketInspector } from './TicketInspector';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';

interface ChamadosViewProps {
  chamados: Chamado[];
  filas: Fila[];
  selectedChamado: Chamado | null;
  comentarios: Comentario[];
  filters: TicketFilters;
  onFiltersChange: (next: TicketFilters) => void;
  onSelectChamado: (chamado: Chamado) => void;
  onCreateChamado: (payload: {
    titulo: string;
    descricao: string;
    filaId: string;
    prioridade: ChamadoPrioridade;
    solicitanteNome: string;
    solicitanteEmail: string;
  }) => Promise<void>;
  onTransitionStatus: (id: string, status: ChamadoStatus) => Promise<void>;
  onAssign: (id: string, responsavelNome: string) => Promise<void>;
  onAddComentario: (
    id: string,
    payload: { autorNome: string; conteudo: string; interno: boolean },
  ) => Promise<void>;
}

export function ChamadosView({
  chamados,
  filas,
  selectedChamado,
  comentarios,
  filters,
  onFiltersChange,
  onSelectChamado,
  onCreateChamado,
  onTransitionStatus,
  onAssign,
  onAddComentario,
}: ChamadosViewProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="pd-workbench">
      <section className="pd-list-pane" aria-label="Lista de chamados">
        <div className="pd-list-filters">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
              Fila ({chamados.length})
            </span>
            <Button variant="primary" size="sm" onClick={() => setDrawerOpen(true)}>
              <Plus size={13} />
              Novo Chamado
            </Button>
          </div>

          <div style={{ position: 'relative' }}>
            <Search
              size={13}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              className="pd-input"
              style={{ paddingLeft: 28 }}
              placeholder="Filtrar protocolo, título ou solicitante..."
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <select
              className="pd-select"
              value={filters.status}
              onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
              aria-label="Filtrar por status"
            >
              <option value="">Todos status</option>
              <option value="aberto">Aberto</option>
              <option value="em_andamento">Em Andamento</option>
              <option value="aguardando_cliente">Aguardando</option>
              <option value="resolvido">Resolvido</option>
              <option value="fechado">Fechado</option>
            </select>

            <select
              className="pd-select"
              value={filters.filaId}
              onChange={(e) => onFiltersChange({ ...filters, filaId: e.target.value })}
              aria-label="Filtrar por fila"
            >
              <option value="">Todas filas</option>
              {filas.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pd-list-scroll">
          {chamados.length === 0 ? (
            <EmptyState
              icon={<Inbox size={16} />}
              title="Nenhum chamado encontrado"
              description="Ajuste os filtros aplicados ou abra um novo chamado."
            />
          ) : (
            chamados.map((ticket) => {
              const isSelected = selectedChamado?.id === ticket.id;
              return (
                <button
                  key={ticket.id}
                  type="button"
                  className={`pd-ticket-row ${isSelected ? 'selected' : ''}`}
                  onClick={() => onSelectChamado(ticket)}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <span
                        className="pd-priority-dot"
                        style={{ backgroundColor: PRIORITY_DOT_COLORS[ticket.prioridade] }}
                      />
                      <span className="mono text-secondary" style={{ fontSize: '0.74rem' }}>
                        {ticket.protocolo}
                      </span>
                    </div>
                    <span
                      className="mono"
                      style={{
                        fontSize: '0.73rem',
                        fontWeight: 500,
                        color: SLA_COLOR_MAP[ticket.sla_status],
                      }}
                    >
                      {formatMinutesCompact(ticket.sla_remaining_minutes)}
                    </span>
                  </div>

                  <div
                    style={{
                      fontSize: '0.83rem',
                      fontWeight: 500,
                      color: 'var(--text-primary)',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {ticket.titulo}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Badge variant="neutral">{ticket.fila_nome ?? 'Geral'}</Badge>
                      <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                        {STATUS_LABELS[ticket.status]}
                      </span>
                    </div>
                    <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                      {ticket.responsavel_nome ?? 'Sem dono'}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {selectedChamado ? (
        <TicketInspector
          chamado={selectedChamado}
          comentarios={comentarios}
          onTransitionStatus={onTransitionStatus}
          onAssign={onAssign}
          onAddComentario={onAddComentario}
        />
      ) : (
        <div className="pd-inspector-pane" style={{ justifyContent: 'center' }}>
          <EmptyState
            icon={<Inbox size={18} />}
            title="Selecione um chamado"
            description="Escolha um item na fila à esquerda para inspecionar o SLA, transicionar estados ou responder."
            action={
              <Button variant="primary" size="sm" onClick={() => setDrawerOpen(true)}>
                <Plus size={13} />
                Novo Chamado
              </Button>
            }
          />
        </div>
      )}

      <NewTicketDrawer
        open={drawerOpen}
        filas={filas}
        onClose={() => setDrawerOpen(false)}
        onCreateChamado={onCreateChamado}
      />
    </div>
  );
}

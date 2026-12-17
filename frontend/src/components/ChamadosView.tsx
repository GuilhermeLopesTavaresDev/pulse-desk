import { useMemo, useState } from 'react';
import { Columns2, Inbox, Plus, Search, Table2 } from 'lucide-react';
import { TicketFilters } from '../hooks/usePulseDesk';
import {
  Chamado,
  ChamadoPrioridade,
  ChamadoStatus,
  Comentario,
  Fila,
  FuncionarioOption,
  TableColumnConfig,
  TableConfigPayload,
  TableKey,
} from '../types';
import {
  formatMinutesCompact,
  formatTimestampShort,
  PRIORITY_DOT_COLORS,
  PRIORITY_LABELS,
  SLA_COLOR_MAP,
  STATUS_LABELS,
} from '../utils/formatters';
import { EditTicketDrawer } from './EditTicketDrawer';
import { NewTicketDrawer } from './NewTicketDrawer';
import { TicketInspector } from './TicketInspector';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';
import { ModularColumnDef, ModularDataTable } from './ui/ModularDataTable';

interface ChamadosViewProps {
  chamados: Chamado[];
  filas: Fila[];
  funcionarioOptions: FuncionarioOption[];
  currentUserName: string;
  selectedChamado: Chamado | null;
  comentarios: Comentario[];
  filters: TicketFilters;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  tableConfig?: TableConfigPayload | null;
  onSaveTableConfig: (tableKey: TableKey, columns: TableColumnConfig[]) => Promise<void>;
  onResetTableConfig: (tableKey: TableKey) => Promise<void>;
  onFiltersChange: (next: TicketFilters) => void;
  onSelectChamado: (chamado: Chamado) => void;
  onGoToFilas: () => void;
  onCreateChamado: (payload: {
    titulo: string;
    descricao: string;
    filaId: string;
    prioridade: ChamadoPrioridade;
    solicitanteNome: string;
    solicitanteEmail: string;
  }) => Promise<void>;
  onUpdateChamado: (
    id: string,
    payload: {
      titulo: string;
      descricao: string;
      filaId: string;
      prioridade: ChamadoPrioridade;
      solicitanteNome: string;
      solicitanteEmail: string;
    },
  ) => Promise<void>;
  onDeleteChamado: (id: string) => Promise<void>;
  onTransitionStatus: (id: string, status: ChamadoStatus) => Promise<void>;
  onAssign: (
    id: string,
    payload: { responsavelId?: string | null; responsavelNome: string },
  ) => Promise<void>;
  onAddComentario: (id: string, payload: { conteudo: string; interno: boolean }) => Promise<void>;
}

export function ChamadosView({
  chamados,
  filas,
  funcionarioOptions,
  currentUserName,
  selectedChamado,
  comentarios,
  filters,
  canCreate,
  canEdit,
  canDelete,
  tableConfig,
  onSaveTableConfig,
  onResetTableConfig,
  onFiltersChange,
  onSelectChamado,
  onGoToFilas,
  onCreateChamado,
  onUpdateChamado,
  onDeleteChamado,
  onTransitionStatus,
  onAssign,
  onAddComentario,
}: ChamadosViewProps) {
  const [viewMode, setViewMode] = useState<'workbench' | 'table'>('workbench');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);

  const tableColumns = useMemo<ModularColumnDef<Chamado>[]>(
    () => [
      {
        key: 'protocolo',
        label: 'Protocolo',
        defaultVisible: true,
        render: (c) => <span className="mono text-secondary">{c.protocolo}</span>,
        csvValue: (c) => c.protocolo,
      },
      {
        key: 'titulo',
        label: 'Título',
        defaultVisible: true,
        render: (c) => <strong style={{ fontWeight: 500 }}>{c.titulo}</strong>,
        csvValue: (c) => c.titulo,
      },
      {
        key: 'fila_nome',
        label: 'Fila',
        defaultVisible: true,
        render: (c) => <Badge variant="neutral">{c.fila_nome ?? 'Geral'}</Badge>,
        csvValue: (c) => c.fila_nome ?? 'Geral',
      },
      {
        key: 'prioridade',
        label: 'Prioridade',
        defaultVisible: true,
        render: (c) => (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span
              className="pd-priority-dot"
              style={{ backgroundColor: PRIORITY_DOT_COLORS[c.prioridade] }}
            />
            {PRIORITY_LABELS[c.prioridade]}
          </span>
        ),
        csvValue: (c) => PRIORITY_LABELS[c.prioridade],
      },
      {
        key: 'status',
        label: 'Status',
        defaultVisible: true,
        render: (c) => <Badge variant="cobalt">{STATUS_LABELS[c.status]}</Badge>,
        csvValue: (c) => STATUS_LABELS[c.status],
      },
      {
        key: 'sla',
        label: 'SLA Restante',
        defaultVisible: true,
        align: 'right',
        render: (c) => (
          <span className="mono" style={{ color: SLA_COLOR_MAP[c.sla_status], fontWeight: 500 }}>
            {formatMinutesCompact(c.sla_remaining_minutes)}
          </span>
        ),
        csvValue: (c) => formatMinutesCompact(c.sla_remaining_minutes),
      },
      {
        key: 'responsavel_nome',
        label: 'Responsável',
        defaultVisible: true,
        render: (c) => c.responsavel_nome ?? <span className="text-muted">Sem dono</span>,
        csvValue: (c) => c.responsavel_nome ?? 'Sem dono',
      },
      {
        key: 'solicitante_nome',
        label: 'Solicitante',
        defaultVisible: false,
        render: (c) => c.solicitante_nome,
        csvValue: (c) => c.solicitante_nome,
      },
      {
        key: 'created_at',
        label: 'Aberto em',
        defaultVisible: false,
        render: (c) => (
          <span className="mono text-muted">{formatTimestampShort(c.created_at)}</span>
        ),
        csvValue: (c) => formatTimestampShort(c.created_at),
      },
    ],
    [],
  );

  const modeToggle = (
    <div style={{ display: 'inline-flex', gap: 4 }}>
      <Button
        variant={viewMode === 'workbench' ? 'primary' : 'secondary'}
        size="sm"
        onClick={() => setViewMode('workbench')}
        title="Modo Master-Detail"
      >
        <Columns2 size={13} />
        Workbench
      </Button>
      <Button
        variant={viewMode === 'table' ? 'primary' : 'secondary'}
        size="sm"
        onClick={() => setViewMode('table')}
        title="Modo Tabela Modular"
      >
        <Table2 size={13} />
        Tabela
      </Button>
    </div>
  );

  return (
    <>
      {viewMode === 'table' ? (
        <div style={{ padding: 20, overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: 1 }}>
              <input
                className="pd-input"
                style={{ maxWidth: 280 }}
                placeholder="Filtrar protocolo, título ou solicitante..."
                value={filters.search}
                onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              />
              <select
                className="pd-select"
                style={{ maxWidth: 160 }}
                value={filters.status}
                onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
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
                style={{ maxWidth: 180 }}
                value={filters.filaId}
                onChange={(e) => onFiltersChange({ ...filters, filaId: e.target.value })}
              >
                <option value="">Todas filas</option>
                {filas.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nome}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {modeToggle}
              {canCreate && (
                <Button variant="primary" size="sm" onClick={() => setDrawerOpen(true)}>
                  <Plus size={13} />
                  Novo Chamado
                </Button>
              )}
            </div>
          </div>

          <ModularDataTable
            tableKey="chamados"
            title={`Chamados (${chamados.length})`}
            columns={tableColumns}
            rows={chamados}
            savedConfig={tableConfig}
            onSaveConfig={onSaveTableConfig}
            onResetConfig={onResetTableConfig}
            selectedRowId={selectedChamado?.id}
            onRowClick={(ticket) => {
              onSelectChamado(ticket);
              setViewMode('workbench');
            }}
            emptyState={
              <EmptyState
                icon={<Inbox size={18} />}
                title="Nenhum chamado encontrado"
                description="Ajuste os filtros aplicados ou abra o primeiro chamado da organização."
                action={
                  canCreate ? (
                    <Button variant="primary" size="sm" onClick={() => setDrawerOpen(true)}>
                      <Plus size={13} />
                      Novo Chamado
                    </Button>
                  ) : undefined
                }
              />
            }
          />
        </div>
      ) : (
        <div className="pd-workbench">
          <section className="pd-list-pane" aria-label="Lista de chamados">
            <div className="pd-list-filters">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                  Fila ({chamados.length})
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setViewMode('table')}
                    title="Alternar para Tabela Modular"
                  >
                    <Table2 size={13} />
                  </Button>
                  {canCreate && (
                    <Button variant="primary" size="sm" onClick={() => setDrawerOpen(true)}>
                      <Plus size={13} />
                      Novo
                    </Button>
                  )}
                </div>
              </div>

              <div style={{ position: 'relative' }}>
                <Search
                  size={13}
                  color="var(--text-muted)"
                  style={{
                    position: 'absolute',
                    left: 9,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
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
              funcionarioOptions={funcionarioOptions}
              currentUserName={currentUserName}
              canEdit={canEdit}
              canDelete={canDelete}
              onEditClick={() => setEditDrawerOpen(true)}
              onDelete={onDeleteChamado}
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
                  canCreate ? (
                    <Button variant="primary" size="sm" onClick={() => setDrawerOpen(true)}>
                      <Plus size={13} />
                      Novo Chamado
                    </Button>
                  ) : undefined
                }
              />
            </div>
          )}
        </div>
      )}

      <NewTicketDrawer
        open={drawerOpen}
        filas={filas}
        onClose={() => setDrawerOpen(false)}
        onGoToFilas={onGoToFilas}
        onCreateChamado={onCreateChamado}
      />

      <EditTicketDrawer
        open={editDrawerOpen}
        chamado={selectedChamado}
        filas={filas}
        onClose={() => setEditDrawerOpen(false)}
        onSave={onUpdateChamado}
      />
    </>
  );
}

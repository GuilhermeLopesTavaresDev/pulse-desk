import { FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  Edit3,
  Layers,
  LayoutGrid,
  Plus,
  Save,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { Fila, TableColumnConfig, TableConfigPayload, TableKey } from '../types';
import { formatSlaMatrixValue } from '../utils/formatters';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Drawer } from './ui/Drawer';
import { EmptyState } from './ui/EmptyState';
import { ModularColumnDef, ModularDataTable } from './ui/ModularDataTable';

interface FilasViewProps {
  filas: Fila[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  tableConfig?: TableConfigPayload | null;
  onSaveTableConfig: (tableKey: TableKey, columns: TableColumnConfig[]) => Promise<void>;
  onResetTableConfig: (tableKey: TableKey) => Promise<void>;
  onCreateFila: (payload: {
    nome: string;
    descricao: string;
    sla_critica_min: number;
    sla_alta_min: number;
    sla_media_min: number;
    sla_baixa_min: number;
  }) => Promise<void>;
  onUpdateFila: (
    id: string,
    payload: Partial<{
      nome: string;
      descricao: string;
      sla_critica_min: number;
      sla_alta_min: number;
      sla_media_min: number;
      sla_baixa_min: number;
      ativa: boolean;
    }>,
  ) => Promise<void>;
  onDeleteFila: (id: string) => Promise<void>;
}

interface SlaDraft {
  sla_critica_min: number;
  sla_alta_min: number;
  sla_media_min: number;
  sla_baixa_min: number;
}

const MATRIX_ITEMS: Array<{ key: keyof SlaDraft; label: string; color: string }> = [
  { key: 'sla_critica_min', label: 'Crítica', color: 'var(--sla-breached)' },
  { key: 'sla_alta_min', label: 'Alta', color: 'var(--sla-risk)' },
  { key: 'sla_media_min', label: 'Média', color: 'var(--accent-cobalt)' },
  { key: 'sla_baixa_min', label: 'Baixa', color: 'var(--text-secondary)' },
];

export function FilasView({
  filas,
  canCreate,
  canEdit,
  canDelete,
  tableConfig,
  onSaveTableConfig,
  onResetTableConfig,
  onCreateFila,
  onUpdateFila,
  onDeleteFila,
}: FilasViewProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [newRules, setNewRules] = useState<SlaDraft>({
    sla_critica_min: 30,
    sla_alta_min: 120,
    sla_media_min: 480,
    sla_baixa_min: 1440,
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRules, setEditRules] = useState<SlaDraft>({
    sla_critica_min: 30,
    sla_alta_min: 120,
    sla_media_min: 480,
    sla_baixa_min: 1440,
  });

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      await onCreateFila({ nome, descricao, ...newRules });
      setNome('');
      setDescricao('');
      setDrawerOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro ao criar fila.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveEdit(id: string) {
    await onUpdateFila(id, editRules);
    setEditingId(null);
  }

  async function handleDelete(fila: Fila) {
    if (!window.confirm(`Excluir a fila "${fila.nome}"?`)) return;
    await onDeleteFila(fila.id);
  }

  const columns = useMemo<ModularColumnDef<Fila>[]>(
    () => [
      {
        key: 'nome',
        label: 'Nome',
        defaultVisible: true,
        render: (f) => <strong style={{ fontWeight: 500 }}>{f.nome}</strong>,
        csvValue: (f) => f.nome,
      },
      {
        key: 'slug',
        label: 'Slug',
        defaultVisible: true,
        render: (f) => <Badge variant="neutral" mono>{f.slug}</Badge>,
        csvValue: (f) => f.slug,
      },
      {
        key: 'sla_critica_min',
        label: 'SLA Crítica',
        defaultVisible: true,
        align: 'right',
        render: (f) => <span className="mono">{formatSlaMatrixValue(f.sla_critica_min)}</span>,
        csvValue: (f) => f.sla_critica_min,
      },
      {
        key: 'sla_alta_min',
        label: 'SLA Alta',
        defaultVisible: true,
        align: 'right',
        render: (f) => <span className="mono">{formatSlaMatrixValue(f.sla_alta_min)}</span>,
        csvValue: (f) => f.sla_alta_min,
      },
      {
        key: 'sla_media_min',
        label: 'SLA Média',
        defaultVisible: true,
        align: 'right',
        render: (f) => <span className="mono">{formatSlaMatrixValue(f.sla_media_min)}</span>,
        csvValue: (f) => f.sla_media_min,
      },
      {
        key: 'sla_baixa_min',
        label: 'SLA Baixa',
        defaultVisible: true,
        align: 'right',
        render: (f) => <span className="mono">{formatSlaMatrixValue(f.sla_baixa_min)}</span>,
        csvValue: (f) => f.sla_baixa_min,
      },
      {
        key: 'chamados_ativos',
        label: 'Ativos',
        defaultVisible: true,
        align: 'right',
        render: (f) => <Badge variant="cobalt" mono>{f.chamados_ativos ?? 0}</Badge>,
        csvValue: (f) => f.chamados_ativos ?? 0,
      },
      {
        key: 'ativa',
        label: 'Status',
        defaultVisible: true,
        render: (f) => (
          <Badge variant={f.ativa ? 'ok' : 'neutral'}>{f.ativa ? 'Ativa' : 'Inativa'}</Badge>
        ),
        csvValue: (f) => (f.ativa ? 'Ativa' : 'Inativa'),
      },
      {
        key: 'acoes',
        label: 'Ações',
        defaultVisible: true,
        align: 'right',
        render: (f) => (
          <div style={{ display: 'inline-flex', gap: 4 }}>
            {canEdit && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setViewMode('cards');
                  setEditingId(f.id);
                  setEditRules({
                    sla_critica_min: f.sla_critica_min,
                    sla_alta_min: f.sla_alta_min,
                    sla_media_min: f.sla_media_min,
                    sla_baixa_min: f.sla_baixa_min,
                  });
                }}
              >
                <Edit3 size={12} />
              </Button>
            )}
            {canDelete && (
              <Button variant="danger" size="sm" onClick={() => void handleDelete(f)}>
                <Trash2 size={12} />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canDelete, canEdit],
  );

  const emptyBlock = (
    <EmptyState
      icon={<Layers size={18} />}
      title="Nenhuma fila configurada"
      description="Crie a primeira fila de atendimento para definir metas de SLA e abrir chamados."
      action={
        canCreate ? (
          <Button variant="primary" size="sm" onClick={() => setDrawerOpen(true)}>
            <Plus size={13} />
            Nova Fila
          </Button>
        ) : undefined
      }
    />
  );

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
            Filas &amp; Matriz de SLA
          </h1>
          <p className="text-secondary" style={{ margin: '3px 0 0', fontSize: '0.82rem' }}>
            Metas contratuais de resposta e resolução por prioridade operacional.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button
            variant={viewMode === 'cards' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('cards')}
          >
            <LayoutGrid size={13} />
            Cards
          </Button>
          <Button
            variant={viewMode === 'table' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            <Table2 size={13} />
            Tabela
          </Button>
          {canCreate && (
            <Button variant="primary" onClick={() => setDrawerOpen(true)}>
              <Plus size={14} />
              Nova Fila
            </Button>
          )}
        </div>
      </div>

      {viewMode === 'table' ? (
        <ModularDataTable
          tableKey="filas"
          title={`Filas (${filas.length})`}
          columns={columns}
          rows={filas}
          savedConfig={tableConfig}
          onSaveConfig={onSaveTableConfig}
          onResetConfig={onResetTableConfig}
          emptyState={emptyBlock}
        />
      ) : filas.length === 0 ? (
        <div className="pd-panel">{emptyBlock}</div>
      ) : (
        <div className="pd-queue-grid">
          {filas.map((fila) => {
            const isEditing = editingId === fila.id;
            return (
              <article
                key={fila.id}
                className="pd-panel"
                style={{ padding: 'var(--card-pad)', display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Layers size={14} color="var(--accent-cobalt)" />
                      <h2 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 600 }}>{fila.nome}</h2>
                      <Badge variant="neutral" mono>
                        {fila.slug}
                      </Badge>
                    </div>
                    <p
                      className="text-secondary"
                      style={{ margin: '6px 0 0', fontSize: '0.79rem', lineHeight: 1.45 }}
                    >
                      {fila.descricao || 'Sem descrição cadastrada.'}
                    </p>
                  </div>

                  <Badge variant="cobalt" mono>
                    {fila.chamados_ativos ?? 0} ativos
                  </Badge>
                </div>

                <div className="pd-sla-matrix">
                  {MATRIX_ITEMS.map((item) => (
                    <div key={item.key} className="pd-sla-cell">
                      <span style={{ fontSize: '0.69rem', color: item.color, fontWeight: 600 }}>
                        {item.label}
                      </span>
                      {isEditing ? (
                        <input
                          className="pd-input mono"
                          type="number"
                          min={5}
                          style={{ padding: '4px 6px', fontSize: '0.76rem' }}
                          value={editRules[item.key]}
                          onChange={(e) =>
                            setEditRules({ ...editRules, [item.key]: Number(e.target.value) })
                          }
                        />
                      ) : (
                        <span className="mono" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                          {formatSlaMatrixValue(fila[item.key])}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {(canEdit || canDelete) && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: 6,
                      borderTop: '1px solid var(--border-hairline)',
                      paddingTop: 10,
                    }}
                  >
                    {isEditing ? (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                          <X size={13} />
                          Cancelar
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => void handleSaveEdit(fila.id)}
                        >
                          <Save size={13} />
                          Salvar SLA
                        </Button>
                      </>
                    ) : (
                      <>
                        {canEdit && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setEditingId(fila.id);
                              setEditRules({
                                sla_critica_min: fila.sla_critica_min,
                                sla_alta_min: fila.sla_alta_min,
                                sla_media_min: fila.sla_media_min,
                                sla_baixa_min: fila.sla_baixa_min,
                              });
                            }}
                          >
                            <Edit3 size={12} />
                            Editar Matriz
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => void handleDelete(fila)}
                          >
                            <Trash2 size={12} />
                            Excluir
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        title="Nova Fila de Suporte"
        subtitle="Configure os limites de SLA em minutos para cada nível de prioridade."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {formError && (
            <div className="pd-error-banner" role="alert">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <AlertCircle size={14} />
                {formError}
              </span>
            </div>
          )}

          <div className="pd-field">
            <label htmlFor="queue-name">Nome da fila</label>
            <input
              id="queue-name"
              className="pd-input"
              required
              minLength={2}
              placeholder="Ex: Infraestrutura Cloud"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="pd-field">
            <label htmlFor="queue-desc">Escopo operacional</label>
            <textarea
              id="queue-desc"
              className="pd-textarea"
              rows={3}
              placeholder="Descreva os tipos de incidentes roteados para esta fila..."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          <div className="pd-form-grid">
            {MATRIX_ITEMS.map((item) => (
              <div key={item.key} className="pd-field">
                <label htmlFor={`new-${item.key}`}>SLA {item.label} (min)</label>
                <input
                  id={`new-${item.key}`}
                  className="pd-input mono"
                  type="number"
                  min={5}
                  required
                  value={newRules[item.key]}
                  onChange={(e) =>
                    setNewRules({ ...newRules, [item.key]: Number(e.target.value) })
                  }
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
            <Button variant="ghost" onClick={() => setDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Salvando...' : 'Criar Fila'}
            </Button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Edit3, Plus, Trash2, Users } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ModularColumnDef, ModularDataTable } from '../../components/ui/ModularDataTable';
import {
  FuncionarioWithStats,
  PerfilWithPermissoes,
  TableColumnConfig,
  TableConfigPayload,
  TableKey,
} from '../../types';
import { FuncionarioDrawer } from './FuncionarioDrawer';

interface FuncionariosPageProps {
  funcionarios: FuncionarioWithStats[];
  perfis: PerfilWithPermissoes[];
  currentUserId: string;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  tableConfig?: TableConfigPayload | null;
  onSaveTableConfig: (tableKey: TableKey, columns: TableColumnConfig[]) => Promise<void>;
  onResetTableConfig: (tableKey: TableKey) => Promise<void>;
  onCreate: (payload: {
    name: string;
    email: string;
    cargo: string;
    perfil_id: string;
    password: string;
    active: boolean;
  }) => Promise<void>;
  onUpdate: (
    id: string,
    payload: {
      name?: string;
      email?: string;
      cargo?: string;
      perfil_id?: string;
      password?: string;
      active?: boolean;
    },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function FuncionariosPage({
  funcionarios,
  perfis,
  currentUserId,
  canCreate,
  canEdit,
  canDelete,
  tableConfig,
  onSaveTableConfig,
  onResetTableConfig,
  onCreate,
  onUpdate,
  onDelete,
}: FuncionariosPageProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<FuncionarioWithStats | null>(null);

  function openNew() {
    setEditing(null);
    setDrawerOpen(true);
  }

  function openEdit(item: FuncionarioWithStats) {
    setEditing(item);
    setDrawerOpen(true);
  }

  async function handleDelete(item: FuncionarioWithStats) {
    if (!window.confirm(`Excluir o funcionário "${item.name}"?`)) return;
    await onDelete(item.id);
  }

  const columns = useMemo<ModularColumnDef<FuncionarioWithStats>[]>(
    () => [
      {
        key: 'name',
        label: 'Nome',
        defaultVisible: true,
        render: (f) => (
          <div>
            <div style={{ fontWeight: 500 }}>{f.name}</div>
            <div className="mono text-muted" style={{ fontSize: '0.72rem' }}>
              {f.email}
            </div>
          </div>
        ),
        csvValue: (f) => f.name,
      },
      {
        key: 'cargo',
        label: 'Cargo',
        defaultVisible: true,
        render: (f) => f.cargo,
        csvValue: (f) => f.cargo,
      },
      {
        key: 'perfil_nome',
        label: 'Perfil',
        defaultVisible: true,
        render: (f) => (
          <Badge variant={f.is_system_admin ? 'cobalt' : 'neutral'}>{f.perfil_nome}</Badge>
        ),
        csvValue: (f) => f.perfil_nome,
      },
      {
        key: 'active',
        label: 'Status',
        defaultVisible: true,
        render: (f) => (
          <Badge variant={f.active ? 'ok' : 'breached'}>{f.active ? 'Ativo' : 'Inativo'}</Badge>
        ),
        csvValue: (f) => (f.active ? 'Ativo' : 'Inativo'),
      },
      {
        key: 'total_atribuidos',
        label: 'Atribuídos',
        defaultVisible: true,
        align: 'right',
        render: (f) => <span className="mono">{f.total_atribuidos}</span>,
        csvValue: (f) => f.total_atribuidos,
      },
      {
        key: 'em_aberto',
        label: 'Em Aberto',
        defaultVisible: true,
        align: 'right',
        render: (f) => <span className="mono">{f.em_aberto}</span>,
        csvValue: (f) => f.em_aberto,
      },
      {
        key: 'resolvidos',
        label: 'Resolvidos',
        defaultVisible: true,
        align: 'right',
        render: (f) => <span className="mono">{f.resolvidos}</span>,
        csvValue: (f) => f.resolvidos,
      },
      {
        key: 'taxa_sla_pct',
        label: 'Taxa SLA (%)',
        defaultVisible: true,
        align: 'right',
        render: (f) => (
          <Badge variant={f.taxa_sla_pct >= 90 ? 'ok' : f.taxa_sla_pct >= 75 ? 'risk' : 'breached'} mono>
            {f.taxa_sla_pct}%
          </Badge>
        ),
        csvValue: (f) => f.taxa_sla_pct,
      },
      {
        key: 'tempo_medio_resolucao_min',
        label: 'Tempo Médio (min)',
        defaultVisible: true,
        align: 'right',
        render: (f) => <span className="mono">{Math.round(f.tempo_medio_resolucao_min)}m</span>,
        csvValue: (f) => Math.round(f.tempo_medio_resolucao_min),
      },
      {
        key: 'acoes',
        label: 'Ações',
        defaultVisible: true,
        align: 'right',
        render: (f) => (
          <div style={{ display: 'inline-flex', gap: 4 }}>
            {canEdit && (
              <Button variant="secondary" size="sm" onClick={() => openEdit(f)} title="Editar">
                <Edit3 size={12} />
              </Button>
            )}
            {canDelete && f.id !== currentUserId && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => void handleDelete(f)}
                title="Excluir"
              >
                <Trash2 size={12} />
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canDelete, canEdit, currentUserId],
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
            Equipe &amp; Funcionários
          </h1>
          <p className="text-secondary" style={{ margin: '3px 0 0', fontSize: '0.82rem' }}>
            Operadores da organização, perfis de acesso e métricas reais de produtividade e SLA.
          </p>
        </div>

        {canCreate && (
          <Button variant="primary" onClick={openNew}>
            <Plus size={14} />
            Novo Funcionário
          </Button>
        )}
      </div>

      <ModularDataTable
        tableKey="funcionarios"
        title={`Funcionários (${funcionarios.length})`}
        columns={columns}
        rows={funcionarios}
        savedConfig={tableConfig}
        onSaveConfig={onSaveTableConfig}
        onResetConfig={onResetTableConfig}
        emptyState={
          <EmptyState
            icon={<Users size={18} />}
            title="Nenhum funcionário listado"
            description="Cadastre operadores para atribuir chamados e acompanhar indicadores de SLA."
            action={
              canCreate ? (
                <Button variant="primary" size="sm" onClick={openNew}>
                  <Plus size={13} />
                  Novo Funcionário
                </Button>
              ) : undefined
            }
          />
        }
      />

      <FuncionarioDrawer
        open={drawerOpen}
        editing={editing}
        perfis={perfis}
        onClose={() => setDrawerOpen(false)}
        onCreate={onCreate}
        onUpdate={onUpdate}
      />
    </div>
  );
}

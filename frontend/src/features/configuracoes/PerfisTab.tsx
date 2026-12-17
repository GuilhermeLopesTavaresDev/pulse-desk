import { FormEvent, useState } from 'react';
import { AlertCircle, Edit3, Plus, Shield, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Drawer } from '../../components/ui/Drawer';
import {
  ALL_SCREENS,
  PerfilWithPermissoes,
  PermissionAction,
  PermissionMap,
  ScreenKey,
} from '../../types';

interface PerfisTabProps {
  perfis: PerfilWithPermissoes[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onCreate: (payload: {
    nome: string;
    descricao: string;
    permissoes: Partial<PermissionMap>;
  }) => Promise<void>;
  onUpdate: (
    id: string,
    payload: { nome?: string; descricao?: string; permissoes?: Partial<PermissionMap> },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const SCREEN_LABELS: Record<ScreenKey, string> = {
  monitor_sla: 'Monitor de SLA',
  chamados: 'Chamados',
  filas: 'Filas & SLA',
  funcionarios: 'Funcionários',
  kpi_pessoal: 'Meus KPIs',
  kpi_global: 'KPIs Globais',
  perfis: 'Perfis & Acessos',
  configuracoes: 'Configurações',
  auditoria: 'Alertas & Auditoria',
};

const ACTIONS: Array<{ key: PermissionAction; label: string }> = [
  { key: 'view', label: 'Ver' },
  { key: 'create', label: 'Criar' },
  { key: 'edit', label: 'Alterar' },
  { key: 'delete', label: 'Deletar' },
];

function buildBlankPermissions(): PermissionMap {
  const map = {} as PermissionMap;
  for (const s of ALL_SCREENS) {
    map[s] = { view: false, create: false, edit: false, delete: false };
  }
  return map;
}

export function PerfisTab({
  perfis,
  canCreate,
  canEdit,
  canDelete,
  onCreate,
  onUpdate,
  onDelete,
}: PerfisTabProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<PerfilWithPermissoes | null>(null);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [permissoes, setPermissoes] = useState<PermissionMap>(buildBlankPermissions);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setEditing(null);
    setNome('');
    setDescricao('');
    setPermissoes(buildBlankPermissions());
    setError(null);
    setDrawerOpen(true);
  }

  function openEdit(perfil: PerfilWithPermissoes) {
    setEditing(perfil);
    setNome(perfil.nome);
    setDescricao(perfil.descricao);
    setPermissoes(structuredClone(perfil.permissoes));
    setError(null);
    setDrawerOpen(true);
  }

  function togglePerm(screen: ScreenKey, action: PermissionAction) {
    setPermissoes((prev) => ({
      ...prev,
      [screen]: {
        ...prev[screen],
        [action]: !prev[screen][action],
      },
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await onUpdate(editing.id, {
          nome: nome.trim(),
          descricao: descricao.trim(),
          ...(editing.is_system_admin ? {} : { permissoes }),
        });
      } else {
        await onCreate({ nome: nome.trim(), descricao: descricao.trim(), permissoes });
      }
      setDrawerOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar perfil.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(perfil: PerfilWithPermissoes) {
    if (!window.confirm(`Excluir o perfil "${perfil.nome}"?`)) return;
    await onDelete(perfil.id);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div className="text-secondary" style={{ fontSize: '0.82rem' }}>
          Gerencie perfis e permissões granulares (Ver, Criar, Alterar, Deletar) por tela.
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openNew}>
            <Plus size={13} />
            Novo Perfil
          </Button>
        )}
      </div>

      <div className="pd-queue-grid">
        {perfis.map((perfil) => (
          <article
            key={perfil.id}
            className="pd-panel"
            style={{ padding: 'var(--card-pad)', display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Shield size={14} color="var(--accent-cobalt)" />
                  <strong style={{ fontSize: '0.92rem' }}>{perfil.nome}</strong>
                  {perfil.is_system_admin && <Badge variant="cobalt">Sistema</Badge>}
                </div>
                <p className="text-secondary" style={{ margin: '5px 0 0', fontSize: '0.78rem' }}>
                  {perfil.descricao || 'Sem descrição.'}
                </p>
              </div>
              <Badge variant="neutral" mono>
                {perfil.total_usuarios} usuário{perfil.total_usuarios === 1 ? '' : 's'}
              </Badge>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {ALL_SCREENS.filter((s) => perfil.permissoes[s]?.view).map((s) => (
                <Badge key={s} variant="neutral">
                  {SCREEN_LABELS[s]}
                </Badge>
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
                {canEdit && (
                  <Button variant="secondary" size="sm" onClick={() => openEdit(perfil)}>
                    <Edit3 size={12} />
                    Editar Permissões
                  </Button>
                )}
                {canDelete && !perfil.is_system_admin && (
                  <Button variant="danger" size="sm" onClick={() => void handleDelete(perfil)}>
                    <Trash2 size={12} />
                    Excluir
                  </Button>
                )}
              </div>
            )}
          </article>
        ))}
      </div>

      <Drawer
        open={drawerOpen}
        title={editing ? `Editar Perfil: ${editing.nome}` : 'Novo Perfil de Acesso'}
        subtitle="Defina as permissões de cada tela para este perfil."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {error && (
            <div className="pd-error-banner" role="alert">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <AlertCircle size={14} />
                {error}
              </span>
            </div>
          )}

          <div className="pd-field">
            <label htmlFor="perfil-nome">Nome do perfil</label>
            <input
              id="perfil-nome"
              className="pd-input"
              required
              minLength={2}
              placeholder="Ex: Supervisor N2"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="pd-field">
            <label htmlFor="perfil-desc">Descrição</label>
            <textarea
              id="perfil-desc"
              className="pd-textarea"
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          {editing?.is_system_admin ? (
            <div className="pd-callout-warn">
              O perfil de Administrador do Sistema possui acesso irrestrito a todas as telas e ações.
            </div>
          ) : (
            <div className="pd-panel" style={{ overflow: 'hidden' }}>
              <table className="pd-table">
                <thead>
                  <tr>
                    <th>Tela</th>
                    {ACTIONS.map((a) => (
                      <th key={a.key} style={{ textAlign: 'center' }}>
                        {a.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ALL_SCREENS.map((screen) => (
                    <tr key={screen}>
                      <td style={{ fontSize: '0.78rem', fontWeight: 500 }}>
                        {SCREEN_LABELS[screen]}
                      </td>
                      {ACTIONS.map((a) => (
                        <td key={a.key} style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={Boolean(permissoes[screen]?.[a.key])}
                            onChange={() => togglePerm(screen, a.key)}
                            aria-label={`${SCREEN_LABELS[screen]} - ${a.label}`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
            <Button variant="ghost" onClick={() => setDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Salvando...' : editing ? 'Salvar Perfil' : 'Criar Perfil'}
            </Button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}

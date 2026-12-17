import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { FuncionarioWithStats, PerfilWithPermissoes } from '../../types';
import { Button } from '../../components/ui/Button';
import { Drawer } from '../../components/ui/Drawer';

interface FuncionarioDrawerProps {
  open: boolean;
  editing: FuncionarioWithStats | null;
  perfis: PerfilWithPermissoes[];
  onClose: () => void;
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
}

export function FuncionarioDrawer({
  open,
  editing,
  perfis,
  onClose,
  onCreate,
  onUpdate,
}: FuncionarioDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cargo, setCargo] = useState('Analista de Suporte');
  const [perfilId, setPerfilId] = useState('');
  const [password, setPassword] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editing) {
      setName(editing.name);
      setEmail(editing.email);
      setCargo(editing.cargo);
      setPerfilId(editing.perfil_id);
      setPassword('');
      setActive(editing.active);
    } else {
      setName('');
      setEmail('');
      setCargo('Analista de Suporte');
      setPerfilId(perfis[0]?.id ?? '');
      setPassword('');
      setActive(true);
    }
  }, [editing, open, perfis]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (editing) {
        await onUpdate(editing.id, {
          name: name.trim(),
          email: email.trim(),
          cargo: cargo.trim(),
          perfil_id: perfilId || undefined,
          active,
          ...(password.trim() ? { password } : {}),
        });
      } else {
        await onCreate({
          name: name.trim(),
          email: email.trim(),
          cargo: cargo.trim(),
          perfil_id: perfilId || perfis[0]?.id || '',
          password,
          active,
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar funcionário.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      title={editing ? `Editar ${editing.name}` : 'Novo Funcionário'}
      subtitle={
        editing
          ? 'Atualize dados cadastrais, perfil de acesso ou redefina a senha.'
          : 'Cadastre um novo operador vinculado a um perfil de permissões.'
      }
      onClose={onClose}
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
          <label htmlFor="func-name">Nome completo</label>
          <input
            id="func-name"
            className="pd-input"
            required
            minLength={2}
            placeholder="Ex: Marina Costa"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="pd-field">
          <label htmlFor="func-email">E-mail corporativo</label>
          <input
            id="func-email"
            type="email"
            className="pd-input"
            required
            placeholder="marina@empresa.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="pd-form-grid">
          <div className="pd-field">
            <label htmlFor="func-cargo">Cargo</label>
            <input
              id="func-cargo"
              className="pd-input"
              required
              minLength={2}
              placeholder="Ex: Engenheira SRE"
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
            />
          </div>

          <div className="pd-field">
            <label htmlFor="func-perfil">Perfil de acesso</label>
            <select
              id="func-perfil"
              className="pd-select"
              required
              value={perfilId}
              onChange={(e) => setPerfilId(e.target.value)}
            >
              {perfis.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pd-field">
          <label htmlFor="func-pass">
            {editing ? 'Nova senha (deixe em branco para manter)' : 'Senha inicial (mínimo 6 caracteres)'}
          </label>
          <input
            id="func-pass"
            type="password"
            className="pd-input"
            required={!editing}
            minLength={6}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          Funcionário ativo (pode autenticar e receber chamados)
        </label>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={saving || perfis.length === 0}>
            {saving ? 'Salvando...' : editing ? 'Salvar Alterações' : 'Cadastrar Funcionário'}
          </Button>
        </div>
      </form>
    </Drawer>
  );
}

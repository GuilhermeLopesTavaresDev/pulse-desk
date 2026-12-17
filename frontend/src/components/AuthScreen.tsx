import { FormEvent, useState } from 'react';
import { AlertCircle, Building2, LogIn, Terminal } from 'lucide-react';
import { TenantSelectionResponse } from '../types';
import { Button } from './ui/Button';

interface AuthScreenProps {
  onLogin: (payload: {
    email: string;
    password: string;
    tenantSlug?: string;
  }) => Promise<TenantSelectionResponse | null>;
  onRegisterTenant: (payload: {
    empresaNome: string;
    adminNome: string;
    cargo?: string;
    email: string;
    password: string;
  }) => Promise<void>;
}

export function AuthScreen({ onLogin, onRegisterTenant }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [tenantOptions, setTenantOptions] = useState<Array<{ slug: string; nome: string }>>([]);
  const [selectedSlug, setSelectedSlug] = useState('');

  // Register state
  const [empresaNome, setEmpresaNome] = useState('');
  const [adminNome, setAdminNome] = useState('');
  const [cargo, setCargo] = useState('Administrador');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  function switchMode(next: 'login' | 'register') {
    setMode(next);
    setError(null);
    setTenantOptions([]);
    setSelectedSlug('');
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const selection = await onLogin({
        email: loginEmail.trim(),
        password: loginPassword,
        ...(selectedSlug ? { tenantSlug: selectedSlug } : {}),
      });
      if (selection) {
        setTenantOptions(selection.tenants);
        setSelectedSlug(selection.tenants[0]?.slug ?? '');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao autenticar.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRegisterSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onRegisterTenant({
        empresaNome: empresaNome.trim(),
        adminNome: adminNome.trim(),
        cargo: cargo.trim() || 'Administrador',
        email: regEmail.trim(),
        password: regPassword,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao cadastrar organização.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pd-auth-screen">
      <div className="pd-auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="pd-brand-mark">
            <Terminal size={15} />
          </div>
          <div>
            <div className="pd-brand-name" style={{ fontSize: '1.05rem' }}>
              PulseDesk
            </div>
            <div className="pd-brand-sub">Multi-Tenant SLA Operations Workbench</div>
          </div>
        </div>

        <div className="pd-segmented" role="tablist" aria-label="Modo de acesso">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`pd-segmented-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`pd-segmented-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Cadastrar Empresa
          </button>
        </div>

        {error && (
          <div className="pd-error-banner" role="alert">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <AlertCircle size={14} />
              {error}
            </span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div className="pd-field">
              <label htmlFor="login-email">E-mail corporativo</label>
              <input
                id="login-email"
                type="email"
                className="pd-input"
                required
                autoComplete="email"
                placeholder="operador@empresa.com"
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  setTenantOptions([]);
                  setSelectedSlug('');
                }}
              />
            </div>

            <div className="pd-field">
              <label htmlFor="login-password">Senha</label>
              <input
                id="login-password"
                type="password"
                className="pd-input"
                required
                minLength={6}
                autoComplete="current-password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            {tenantOptions.length > 0 && (
              <div className="pd-field">
                <label htmlFor="login-tenant">Selecione a empresa</label>
                <select
                  id="login-tenant"
                  className="pd-select"
                  required
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                >
                  {tenantOptions.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.nome} ({item.slug})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <Button type="submit" variant="primary" disabled={busy} style={{ marginTop: 4 }}>
              <LogIn size={14} />
              {busy ? 'Autenticando...' : tenantOptions.length > 0 ? 'Acessar Empresa' : 'Entrar'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="pd-field">
              <label htmlFor="reg-company">Nome da empresa</label>
              <input
                id="reg-company"
                className="pd-input"
                required
                minLength={2}
                placeholder="Ex: Acme Operações Cloud"
                value={empresaNome}
                onChange={(e) => setEmpresaNome(e.target.value)}
              />
            </div>

            <div className="pd-form-grid">
              <div className="pd-field">
                <label htmlFor="reg-admin">Nome do administrador</label>
                <input
                  id="reg-admin"
                  className="pd-input"
                  required
                  minLength={2}
                  placeholder="Nome completo"
                  value={adminNome}
                  onChange={(e) => setAdminNome(e.target.value)}
                />
              </div>

              <div className="pd-field">
                <label htmlFor="reg-cargo">Cargo</label>
                <input
                  id="reg-cargo"
                  className="pd-input"
                  required
                  minLength={2}
                  placeholder="Ex: Head de Operações"
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value)}
                />
              </div>
            </div>

            <div className="pd-field">
              <label htmlFor="reg-email">E-mail de acesso</label>
              <input
                id="reg-email"
                type="email"
                className="pd-input"
                required
                autoComplete="email"
                placeholder="admin@empresa.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
            </div>

            <div className="pd-field">
              <label htmlFor="reg-password">Senha inicial (mínimo 6 caracteres)</label>
              <input
                id="reg-password"
                type="password"
                className="pd-input"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="••••••••"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
            </div>

            <Button type="submit" variant="primary" disabled={busy} style={{ marginTop: 4 }}>
              <Building2 size={14} />
              {busy ? 'Provisionando ambiente...' : 'Criar Organização'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

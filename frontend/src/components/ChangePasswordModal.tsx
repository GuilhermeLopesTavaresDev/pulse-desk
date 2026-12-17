import { FormEvent, useState } from 'react';
import { AlertCircle, KeyRound } from 'lucide-react';
import { apiClient } from '../services/api';
import { Button } from './ui/Button';
import { Drawer } from './ui/Drawer';

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function ChangePasswordModal({ open, onClose, onSuccess }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClose() {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError('A confirmação de senha não confere.');
      return;
    }
    setBusy(true);
    try {
      await apiClient.changePassword({ currentPassword, newPassword });
      onSuccess('Senha atualizada com sucesso.');
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar senha.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Drawer
      open={open}
      title="Trocar Senha"
      subtitle="Atualize sua credencial de acesso pessoal."
      onClose={handleClose}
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
          <label htmlFor="pw-current">Senha atual</label>
          <input
            id="pw-current"
            type="password"
            className="pd-input"
            required
            minLength={6}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>

        <div className="pd-field">
          <label htmlFor="pw-new">Nova senha</label>
          <input
            id="pw-new"
            type="password"
            className="pd-input"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        <div className="pd-field">
          <label htmlFor="pw-confirm">Confirmar nova senha</label>
          <input
            id="pw-confirm"
            type="password"
            className="pd-input"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
          <Button variant="ghost" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={busy}>
            <KeyRound size={13} />
            {busy ? 'Salvando...' : 'Atualizar Senha'}
          </Button>
        </div>
      </form>
    </Drawer>
  );
}

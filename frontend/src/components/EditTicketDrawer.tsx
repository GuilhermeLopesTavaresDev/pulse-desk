import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Chamado, ChamadoPrioridade, Fila } from '../types';
import { Button } from './ui/Button';
import { Drawer } from './ui/Drawer';

interface EditTicketDrawerProps {
  open: boolean;
  chamado: Chamado | null;
  filas: Fila[];
  onClose: () => void;
  onSave: (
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
}

export function EditTicketDrawer({
  open,
  chamado,
  filas,
  onClose,
  onSave,
}: EditTicketDrawerProps) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [filaId, setFilaId] = useState('');
  const [prioridade, setPrioridade] = useState<ChamadoPrioridade>('media');
  const [solicitanteNome, setSolicitanteNome] = useState('');
  const [solicitanteEmail, setSolicitanteEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !chamado) return;
    setTitulo(chamado.titulo);
    setDescricao(chamado.descricao);
    setFilaId(chamado.fila_id);
    setPrioridade(chamado.prioridade);
    setSolicitanteNome(chamado.solicitante_nome);
    setSolicitanteEmail(chamado.solicitante_email);
    setError(null);
  }, [chamado, open]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!chamado) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(chamado.id, {
        titulo,
        descricao,
        filaId,
        prioridade,
        solicitanteNome,
        solicitanteEmail,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar alterações.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      title={chamado ? `Editar ${chamado.protocolo}` : 'Editar Chamado'}
      subtitle="Alterações de fila ou prioridade recalculam o SLA automaticamente."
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
          <label htmlFor="edit-ticket-title">Título</label>
          <input
            id="edit-ticket-title"
            className="pd-input"
            required
            minLength={4}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
        </div>

        <div className="pd-form-grid">
          <div className="pd-field">
            <label htmlFor="edit-ticket-queue">Fila</label>
            <select
              id="edit-ticket-queue"
              className="pd-select"
              value={filaId}
              onChange={(e) => setFilaId(e.target.value)}
            >
              {filas.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="pd-field">
            <label htmlFor="edit-ticket-priority">Prioridade</label>
            <select
              id="edit-ticket-priority"
              className="pd-select"
              value={prioridade}
              onChange={(e) => setPrioridade(e.target.value as ChamadoPrioridade)}
            >
              <option value="critica">Crítica</option>
              <option value="alta">Alta</option>
              <option value="media">Média</option>
              <option value="baixa">Baixa</option>
            </select>
          </div>
        </div>

        <div className="pd-form-grid">
          <div className="pd-field">
            <label htmlFor="edit-ticket-req">Solicitante</label>
            <input
              id="edit-ticket-req"
              className="pd-input"
              required
              minLength={2}
              value={solicitanteNome}
              onChange={(e) => setSolicitanteNome(e.target.value)}
            />
          </div>

          <div className="pd-field">
            <label htmlFor="edit-ticket-email">E-mail</label>
            <input
              id="edit-ticket-email"
              className="pd-input"
              type="email"
              required
              value={solicitanteEmail}
              onChange={(e) => setSolicitanteEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="pd-field">
          <label htmlFor="edit-ticket-desc">Descrição</label>
          <textarea
            id="edit-ticket-desc"
            className="pd-textarea"
            rows={4}
            required
            minLength={8}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </div>
      </form>
    </Drawer>
  );
}

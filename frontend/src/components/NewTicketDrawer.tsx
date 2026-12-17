import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, Layers } from 'lucide-react';
import { ChamadoPrioridade, Fila } from '../types';
import { Button } from './ui/Button';
import { Drawer } from './ui/Drawer';

interface NewTicketDrawerProps {
  open: boolean;
  filas: Fila[];
  onClose: () => void;
  onGoToFilas: () => void;
  onCreateChamado: (payload: {
    titulo: string;
    descricao: string;
    filaId: string;
    prioridade: ChamadoPrioridade;
    solicitanteNome: string;
    solicitanteEmail: string;
  }) => Promise<void>;
}

export function NewTicketDrawer({
  open,
  filas,
  onClose,
  onGoToFilas,
  onCreateChamado,
}: NewTicketDrawerProps) {
  const activeFilas = filas.filter((f) => f.ativa);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [filaId, setFilaId] = useState(activeFilas[0]?.id ?? '');
  const [prioridade, setPrioridade] = useState<ChamadoPrioridade>('alta');
  const [solicitanteNome, setSolicitanteNome] = useState('');
  const [solicitanteEmail, setSolicitanteEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && !filaId && activeFilas[0]) {
      setFilaId(activeFilas[0].id);
    }
  }, [activeFilas, filaId, open]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (activeFilas.length === 0) return;
    setError(null);
    setSubmitting(true);
    try {
      await onCreateChamado({
        titulo,
        descricao,
        filaId: filaId || activeFilas[0].id,
        prioridade,
        solicitanteNome,
        solicitanteEmail,
      });
      setTitulo('');
      setDescricao('');
      setSolicitanteNome('');
      setSolicitanteEmail('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao abrir chamado.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Drawer
      open={open}
      title="Abrir Novo Chamado"
      subtitle="O SLA será calculado automaticamente conforme a fila e prioridade."
      onClose={onClose}
    >
      {activeFilas.length === 0 ? (
        <div className="pd-callout-warn">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <AlertTriangle size={16} color="var(--sla-risk)" />
            Nenhuma fila ativa cadastrada
          </div>
          <div className="text-secondary">
            Para abrir chamados com cálculo automático de SLA, crie primeiro ao menos uma fila de
            atendimento em <strong>Filas &amp; SLA</strong>.
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                onGoToFilas();
              }}
            >
              <Layers size={13} />
              Ir para Filas &amp; SLA
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              Fechar
            </Button>
          </div>
        </div>
      ) : (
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
            <label htmlFor="ticket-title">Título do incidente</label>
            <input
              id="ticket-title"
              className="pd-input"
              required
              minLength={4}
              placeholder="Ex: Timeout intermitente no webhook de faturamento"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />
          </div>

          <div className="pd-form-grid">
            <div className="pd-field">
              <label htmlFor="ticket-queue">Fila</label>
              <select
                id="ticket-queue"
                className="pd-select"
                value={filaId}
                onChange={(e) => setFilaId(e.target.value)}
              >
                {activeFilas.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="pd-field">
              <label htmlFor="ticket-priority">Prioridade</label>
              <select
                id="ticket-priority"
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
              <label htmlFor="ticket-requester">Solicitante</label>
              <input
                id="ticket-requester"
                className="pd-input"
                required
                minLength={2}
                placeholder="Nome completo"
                value={solicitanteNome}
                onChange={(e) => setSolicitanteNome(e.target.value)}
              />
            </div>

            <div className="pd-field">
              <label htmlFor="ticket-email">E-mail</label>
              <input
                id="ticket-email"
                className="pd-input"
                type="email"
                required
                placeholder="nome@empresa.com"
                value={solicitanteEmail}
                onChange={(e) => setSolicitanteEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="pd-field">
            <label htmlFor="ticket-desc">Descrição técnica</label>
            <textarea
              id="ticket-desc"
              className="pd-textarea"
              rows={4}
              required
              minLength={8}
              placeholder="Descreva impacto, ambiente afetado e evidências..."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Abrindo...' : 'Abrir Chamado'}
            </Button>
          </div>
        </form>
      )}
    </Drawer>
  );
}

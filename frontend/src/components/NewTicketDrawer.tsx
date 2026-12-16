import { FormEvent, useEffect, useState } from 'react';
import { ChamadoPrioridade, Fila } from '../types';
import { Button } from './ui/Button';
import { Drawer } from './ui/Drawer';

interface NewTicketDrawerProps {
  open: boolean;
  filas: Fila[];
  onClose: () => void;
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
  onCreateChamado,
}: NewTicketDrawerProps) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [filaId, setFilaId] = useState(filas[0]?.id ?? '');
  const [prioridade, setPrioridade] = useState<ChamadoPrioridade>('alta');
  const [solicitanteNome, setSolicitanteNome] = useState('');
  const [solicitanteEmail, setSolicitanteEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && !filaId && filas[0]) {
      setFilaId(filas[0].id);
    }
  }, [filaId, filas, open]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreateChamado({
        titulo,
        descricao,
        filaId: filaId || filas[0]?.id || '',
        prioridade,
        solicitanteNome,
        solicitanteEmail,
      });
      setTitulo('');
      setDescricao('');
      setSolicitanteNome('');
      setSolicitanteEmail('');
      onClose();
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
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
              {filas.map((f) => (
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
    </Drawer>
  );
}

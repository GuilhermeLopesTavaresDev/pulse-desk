import { FormEvent, useState } from 'react';
import { Edit3, Lock, MessageSquarePlus, Trash2 } from 'lucide-react';
import { Chamado, ChamadoStatus, Comentario, FuncionarioOption } from '../types';
import {
  formatTimestampShort,
  PRIORITY_DOT_COLORS,
  PRIORITY_LABELS,
} from '../utils/formatters';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { SlaProgressBar } from './ui/SlaProgressBar';
import { StateMachineStepper } from './ui/StateMachineStepper';

interface TicketInspectorProps {
  chamado: Chamado;
  comentarios: Comentario[];
  funcionarioOptions: FuncionarioOption[];
  currentUserName: string;
  canEdit: boolean;
  canDelete: boolean;
  onEditClick: () => void;
  onDelete: (id: string) => Promise<void>;
  onTransitionStatus: (id: string, status: ChamadoStatus) => Promise<void>;
  onAssign: (
    id: string,
    payload: { responsavelId?: string | null; responsavelNome: string },
  ) => Promise<void>;
  onAddComentario: (id: string, payload: { conteudo: string; interno: boolean }) => Promise<void>;
}

export function TicketInspector({
  chamado,
  comentarios,
  funcionarioOptions,
  currentUserName,
  canEdit,
  canDelete,
  onEditClick,
  onDelete,
  onTransitionStatus,
  onAssign,
  onAddComentario,
}: TicketInspectorProps) {
  const [commentBody, setCommentBody] = useState('');
  const [commentInternal, setCommentInternal] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleAssignSelect(selectedId: string) {
    const found = funcionarioOptions.find((f) => f.id === selectedId);
    if (!found) return;
    setBusy(true);
    try {
      await onAssign(chamado.id, { responsavelId: found.id, responsavelNome: found.name });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteClick() {
    if (!window.confirm(`Excluir permanentemente o chamado ${chamado.protocolo}?`)) return;
    setBusy(true);
    try {
      await onDelete(chamado.id);
    } finally {
      setBusy(false);
    }
  }

  async function handleCommentSubmit(e: FormEvent) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setBusy(true);
    try {
      await onAddComentario(chamado.id, {
        conteudo: commentBody.trim(),
        interno: commentInternal,
      });
      setCommentBody('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pd-inspector-pane">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            className="pd-priority-dot"
            style={{ backgroundColor: PRIORITY_DOT_COLORS[chamado.prioridade] }}
          />
          <span className="mono text-secondary" style={{ fontSize: '0.8rem' }}>
            {chamado.protocolo}
          </span>
          <Badge variant="cobalt">{chamado.fila_nome ?? 'Geral'}</Badge>
          <Badge variant="neutral">{PRIORITY_LABELS[chamado.prioridade]}</Badge>
          <span className="text-muted mono" style={{ fontSize: '0.72rem', marginLeft: 'auto' }}>
            Aberto em {formatTimestampShort(chamado.created_at)}
          </span>
          {canEdit && (
            <Button variant="secondary" size="sm" onClick={onEditClick} disabled={busy}>
              <Edit3 size={12} />
              Editar
            </Button>
          )}
          {canDelete && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => void handleDeleteClick()}
              disabled={busy}
            >
              <Trash2 size={12} />
              Excluir
            </Button>
          )}
        </div>

        <h1 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600, lineHeight: 1.35 }}>
          {chamado.titulo}
        </h1>

        <p className="text-secondary" style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.55 }}>
          {chamado.descricao}
        </p>
      </div>

      <div
        className="pd-panel"
        style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        <SlaProgressBar
          status={chamado.sla_status}
          remainingMinutes={chamado.sla_remaining_minutes}
          createdAt={chamado.created_at}
          dueAt={chamado.sla_due_at}
        />

        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 12 }}>
          <div className="text-muted" style={{ fontSize: '0.73rem', marginBottom: 7 }}>
            Máquina de Estados {canEdit ? '— clique em uma transição válida:' : ''}
          </div>
          <StateMachineStepper
            currentStatus={chamado.status}
            allowedNextStatuses={chamado.allowed_next_statuses}
            disabled={busy || !canEdit}
            onTransition={(nextStatus) => {
              void onTransitionStatus(chamado.id, nextStatus);
            }}
          />
        </div>
      </div>

      <div
        className="pd-panel"
        style={{
          padding: 14,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.1fr)',
          gap: 14,
        }}
      >
        <div>
          <div className="text-muted" style={{ fontSize: '0.72rem', marginBottom: 4 }}>
            Solicitante
          </div>
          <div style={{ fontWeight: 500 }}>{chamado.solicitante_nome}</div>
          <div className="text-muted mono" style={{ fontSize: '0.74rem' }}>
            {chamado.solicitante_email}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
            Responsável atual:{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              {chamado.responsavel_nome ?? 'Não atribuído'}
            </strong>
          </div>
          {canEdit && (
            <select
              className="pd-select"
              value={chamado.responsavel_id ?? ''}
              disabled={busy}
              onChange={(e) => {
                if (e.target.value) {
                  void handleAssignSelect(e.target.value);
                }
              }}
              aria-label="Atribuir responsável"
            >
              <option value="">Selecionar funcionário...</option>
              {funcionarioOptions.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.name} — {op.cargo}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: '0.88rem', fontWeight: 600 }}>
          Timeline de Atendimento ({comentarios.length})
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {comentarios.length === 0 ? (
            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
              Nenhum registro na timeline deste chamado.
            </div>
          ) : (
            comentarios.map((com) => (
              <div
                key={com.id}
                className="pd-panel"
                style={{
                  padding: '10px 13px',
                  borderColor: com.interno ? 'var(--sla-risk-border)' : 'var(--border-hairline)',
                  background: com.interno ? 'var(--sla-risk-soft)' : 'var(--bg-panel)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 5,
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <strong style={{ fontSize: '0.8rem' }}>{com.autor_nome}</strong>
                    {com.interno && (
                      <Badge variant="risk">
                        <Lock size={10} />
                        Nota interna
                      </Badge>
                    )}
                  </div>
                  <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                    {formatTimestampShort(com.created_at)}
                  </span>
                </div>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-primary)' }}>
                  {com.conteudo}
                </div>
              </div>
            ))
          )}
        </div>

        {canEdit && (
          <form
            onSubmit={handleCommentSubmit}
            className="pd-panel"
            style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                Publicando como <strong style={{ color: 'var(--text-primary)' }}>{currentUserName}</strong>
              </span>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={commentInternal}
                  onChange={(e) => setCommentInternal(e.target.checked)}
                />
                Nota interna (visível apenas para operação)
              </label>
            </div>
            <textarea
              className="pd-textarea"
              rows={2}
              placeholder="Registrar diagnóstico técnico ou resposta ao solicitante..."
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={busy || !commentBody.trim()}
              >
                <MessageSquarePlus size={13} />
                Publicar Atualização
              </Button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

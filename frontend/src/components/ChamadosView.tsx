import { FormEvent, useState } from 'react';
import { MessageSquarePlus, Plus, UserCheck, X } from 'lucide-react';
import {
  Chamado,
  ChamadoPrioridade,
  ChamadoStatus,
  Comentario,
  Fila,
} from '../types';
import { SlaBadge } from './SlaBadge';

interface ChamadosViewProps {
  chamados: Chamado[];
  filas: Fila[];
  selectedChamado: Chamado | null;
  comentarios: Comentario[];
  filters: {
    status: string;
    prioridade: string;
    filaId: string;
    search: string;
  };
  onFiltersChange: (next: {
    status: string;
    prioridade: string;
    filaId: string;
    search: string;
  }) => void;
  onSelectChamado: (chamado: Chamado) => void;
  onCreateChamado: (payload: {
    titulo: string;
    descricao: string;
    filaId: string;
    prioridade: ChamadoPrioridade;
    solicitanteNome: string;
    solicitanteEmail: string;
  }) => Promise<void>;
  onTransitionStatus: (id: string, status: ChamadoStatus) => Promise<void>;
  onAssign: (id: string, responsavelNome: string) => Promise<void>;
  onAddComentario: (
    id: string,
    payload: { autorNome: string; conteudo: string; interno: boolean },
  ) => Promise<void>;
}

const STATUS_LABELS: Record<ChamadoStatus, string> = {
  aberto: 'Aberto',
  em_andamento: 'Em andamento',
  aguardando_cliente: 'Aguardando cliente',
  resolvido: 'Resolvido',
  fechado: 'Fechado',
};

export function ChamadosView({
  chamados,
  filas,
  selectedChamado,
  comentarios,
  filters,
  onFiltersChange,
  onSelectChamado,
  onCreateChamado,
  onTransitionStatus,
  onAssign,
  onAddComentario,
}: ChamadosViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [filaId, setFilaId] = useState(filas[0]?.id ?? '');
  const [prioridade, setPrioridade] = useState<ChamadoPrioridade>('alta');
  const [solicitanteNome, setSolicitanteNome] = useState('');
  const [solicitanteEmail, setSolicitanteEmail] = useState('');

  const [assigneeInput, setAssigneeInput] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('Ana Costa');
  const [commentBody, setCommentBody] = useState('');
  const [commentInternal, setCommentInternal] = useState(false);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!filaId && filas[0]) {
      setFilaId(filas[0].id);
    }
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
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAssignSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedChamado || !assigneeInput.trim()) return;
    await onAssign(selectedChamado.id, assigneeInput.trim());
    setAssigneeInput('');
  }

  async function handleCommentSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedChamado || !commentBody.trim()) return;
    await onAddComentario(selectedChamado.id, {
      autorNome: commentAuthor.trim() || 'Operador',
      conteudo: commentBody.trim(),
      interno: commentInternal,
    });
    setCommentBody('');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="page-header">
        <div>
          <h1>Chamados</h1>
          <p>Gerencie filas, transições de status com máquina de estados e timeline de atendimento.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            if (!filaId && filas[0]) setFilaId(filas[0].id);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          Novo Chamado
        </button>
      </div>

      <div className="card">
        <div className="filters-bar">
          <input
            className="input"
            style={{ flex: '1 1 220px' }}
            placeholder="Buscar por protocolo, título ou solicitante..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
          />
          <select
            className="select"
            value={filters.filaId}
            onChange={(e) => onFiltersChange({ ...filters, filaId: e.target.value })}
          >
            <option value="">Todas as filas</option>
            {filas.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nome}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={filters.status}
            onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
          >
            <option value="">Todos os status</option>
            <option value="aberto">Aberto</option>
            <option value="em_andamento">Em andamento</option>
            <option value="aguardando_cliente">Aguardando cliente</option>
            <option value="resolvido">Resolvido</option>
            <option value="fechado">Fechado</option>
          </select>
          <select
            className="select"
            value={filters.prioridade}
            onChange={(e) => onFiltersChange({ ...filters, prioridade: e.target.value })}
          >
            <option value="">Todas as prioridades</option>
            <option value="critica">Crítica</option>
            <option value="alta">Alta</option>
            <option value="media">Média</option>
            <option value="baixa">Baixa</option>
          </select>
        </div>
      </div>

      <div className="split-layout">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Fila de Atendimento ({chamados.length})</h2>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Protocolo</th>
                  <th>Título</th>
                  <th>Status</th>
                  <th>SLA</th>
                </tr>
              </thead>
              <tbody>
                {chamados.map((c) => (
                  <tr
                    key={c.id}
                    className="clickable-row"
                    style={
                      selectedChamado?.id === c.id
                        ? { background: 'rgba(34, 211, 238, 0.09)' }
                        : undefined
                    }
                    onClick={() => onSelectChamado(c)}
                  >
                    <td className="mono">{c.protocolo}</td>
                    <td>
                      <strong>{c.titulo}</strong>
                      <div className="muted">
                        {c.fila_nome} · {c.prioridade.toUpperCase()} ·{' '}
                        {c.responsavel_nome ?? 'Sem dono'}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{STATUS_LABELS[c.status]}</span>
                    </td>
                    <td>
                      <SlaBadge
                        status={c.sla_status}
                        remainingMinutes={c.sla_remaining_minutes}
                      />
                    </td>
                  </tr>
                ))}
                {chamados.length === 0 && (
                  <tr>
                    <td colSpan={4} className="muted">
                      Nenhum chamado encontrado com os filtros aplicados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          {!selectedChamado ? (
            <p className="muted">Selecione um chamado na tabela para ver detalhes e timeline.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <span className="mono muted">{selectedChamado.protocolo}</span>
                  <h2 className="card-title" style={{ marginTop: 4 }}>
                    {selectedChamado.titulo}
                  </h2>
                </div>
                <SlaBadge
                  status={selectedChamado.sla_status}
                  remainingMinutes={selectedChamado.sla_remaining_minutes}
                />
              </div>

              <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5, color: '#cbd5e1' }}>
                {selectedChamado.descricao}
              </p>

              <div className="muted">
                Solicitante: <strong>{selectedChamado.solicitante_nome}</strong> (
                {selectedChamado.solicitante_email}) · Responsável:{' '}
                <strong>{selectedChamado.responsavel_nome ?? 'Não atribuído'}</strong>
              </div>

              <div>
                <div className="muted" style={{ marginBottom: 6 }}>
                  Transições permitidas ({STATUS_LABELS[selectedChamado.status]}):
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {selectedChamado.allowed_next_statuses.length === 0 ? (
                    <span className="badge badge-neutral">Chamado encerrado</span>
                  ) : (
                    selectedChamado.allowed_next_statuses.map((nextStatus) => (
                      <button
                        key={nextStatus}
                        className="btn btn-sm"
                        onClick={() => onTransitionStatus(selectedChamado.id, nextStatus)}
                      >
                        Mover para {STATUS_LABELS[nextStatus]}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <form onSubmit={handleAssignSubmit} style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  style={{ flex: 1 }}
                  placeholder="Atribuir responsável (ex: Bruno Mendes)"
                  value={assigneeInput}
                  onChange={(e) => setAssigneeInput(e.target.value)}
                />
                <button className="btn btn-sm" type="submit">
                  <UserCheck size={14} />
                  Atribuir
                </button>
              </form>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
                <h3 className="card-title" style={{ fontSize: '0.92rem' }}>
                  Timeline & Comentários ({comentarios.length})
                </h3>
                <div className="timeline">
                  {comentarios.map((com) => (
                    <div
                      key={com.id}
                      className={`timeline-item ${com.interno ? 'internal' : ''}`}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: 4,
                        }}
                      >
                        <strong style={{ fontSize: '0.82rem' }}>{com.autor_nome}</strong>
                        <span className="muted" style={{ fontSize: '0.74rem' }}>
                          {com.interno ? 'Nota Interna · ' : ''}
                          {new Date(com.created_at).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#e2e8f0' }}>{com.conteudo}</div>
                    </div>
                  ))}
                  {comentarios.length === 0 && (
                    <p className="muted">Sem comentários registrados neste chamado.</p>
                  )}
                </div>

                <form
                  onSubmit={handleCommentSubmit}
                  style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}
                >
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="input"
                      style={{ flex: 1 }}
                      placeholder="Seu nome"
                      value={commentAuthor}
                      onChange={(e) => setCommentAuthor(e.target.value)}
                    />
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={commentInternal}
                        onChange={(e) => setCommentInternal(e.target.checked)}
                      />
                      Nota interna
                    </label>
                  </div>
                  <textarea
                    className="textarea"
                    rows={2}
                    placeholder="Escreva uma atualização técnica ou resposta ao solicitante..."
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                  />
                  <button className="btn btn-primary btn-sm" type="submit">
                    <MessageSquarePlus size={14} />
                    Adicionar Comentário
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <h2 className="card-title">Abrir Novo Chamado</h2>
              <button className="btn btn-sm" onClick={() => setModalOpen(false)}>
                <X size={14} />
              </button>
            </div>

            <form
              onSubmit={handleCreate}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div className="field">
                <label>Título</label>
                <input
                  className="input"
                  required
                  minLength={4}
                  placeholder="Ex: Erro 502 na API de checkout"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                />
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Fila</label>
                  <select
                    className="select"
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
                <div className="field">
                  <label>Prioridade</label>
                  <select
                    className="select"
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

              <div className="form-grid">
                <div className="field">
                  <label>Solicitante</label>
                  <input
                    className="input"
                    required
                    minLength={2}
                    placeholder="Nome completo"
                    value={solicitanteNome}
                    onChange={(e) => setSolicitanteNome(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>E-mail do Solicitante</label>
                  <input
                    className="input"
                    type="email"
                    required
                    placeholder="cliente@empresa.com"
                    value={solicitanteEmail}
                    onChange={(e) => setSolicitanteEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label>Descrição detalhada</label>
                <textarea
                  className="textarea"
                  rows={3}
                  required
                  minLength={8}
                  placeholder="Descreva impacto, ambiente e passos para reproduzir..."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Criando...' : 'Criar Chamado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

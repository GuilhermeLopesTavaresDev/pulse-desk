import { FormEvent, useState } from 'react';
import { Edit3, Layers, Plus, Save, X } from 'lucide-react';
import { Fila } from '../types';
import { formatSlaMatrixValue } from '../utils/formatters';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Drawer } from './ui/Drawer';

interface FilasViewProps {
  filas: Fila[];
  onCreateFila: (payload: {
    nome: string;
    descricao: string;
    sla_critica_min: number;
    sla_alta_min: number;
    sla_media_min: number;
    sla_baixa_min: number;
  }) => Promise<void>;
  onUpdateFila: (
    id: string,
    payload: {
      sla_critica_min: number;
      sla_alta_min: number;
      sla_media_min: number;
      sla_baixa_min: number;
    },
  ) => Promise<void>;
}

interface SlaDraft {
  sla_critica_min: number;
  sla_alta_min: number;
  sla_media_min: number;
  sla_baixa_min: number;
}

const MATRIX_ITEMS: Array<{ key: keyof SlaDraft; label: string; color: string }> = [
  { key: 'sla_critica_min', label: 'Crítica', color: 'var(--sla-breached)' },
  { key: 'sla_alta_min', label: 'Alta', color: 'var(--sla-risk)' },
  { key: 'sla_media_min', label: 'Média', color: 'var(--accent-cobalt)' },
  { key: 'sla_baixa_min', label: 'Baixa', color: 'var(--text-secondary)' },
];

export function FilasView({ filas, onCreateFila, onUpdateFila }: FilasViewProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [newRules, setNewRules] = useState<SlaDraft>({
    sla_critica_min: 30,
    sla_alta_min: 120,
    sla_media_min: 480,
    sla_baixa_min: 1440,
  });
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRules, setEditRules] = useState<SlaDraft>({
    sla_critica_min: 30,
    sla_alta_min: 120,
    sla_media_min: 480,
    sla_baixa_min: 1440,
  });

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreateFila({ nome, descricao, ...newRules });
      setNome('');
      setDescricao('');
      setDrawerOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveEdit(id: string) {
    await onUpdateFila(id, editRules);
    setEditingId(null);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600 }}>
            Filas &amp; Matriz de SLA
          </h1>
          <p className="text-secondary" style={{ margin: '3px 0 0', fontSize: '0.82rem' }}>
            Metas contratuais de resposta e resolução por prioridade operacional.
          </p>
        </div>

        <Button variant="primary" onClick={() => setDrawerOpen(true)}>
          <Plus size={14} />
          Nova Fila
        </Button>
      </div>

      <div className="pd-queue-grid">
        {filas.map((fila) => {
          const isEditing = editingId === fila.id;
          return (
            <article
              key={fila.id}
              className="pd-panel"
              style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Layers size={14} color="var(--accent-cobalt)" />
                    <h2 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 600 }}>{fila.nome}</h2>
                    <Badge variant="neutral" mono>
                      {fila.slug}
                    </Badge>
                  </div>
                  <p
                    className="text-secondary"
                    style={{ margin: '6px 0 0', fontSize: '0.79rem', lineHeight: 1.45 }}
                  >
                    {fila.descricao}
                  </p>
                </div>

                <Badge variant="cobalt" mono>
                  {fila.chamados_ativos ?? 0} ativos
                </Badge>
              </div>

              <div className="pd-sla-matrix">
                {MATRIX_ITEMS.map((item) => (
                  <div key={item.key} className="pd-sla-cell">
                    <span style={{ fontSize: '0.69rem', color: item.color, fontWeight: 600 }}>
                      {item.label}
                    </span>
                    {isEditing ? (
                      <input
                        className="pd-input mono"
                        type="number"
                        min={5}
                        style={{ padding: '4px 6px', fontSize: '0.76rem' }}
                        value={editRules[item.key]}
                        onChange={(e) =>
                          setEditRules({ ...editRules, [item.key]: Number(e.target.value) })
                        }
                      />
                    ) : (
                      <span className="mono" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                        {formatSlaMatrixValue(fila[item.key])}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 6,
                  borderTop: '1px solid var(--border-hairline)',
                  paddingTop: 10,
                }}
              >
                {isEditing ? (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                      <X size={13} />
                      Cancelar
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => void handleSaveEdit(fila.id)}
                    >
                      <Save size={13} />
                      Salvar SLA
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditingId(fila.id);
                      setEditRules({
                        sla_critica_min: fila.sla_critica_min,
                        sla_alta_min: fila.sla_alta_min,
                        sla_media_min: fila.sla_media_min,
                        sla_baixa_min: fila.sla_baixa_min,
                      });
                    }}
                  >
                    <Edit3 size={12} />
                    Editar Matriz
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <Drawer
        open={drawerOpen}
        title="Nova Fila de Suporte"
        subtitle="Configure os limites de SLA em minutos para cada nível de prioridade."
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="pd-field">
            <label htmlFor="queue-name">Nome da fila</label>
            <input
              id="queue-name"
              className="pd-input"
              required
              minLength={2}
              placeholder="Ex: Segurança & Compliance"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="pd-field">
            <label htmlFor="queue-desc">Escopo operacional</label>
            <textarea
              id="queue-desc"
              className="pd-textarea"
              rows={3}
              placeholder="Descreva os tipos de incidentes roteados para esta fila..."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          <div className="pd-form-grid">
            {MATRIX_ITEMS.map((item) => (
              <div key={item.key} className="pd-field">
                <label htmlFor={`new-${item.key}`}>SLA {item.label} (min)</label>
                <input
                  id={`new-${item.key}`}
                  className="pd-input mono"
                  type="number"
                  min={5}
                  required
                  value={newRules[item.key]}
                  onChange={(e) =>
                    setNewRules({ ...newRules, [item.key]: Number(e.target.value) })
                  }
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
            <Button variant="ghost" onClick={() => setDrawerOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Salvando...' : 'Criar Fila'}
            </Button>
          </div>
        </form>
      </Drawer>
    </div>
  );
}

import { FormEvent, useState } from 'react';
import { Layers, Plus, Save } from 'lucide-react';
import { Fila } from '../types';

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

export function FilasView({ filas, onCreateFila, onUpdateFila }: FilasViewProps) {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [critica, setCritica] = useState(30);
  const [alta, setAlta] = useState(120);
  const [media, setMedia] = useState(480);
  const [baixa, setBaixa] = useState(1440);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRules, setEditRules] = useState({
    sla_critica_min: 30,
    sla_alta_min: 120,
    sla_media_min: 480,
    sla_baixa_min: 1440,
  });

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreateFila({
        nome,
        descricao,
        sla_critica_min: critica,
        sla_alta_min: alta,
        sla_media_min: media,
        sla_baixa_min: baixa,
      });
      setNome('');
      setDescricao('');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveEdit(id: string) {
    await onUpdateFila(id, editRules);
    setEditingId(null);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header">
        <div>
          <h1>Filas & Regras de SLA</h1>
          <p>Defina metas em minutos por prioridade para cada fila de atendimento.</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={18} color="#22d3ee" />
            <h2 className="card-title">Filas Configuradas ({filas.length})</h2>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fila</th>
                <th>Crítica (min)</th>
                <th>Alta (min)</th>
                <th>Média (min)</th>
                <th>Baixa (min)</th>
                <th>Ativos</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((fila) => {
                const isEditing = editingId === fila.id;
                return (
                  <tr key={fila.id}>
                    <td>
                      <strong>{fila.nome}</strong>
                      <div className="muted">{fila.descricao}</div>
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          className="input"
                          type="number"
                          style={{ width: 80 }}
                          value={editRules.sla_critica_min}
                          onChange={(e) =>
                            setEditRules({
                              ...editRules,
                              sla_critica_min: Number(e.target.value),
                            })
                          }
                        />
                      ) : (
                        <span className="badge badge-estourado">{fila.sla_critica_min}m</span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          className="input"
                          type="number"
                          style={{ width: 80 }}
                          value={editRules.sla_alta_min}
                          onChange={(e) =>
                            setEditRules({
                              ...editRules,
                              sla_alta_min: Number(e.target.value),
                            })
                          }
                        />
                      ) : (
                        <span className="badge badge-risco">{fila.sla_alta_min}m</span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          className="input"
                          type="number"
                          style={{ width: 80 }}
                          value={editRules.sla_media_min}
                          onChange={(e) =>
                            setEditRules({
                              ...editRules,
                              sla_media_min: Number(e.target.value),
                            })
                          }
                        />
                      ) : (
                        <span className="badge badge-cyan">{fila.sla_media_min}m</span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          className="input"
                          type="number"
                          style={{ width: 80 }}
                          value={editRules.sla_baixa_min}
                          onChange={(e) =>
                            setEditRules({
                              ...editRules,
                              sla_baixa_min: Number(e.target.value),
                            })
                          }
                        />
                      ) : (
                        <span className="badge badge-neutral">{fila.sla_baixa_min}m</span>
                      )}
                    </td>
                    <td>{fila.chamados_ativos ?? 0}</td>
                    <td>
                      {isEditing ? (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleSaveEdit(fila.id)}
                        >
                          <Save size={13} />
                          Salvar
                        </button>
                      ) : (
                        <button
                          className="btn btn-sm"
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
                          Editar SLA
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Nova Fila de Atendimento</h2>
        </div>
        <form
          onSubmit={handleCreate}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div className="form-grid">
            <div className="field">
              <label>Nome da Fila</label>
              <input
                className="input"
                required
                minLength={2}
                placeholder="Ex: Segurança & Compliance"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Descrição</label>
              <input
                className="input"
                placeholder="Escopo de incidentes desta fila"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
              />
            </div>
          </div>

          <div className="kpi-grid">
            <div className="field">
              <label>SLA Crítica (min)</label>
              <input
                className="input"
                type="number"
                min={5}
                value={critica}
                onChange={(e) => setCritica(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label>SLA Alta (min)</label>
              <input
                className="input"
                type="number"
                min={5}
                value={alta}
                onChange={(e) => setAlta(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label>SLA Média (min)</label>
              <input
                className="input"
                type="number"
                min={5}
                value={media}
                onChange={(e) => setMedia(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label>SLA Baixa (min)</label>
              <input
                className="input"
                type="number"
                min={5}
                value={baixa}
                onChange={(e) => setBaixa(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              <Plus size={15} />
              {saving ? 'Salvando...' : 'Criar Fila'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

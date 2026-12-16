import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Bell,
  Inbox,
  Layers,
  Zap,
} from 'lucide-react';
import { ChamadosView } from './components/ChamadosView';
import { FilasView } from './components/FilasView';
import { MonitorSlaView } from './components/MonitorSlaView';
import { NotificationsAuditView } from './components/NotificationsAuditView';
import {
  apiClient,
  DEMO_AUDIT_LOGS,
  DEMO_CHAMADOS,
  DEMO_COMENTARIOS,
  DEMO_FILAS,
  DEMO_NOTIFICATIONS,
} from './services/api';
import {
  AuditLogItem,
  Chamado,
  ChamadoPrioridade,
  ChamadoStatus,
  Comentario,
  Fila,
  NotificationItem,
  SlaMetrics,
  SlaRiskItem,
} from './types';

type TabKey = 'monitor' | 'chamados' | 'filas' | 'notificacoes';

const ALLOWED_TRANSITIONS: Record<ChamadoStatus, ChamadoStatus[]> = {
  aberto: ['em_andamento', 'aguardando_cliente', 'resolvido', 'fechado'],
  em_andamento: ['aguardando_cliente', 'resolvido', 'fechado'],
  aguardando_cliente: ['em_andamento', 'resolvido', 'fechado'],
  resolvido: ['em_andamento', 'fechado'],
  fechado: [],
};

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('monitor');
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dispatching, setDispatching] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [filas, setFilas] = useState<Fila[]>(DEMO_FILAS);
  const [chamados, setChamados] = useState<Chamado[]>(DEMO_CHAMADOS);
  const [selectedChamadoId, setSelectedChamadoId] = useState<string | null>(
    DEMO_CHAMADOS[0].id,
  );
  const [comentariosMap, setComentariosMap] =
    useState<Record<string, Comentario[]>>(DEMO_COMENTARIOS);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(DEMO_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(DEMO_AUDIT_LOGS);
  const [slaMetrics, setSlaMetrics] = useState<SlaMetrics>({
    total_abertos: 4,
    em_risco: 1,
    estourados: 1,
    resolvidos: 1,
    resolvidos_no_prazo: 1,
    taxa_cumprimento: 100,
  });
  const [slaRisco, setSlaRisco] = useState<SlaRiskItem[]>([]);

  const [filters, setFilters] = useState({
    status: '',
    prioridade: '',
    filaId: '',
    search: '',
  });

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 3500);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [filasData, chamadosData, metricsData, riscoData, notifData, logsData] =
        await Promise.all([
          apiClient.listFilas(),
          apiClient.listChamados(),
          apiClient.getSlaMetrics(),
          apiClient.listSlaRisco(),
          apiClient.listNotifications(),
          apiClient.listAuditLogs(),
        ]);

      setFilas(filasData);
      setChamados(chamadosData);
      setSlaMetrics(metricsData);
      setSlaRisco(riscoData);
      setNotifications(notifData);
      setAuditLogs(logsData);
      setDemoMode(false);
      if (chamadosData.length > 0 && !selectedChamadoId) {
        setSelectedChamadoId(chamadosData[0].id);
      }
    } catch {
      setDemoMode(true);
      setSlaRisco(
        DEMO_CHAMADOS.filter(
          (c) => c.sla_status === 'em_risco' || c.sla_status === 'estourado',
        ).map((c) => ({
          id: c.id,
          protocolo: c.protocolo,
          titulo: c.titulo,
          fila_id: c.fila_id,
          fila_nome: c.fila_nome ?? 'Geral',
          prioridade: c.prioridade,
          status: c.status,
          solicitante_nome: c.solicitante_nome,
          responsavel_nome: c.responsavel_nome,
          sla_due_at: c.sla_due_at,
          sla_notified_at: c.sla_notified_at,
          created_at: c.created_at,
          sla_status: c.sla_status,
          sla_remaining_minutes: c.sla_remaining_minutes,
        })),
      );
    } finally {
      setLoading(false);
    }
  }, [selectedChamadoId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (demoMode || !selectedChamadoId) return;
    void apiClient
      .getChamadoDetail(selectedChamadoId)
      .then((res) => {
        setComentariosMap((prev) => ({
          ...prev,
          [selectedChamadoId]: res.comentarios,
        }));
      })
      .catch(() => undefined);
  }, [demoMode, selectedChamadoId]);

  const filteredChamados = useMemo(() => {
    return chamados.filter((c) => {
      if (filters.status && c.status !== filters.status) return false;
      if (filters.prioridade && c.prioridade !== filters.prioridade) return false;
      if (filters.filaId && c.fila_id !== filters.filaId) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          c.titulo.toLowerCase().includes(q) ||
          c.protocolo.toLowerCase().includes(q) ||
          c.solicitante_nome.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [chamados, filters]);

  const selectedChamado = useMemo(
    () => chamados.find((c) => c.id === selectedChamadoId) ?? filteredChamados[0] ?? null,
    [chamados, filteredChamados, selectedChamadoId],
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.lida).length,
    [notifications],
  );

  async function handleDispatchAlerts() {
    setDispatching(true);
    try {
      if (demoMode) {
        showToast('Modo demonstração: 1 alerta pendente de SLA simulado.');
        return;
      }
      const res = await apiClient.dispatchSlaAlerts();
      showToast(
        res.dispatched > 0
          ? `${res.dispatched} alerta(s) disparado(s): ${res.protocols.join(', ')}`
          : 'Todos os chamados em risco já foram notificados.',
      );
      await loadAll();
    } finally {
      setDispatching(false);
    }
  }

  async function handleCreateChamado(payload: {
    titulo: string;
    descricao: string;
    filaId: string;
    prioridade: ChamadoPrioridade;
    solicitanteNome: string;
    solicitanteEmail: string;
  }) {
    if (demoMode) {
      const fila = filas.find((f) => f.id === payload.filaId) ?? filas[0];
      const slaMin =
        payload.prioridade === 'critica'
          ? fila.sla_critica_min
          : payload.prioridade === 'alta'
            ? fila.sla_alta_min
            : payload.prioridade === 'media'
              ? fila.sla_media_min
              : fila.sla_baixa_min;
      const newTicket: Chamado = {
        id: crypto.randomUUID(),
        protocolo: `PD-2026-${Math.floor(1000 + Math.random() * 8999)}`,
        titulo: payload.titulo,
        descricao: payload.descricao,
        fila_id: fila.id,
        fila_nome: fila.nome,
        fila_slug: fila.slug,
        prioridade: payload.prioridade,
        status: 'aberto',
        solicitante_nome: payload.solicitanteNome,
        solicitante_email: payload.solicitanteEmail,
        responsavel_id: null,
        responsavel_nome: null,
        sla_due_at: new Date(Date.now() + slaMin * 60_000).toISOString(),
        sla_notified_at: null,
        resolved_at: null,
        closed_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        sla_status: 'ok',
        sla_remaining_minutes: slaMin,
        allowed_next_statuses: ALLOWED_TRANSITIONS.aberto,
      };
      setChamados((prev) => [newTicket, ...prev]);
      setSelectedChamadoId(newTicket.id);
      showToast(`Chamado ${newTicket.protocolo} criado (modo demo).`);
      return;
    }

    const created = await apiClient.createChamado(payload);
    showToast(`Chamado ${created.protocolo} criado com sucesso.`);
    setSelectedChamadoId(created.id);
    await loadAll();
  }

  async function handleTransitionStatus(id: string, nextStatus: ChamadoStatus) {
    if (demoMode) {
      setChamados((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                status: nextStatus,
                allowed_next_statuses: ALLOWED_TRANSITIONS[nextStatus],
              }
            : c,
        ),
      );
      showToast(`Status atualizado para ${nextStatus} (modo demo).`);
      return;
    }

    await apiClient.updateChamadoStatus(id, nextStatus);
    showToast(`Status atualizado para ${nextStatus}.`);
    await loadAll();
  }

  async function handleAssign(id: string, responsavelNome: string) {
    if (demoMode) {
      setChamados((prev) =>
        prev.map((c) => (c.id === id ? { ...c, responsavel_nome: responsavelNome } : c)),
      );
      showToast(`Chamado atribuído a ${responsavelNome} (modo demo).`);
      return;
    }

    await apiClient.assignChamado(id, responsavelNome);
    showToast(`Chamado atribuído a ${responsavelNome}.`);
    await loadAll();
  }

  async function handleAddComentario(
    id: string,
    payload: { autorNome: string; conteudo: string; interno: boolean },
  ) {
    if (demoMode) {
      const comment: Comentario = {
        id: crypto.randomUUID(),
        chamado_id: id,
        autor_id: null,
        autor_nome: payload.autorNome,
        conteudo: payload.conteudo,
        interno: payload.interno,
        created_at: new Date().toISOString(),
      };
      setComentariosMap((prev) => ({
        ...prev,
        [id]: [...(prev[id] ?? []), comment],
      }));
      return;
    }

    const created = await apiClient.createComentario(id, payload);
    setComentariosMap((prev) => ({
      ...prev,
      [id]: [...(prev[id] ?? []), created],
    }));
  }

  async function handleCreateFila(payload: {
    nome: string;
    descricao: string;
    sla_critica_min: number;
    sla_alta_min: number;
    sla_media_min: number;
    sla_baixa_min: number;
  }) {
    if (demoMode) {
      const newFila: Fila = {
        id: crypto.randomUUID(),
        nome: payload.nome,
        slug: payload.nome.toLowerCase().replace(/\s+/g, '-'),
        descricao: payload.descricao,
        sla_critica_min: payload.sla_critica_min,
        sla_alta_min: payload.sla_alta_min,
        sla_media_min: payload.sla_media_min,
        sla_baixa_min: payload.sla_baixa_min,
        ativa: true,
        chamados_ativos: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setFilas((prev) => [...prev, newFila]);
      showToast(`Fila "${newFila.nome}" criada (modo demo).`);
      return;
    }

    await apiClient.createFila(payload);
    showToast(`Fila "${payload.nome}" criada com sucesso.`);
    await loadAll();
  }

  async function handleUpdateFila(
    id: string,
    payload: {
      sla_critica_min: number;
      sla_alta_min: number;
      sla_media_min: number;
      sla_baixa_min: number;
    },
  ) {
    if (demoMode) {
      setFilas((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...payload } : f)),
      );
      showToast('Regras de SLA atualizadas (modo demo).');
      return;
    }

    await apiClient.updateFila(id, payload);
    showToast('Regras de SLA atualizadas.');
    await loadAll();
  }

  async function handleMarkNotificationRead(id: string) {
    if (demoMode) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, lida: true } : n)),
      );
      return;
    }

    await apiClient.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, lida: true } : n)),
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Zap size={20} />
          </div>
          <div>
            <div className="brand-title">Pulse Desk</div>
            <div className="brand-sub">SLA & Queue Ops</div>
          </div>
        </div>

        <nav className="nav-list">
          <button
            className={`nav-item ${activeTab === 'monitor' ? 'active' : ''}`}
            onClick={() => setActiveTab('monitor')}
          >
            <span className="nav-item-left">
              <Activity size={17} />
              Monitor de SLA
            </span>
            {slaMetrics.estourados > 0 && (
              <span className="nav-pill">{slaMetrics.estourados}</span>
            )}
          </button>

          <button
            className={`nav-item ${activeTab === 'chamados' ? 'active' : ''}`}
            onClick={() => setActiveTab('chamados')}
          >
            <span className="nav-item-left">
              <Inbox size={17} />
              Chamados
            </span>
            <span className="nav-pill cyan">{chamados.length}</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'filas' ? 'active' : ''}`}
            onClick={() => setActiveTab('filas')}
          >
            <span className="nav-item-left">
              <Layers size={17} />
              Filas & SLA
            </span>
          </button>

          <button
            className={`nav-item ${activeTab === 'notificacoes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notificacoes')}
          >
            <span className="nav-item-left">
              <Bell size={17} />
              Notificações & Log
            </span>
            {unreadCount > 0 && <span className="nav-pill">{unreadCount}</span>}
          </button>
        </nav>

        <div style={{ marginTop: 'auto', padding: '12px 8px' }} className="muted">
          Status API:{' '}
          <strong style={{ color: demoMode ? '#fbbf24' : '#34d399' }}>
            {demoMode ? 'Demo Offline' : 'Conectado'}
          </strong>
        </div>
      </aside>

      <main className="main-content">
        {demoMode && (
          <div className="demo-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <AlertCircle size={18} />
              <span>
                <strong>Modo Demonstração Ativo:</strong> a API Express não respondeu no endpoint
                configurado. Você pode explorar todas as telas com dados simulados ou iniciar o
                backend em <code>localhost:3002</code>.
              </span>
            </div>
            <button className="btn btn-sm" onClick={() => void loadAll()}>
              Reconectar
            </button>
          </div>
        )}

        {toast && (
          <div
            className="card"
            style={{
              padding: '10px 14px',
              borderColor: 'var(--border-strong)',
              color: 'var(--cyan)',
              fontSize: '0.86rem',
            }}
          >
            {toast}
          </div>
        )}

        {activeTab === 'monitor' && (
          <MonitorSlaView
            metrics={slaMetrics}
            riscoItems={slaRisco}
            loading={loading}
            dispatching={dispatching}
            onRefresh={() => void loadAll()}
            onDispatchAlerts={() => void handleDispatchAlerts()}
            onSelectChamado={(id) => {
              setSelectedChamadoId(id);
              setActiveTab('chamados');
            }}
          />
        )}

        {activeTab === 'chamados' && (
          <ChamadosView
            chamados={filteredChamados}
            filas={filas}
            selectedChamado={selectedChamado}
            comentarios={
              selectedChamado ? (comentariosMap[selectedChamado.id] ?? []) : []
            }
            filters={filters}
            onFiltersChange={setFilters}
            onSelectChamado={(c) => setSelectedChamadoId(c.id)}
            onCreateChamado={handleCreateChamado}
            onTransitionStatus={handleTransitionStatus}
            onAssign={handleAssign}
            onAddComentario={handleAddComentario}
          />
        )}

        {activeTab === 'filas' && (
          <FilasView
            filas={filas}
            onCreateFila={handleCreateFila}
            onUpdateFila={handleUpdateFila}
          />
        )}

        {activeTab === 'notificacoes' && (
          <NotificationsAuditView
            notifications={notifications}
            auditLogs={auditLogs}
            onMarkRead={handleMarkNotificationRead}
          />
        )}
      </main>
    </div>
  );
}

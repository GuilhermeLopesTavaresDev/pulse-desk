import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  apiClient,
  DEMO_AUDIT_LOGS,
  DEMO_CHAMADOS,
  DEMO_COMENTARIOS,
  DEMO_FILAS,
  DEMO_NOTIFICATIONS,
} from '../services/api';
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
} from '../types';
import { ALLOWED_TRANSITIONS } from '../utils/formatters';

export interface TicketFilters {
  status: string;
  prioridade: string;
  filaId: string;
  search: string;
}

function buildDemoRiskItems(list: Chamado[]): SlaRiskItem[] {
  return list
    .filter((c) => c.sla_status === 'em_risco' || c.sla_status === 'estourado')
    .sort((a, b) => a.sla_remaining_minutes - b.sla_remaining_minutes)
    .map((c) => ({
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
    }));
}

function getFilaSlaMinutes(fila: Fila, prioridade: ChamadoPrioridade): number {
  const map: Record<ChamadoPrioridade, number> = {
    critica: fila.sla_critica_min,
    alta: fila.sla_alta_min,
    media: fila.sla_media_min,
    baixa: fila.sla_baixa_min,
  };
  return map[prioridade];
}

export function usePulseDesk() {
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
  const [slaRisco, setSlaRisco] = useState<SlaRiskItem[]>(() =>
    buildDemoRiskItems(DEMO_CHAMADOS),
  );
  const [filters, setFilters] = useState<TicketFilters>({
    status: '',
    prioridade: '',
    filaId: '',
    search: '',
  });

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 3200);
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
      setSlaRisco(buildDemoRiskItems(DEMO_CHAMADOS));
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
    const q = filters.search.trim().toLowerCase();
    return chamados.filter((c) => {
      if (filters.status && c.status !== filters.status) return false;
      if (filters.prioridade && c.prioridade !== filters.prioridade) return false;
      if (filters.filaId && c.fila_id !== filters.filaId) return false;
      if (!q) return true;
      return (
        c.titulo.toLowerCase().includes(q) ||
        c.protocolo.toLowerCase().includes(q) ||
        c.solicitante_nome.toLowerCase().includes(q)
      );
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

  const handleDispatchAlerts = useCallback(async () => {
    setDispatching(true);
    try {
      if (demoMode) {
        showToast('Modo Demo: alerta de SLA disparado para chamados em risco.');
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
  }, [demoMode, loadAll, showToast]);

  const handleCreateChamado = useCallback(
    async (payload: {
      titulo: string;
      descricao: string;
      filaId: string;
      prioridade: ChamadoPrioridade;
      solicitanteNome: string;
      solicitanteEmail: string;
    }) => {
      if (demoMode) {
        const fila = filas.find((f) => f.id === payload.filaId) ?? filas[0];
        const slaMin = getFilaSlaMinutes(fila, payload.prioridade);
        const nowIso = new Date().toISOString();
        const ticket: Chamado = {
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
          created_at: nowIso,
          updated_at: nowIso,
          sla_status: 'ok',
          sla_remaining_minutes: slaMin,
          allowed_next_statuses: ALLOWED_TRANSITIONS.aberto,
        };
        setChamados((prev) => [ticket, ...prev]);
        setSelectedChamadoId(ticket.id);
        showToast(`Chamado ${ticket.protocolo} aberto.`);
        return;
      }
      const created = await apiClient.createChamado(payload);
      setSelectedChamadoId(created.id);
      showToast(`Chamado ${created.protocolo} aberto.`);
      await loadAll();
    },
    [demoMode, filas, loadAll, showToast],
  );

  const handleTransitionStatus = useCallback(
    async (id: string, nextStatus: ChamadoStatus) => {
      if (demoMode) {
        setChamados((prev) =>
          prev.map((c) =>
            c.id === id
              ? { ...c, status: nextStatus, allowed_next_statuses: ALLOWED_TRANSITIONS[nextStatus] }
              : c,
          ),
        );
        showToast(`Status atualizado para ${nextStatus.replace('_', ' ')}.`);
        return;
      }
      await apiClient.updateChamadoStatus(id, nextStatus);
      showToast(`Status atualizado para ${nextStatus.replace('_', ' ')}.`);
      await loadAll();
    },
    [demoMode, loadAll, showToast],
  );

  const handleAssign = useCallback(
    async (id: string, responsavelNome: string) => {
      if (demoMode) {
        setChamados((prev) =>
          prev.map((c) => (c.id === id ? { ...c, responsavel_nome: responsavelNome } : c)),
        );
        showToast(`Responsável atualizado: ${responsavelNome}.`);
        return;
      }
      await apiClient.assignChamado(id, responsavelNome);
      showToast(`Responsável atualizado: ${responsavelNome}.`);
      await loadAll();
    },
    [demoMode, loadAll, showToast],
  );

  const handleAddComentario = useCallback(
    async (
      id: string,
      payload: { autorNome: string; conteudo: string; interno: boolean },
    ) => {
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
        setComentariosMap((prev) => ({ ...prev, [id]: [...(prev[id] ?? []), comment] }));
        return;
      }
      const created = await apiClient.createComentario(id, payload);
      setComentariosMap((prev) => ({ ...prev, [id]: [...(prev[id] ?? []), created] }));
    },
    [demoMode],
  );

  const handleCreateFila = useCallback(
    async (payload: {
      nome: string;
      descricao: string;
      sla_critica_min: number;
      sla_alta_min: number;
      sla_media_min: number;
      sla_baixa_min: number;
    }) => {
      if (demoMode) {
        const nowIso = new Date().toISOString();
        const fila: Fila = {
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
          created_at: nowIso,
          updated_at: nowIso,
        };
        setFilas((prev) => [...prev, fila]);
        showToast(`Fila "${fila.nome}" criada.`);
        return;
      }
      await apiClient.createFila(payload);
      showToast(`Fila "${payload.nome}" criada.`);
      await loadAll();
    },
    [demoMode, loadAll, showToast],
  );

  const handleUpdateFila = useCallback(
    async (
      id: string,
      payload: {
        sla_critica_min: number;
        sla_alta_min: number;
        sla_media_min: number;
        sla_baixa_min: number;
      },
    ) => {
      if (demoMode) {
        setFilas((prev) => prev.map((f) => (f.id === id ? { ...f, ...payload } : f)));
        showToast('Matriz de SLA atualizada.');
        return;
      }
      await apiClient.updateFila(id, payload);
      showToast('Matriz de SLA atualizada.');
      await loadAll();
    },
    [demoMode, loadAll, showToast],
  );

  const handleMarkNotificationRead = useCallback(
    async (id: string) => {
      if (!demoMode) {
        await apiClient.markNotificationRead(id);
      }
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, lida: true } : n)));
    },
    [demoMode],
  );

  return {
    demoMode,
    loading,
    dispatching,
    toast,
    filas,
    chamados,
    filteredChamados,
    selectedChamado,
    selectedComentarios: selectedChamado ? (comentariosMap[selectedChamado.id] ?? []) : [],
    notifications,
    auditLogs,
    slaMetrics,
    slaRisco,
    filters,
    unreadCount,
    setFilters,
    setSelectedChamadoId,
    loadAll,
    handleDispatchAlerts,
    handleCreateChamado,
    handleTransitionStatus,
    handleAssign,
    handleAddComentario,
    handleCreateFila,
    handleUpdateFila,
    handleMarkNotificationRead,
  };
}

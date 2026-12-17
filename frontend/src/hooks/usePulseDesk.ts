import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiClient } from '../services/api';
import {
  AuditLogItem,
  Chamado,
  ChamadoPrioridade,
  ChamadoStatus,
  Comentario,
  Fila,
  FuncionarioOption,
  FuncionarioWithStats,
  NotificationItem,
  PerfilWithPermissoes,
  PermissionAction,
  PermissionMap,
  ScreenKey,
  SlaMetrics,
  SlaRiskItem,
  TableColumnConfig,
  TableConfigPayload,
  TableKey,
  TenantSettings,
} from '../types';

export interface TicketFilters {
  status: string;
  prioridade: string;
  filaId: string;
  search: string;
}

const EMPTY_SLA_METRICS: SlaMetrics = {
  total_abertos: 0,
  em_risco: 0,
  estourados: 0,
  resolvidos: 0,
  resolvidos_no_prazo: 0,
  taxa_cumprimento: 100,
};

interface UsePulseDeskOptions {
  enabled: boolean;
  can: (screen: ScreenKey, action: PermissionAction) => boolean;
  onSettingsUpdated: (settings: TenantSettings) => void;
  onTablePrefUpdated: (
    scope: 'user' | 'tenant',
    tableKey: TableKey,
    config: TableConfigPayload | null,
  ) => void;
}

function fetchIfAllowed<T>(allowed: boolean, fn: () => Promise<T>, fallback: T): Promise<T> {
  return allowed ? fn() : Promise.resolve(fallback);
}

export function usePulseDesk({
  enabled,
  can,
  onSettingsUpdated,
  onTablePrefUpdated,
}: UsePulseDeskOptions) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dispatching, setDispatching] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [filas, setFilas] = useState<Fila[]>([]);
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [selectedChamadoId, setSelectedChamadoId] = useState<string | null>(null);
  const [comentariosMap, setComentariosMap] = useState<Record<string, Comentario[]>>({});
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [slaMetrics, setSlaMetrics] = useState<SlaMetrics>(EMPTY_SLA_METRICS);
  const [slaRisco, setSlaRisco] = useState<SlaRiskItem[]>([]);
  const [funcionarios, setFuncionarios] = useState<FuncionarioWithStats[]>([]);
  const [funcionarioOptions, setFuncionarioOptions] = useState<FuncionarioOption[]>([]);
  const [perfis, setPerfis] = useState<PerfilWithPermissoes[]>([]);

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

  const loadAll = useCallback(
    async (silent = false) => {
      if (!enabled) return;
      if (!silent) {
        setLoading(true);
        setError(null);
      }

      try {
        const [
          filasData,
          chamadosData,
          metricsData,
          riscoData,
          notifData,
          logsData,
          funcData,
          funcOpts,
          perfisData,
        ] = await Promise.all([
          fetchIfAllowed(can('filas', 'view'), () => apiClient.listFilas(), []),
          fetchIfAllowed(can('chamados', 'view'), () => apiClient.listChamados(), []),
          fetchIfAllowed(can('monitor_sla', 'view'), () => apiClient.getSlaMetrics(), EMPTY_SLA_METRICS),
          fetchIfAllowed(can('monitor_sla', 'view'), () => apiClient.listSlaRisco(), []),
          apiClient.listNotifications(),
          fetchIfAllowed(can('auditoria', 'view'), () => apiClient.listAuditLogs(), []),
          fetchIfAllowed(can('funcionarios', 'view'), () => apiClient.listFuncionarios(), []),
          apiClient.listFuncionarioOptions(),
          fetchIfAllowed(can('perfis', 'view'), () => apiClient.listPerfis(), []),
        ]);

        setFilas(filasData);
        setChamados(chamadosData);
        setSlaMetrics(metricsData);
        setSlaRisco(riscoData);
        setNotifications(notifData);
        setAuditLogs(logsData);
        setFuncionarios(funcData);
        setFuncionarioOptions(funcOpts);
        setPerfis(perfisData);
        setError(null);
      } catch (err) {
        if (!silent) {
          setError(err instanceof Error ? err.message : 'Falha ao carregar dados da API.');
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [can, enabled],
  );

  useEffect(() => {
    if (!enabled) {
      setFilas([]);
      setChamados([]);
      setSelectedChamadoId(null);
      setComentariosMap({});
      setNotifications([]);
      setAuditLogs([]);
      setSlaMetrics(EMPTY_SLA_METRICS);
      setSlaRisco([]);
      setFuncionarios([]);
      setFuncionarioOptions([]);
      setPerfis([]);
      setError(null);
      return;
    }
    void loadAll(false);
  }, [enabled, loadAll]);

  // Silent 60s background refresh for live SLA & notifications (paused when tab is hidden)
  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void loadAll(true);
      }
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [enabled, loadAll]);

  useEffect(() => {
    if (!enabled || !selectedChamadoId || !can('chamados', 'view')) return;
    void apiClient
      .getChamadoDetail(selectedChamadoId)
      .then((res) => {
        setComentariosMap((prev) => ({
          ...prev,
          [selectedChamadoId]: res.comentarios,
        }));
      })
      .catch(() => undefined);
  }, [can, enabled, selectedChamadoId]);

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
      const res = await apiClient.dispatchSlaAlerts();
      showToast(
        res.dispatched > 0
          ? `${res.dispatched} alerta(s) disparado(s): ${res.protocols.join(', ')}`
          : 'Todos os chamados em risco já foram notificados.',
      );
      await loadAll(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao disparar alertas.');
    } finally {
      setDispatching(false);
    }
  }, [loadAll, showToast]);

  const handleCreateChamado = useCallback(
    async (payload: {
      titulo: string;
      descricao: string;
      filaId: string;
      prioridade: ChamadoPrioridade;
      solicitanteNome: string;
      solicitanteEmail: string;
    }) => {
      const created = await apiClient.createChamado(payload);
      setSelectedChamadoId(created.id);
      showToast(`Chamado ${created.protocolo} aberto.`);
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleUpdateChamado = useCallback(
    async (
      id: string,
      payload: {
        titulo?: string;
        descricao?: string;
        filaId?: string;
        prioridade?: ChamadoPrioridade;
        solicitanteNome?: string;
        solicitanteEmail?: string;
      },
    ) => {
      await apiClient.updateChamado(id, payload);
      showToast('Chamado atualizado.');
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleDeleteChamado = useCallback(
    async (id: string) => {
      await apiClient.deleteChamado(id);
      if (selectedChamadoId === id) {
        setSelectedChamadoId(null);
      }
      showToast('Chamado removido.');
      await loadAll(true);
    },
    [loadAll, selectedChamadoId, showToast],
  );

  const handleTransitionStatus = useCallback(
    async (id: string, nextStatus: ChamadoStatus) => {
      await apiClient.updateChamadoStatus(id, nextStatus);
      showToast(`Status atualizado para ${nextStatus.replace('_', ' ')}.`);
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleAssign = useCallback(
    async (id: string, payload: { responsavelId?: string | null; responsavelNome: string }) => {
      await apiClient.assignChamado(id, payload);
      showToast(`Responsável atualizado: ${payload.responsavelNome}.`);
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleAddComentario = useCallback(
    async (id: string, payload: { conteudo: string; interno: boolean }) => {
      const created = await apiClient.createComentario(id, payload);
      setComentariosMap((prev) => ({ ...prev, [id]: [...(prev[id] ?? []), created] }));
      showToast('Atualização publicada na timeline.');
    },
    [showToast],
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
      await apiClient.createFila(payload);
      showToast(`Fila "${payload.nome}" criada.`);
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleUpdateFila = useCallback(
    async (
      id: string,
      payload: Partial<{
        nome: string;
        descricao: string;
        sla_critica_min: number;
        sla_alta_min: number;
        sla_media_min: number;
        sla_baixa_min: number;
        ativa: boolean;
      }>,
    ) => {
      await apiClient.updateFila(id, payload);
      showToast('Fila atualizada.');
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleDeleteFila = useCallback(
    async (id: string) => {
      await apiClient.deleteFila(id);
      showToast('Fila removida.');
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleCreateFuncionario = useCallback(
    async (payload: {
      name: string;
      email: string;
      cargo: string;
      perfil_id: string;
      password: string;
      active: boolean;
    }) => {
      await apiClient.createFuncionario(payload);
      showToast(`Funcionário "${payload.name}" cadastrado.`);
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleUpdateFuncionario = useCallback(
    async (
      id: string,
      payload: {
        name?: string;
        email?: string;
        cargo?: string;
        perfil_id?: string;
        password?: string;
        active?: boolean;
      },
    ) => {
      await apiClient.updateFuncionario(id, payload);
      showToast('Funcionário atualizado.');
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleDeleteFuncionario = useCallback(
    async (id: string) => {
      await apiClient.deleteFuncionario(id);
      showToast('Funcionário removido.');
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleCreatePerfil = useCallback(
    async (payload: { nome: string; descricao: string; permissoes: Partial<PermissionMap> }) => {
      await apiClient.createPerfil(payload);
      showToast(`Perfil "${payload.nome}" criado.`);
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleUpdatePerfil = useCallback(
    async (
      id: string,
      payload: { nome?: string; descricao?: string; permissoes?: Partial<PermissionMap> },
    ) => {
      await apiClient.updatePerfil(id, payload);
      showToast('Perfil atualizado.');
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleDeletePerfil = useCallback(
    async (id: string) => {
      await apiClient.deletePerfil(id);
      showToast('Perfil removido.');
      await loadAll(true);
    },
    [loadAll, showToast],
  );

  const handleUpdateTema = useCallback(
    async (payload: {
      brand_name?: string;
      accent_color?: string;
      theme_mode?: 'dark' | 'light';
      density?: 'comfortable' | 'compact';
    }) => {
      const updated = await apiClient.updateTema(payload);
      onSettingsUpdated(updated);
      showToast('Aparência da organização salva.');
    },
    [onSettingsUpdated, showToast],
  );

  const handleSaveTableConfig = useCallback(
    async (
      tableKey: TableKey,
      columns: TableColumnConfig[],
      scope: 'user' | 'tenant' = 'user',
    ) => {
      const res = await apiClient.saveTableConfig(tableKey, { scope, columns });
      onTablePrefUpdated(res.scope, res.tableKey, res.config);
      showToast(
        scope === 'tenant'
          ? 'Padrão de colunas da empresa salvo.'
          : 'Preferência de colunas salva.',
      );
    },
    [onTablePrefUpdated, showToast],
  );

  const handleResetTableConfig = useCallback(
    async (tableKey: TableKey) => {
      await apiClient.resetTableConfig(tableKey);
      onTablePrefUpdated('user', tableKey, null);
      showToast('Colunas restauradas para o padrão.');
    },
    [onTablePrefUpdated, showToast],
  );

  const handleMarkNotificationRead = useCallback(async (id: string) => {
    await apiClient.markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, lida: true } : n)));
  }, []);

  return {
    loading,
    error,
    clearError: () => setError(null),
    dispatching,
    toast,
    showToast,
    filas,
    chamados,
    filteredChamados,
    selectedChamado,
    selectedComentarios: selectedChamado ? (comentariosMap[selectedChamado.id] ?? []) : [],
    notifications,
    auditLogs,
    slaMetrics,
    slaRisco,
    funcionarios,
    funcionarioOptions,
    perfis,
    filters,
    unreadCount,
    setFilters,
    setSelectedChamadoId,
    loadAll,
    handleDispatchAlerts,
    handleCreateChamado,
    handleUpdateChamado,
    handleDeleteChamado,
    handleTransitionStatus,
    handleAssign,
    handleAddComentario,
    handleCreateFila,
    handleUpdateFila,
    handleDeleteFila,
    handleCreateFuncionario,
    handleUpdateFuncionario,
    handleDeleteFuncionario,
    handleCreatePerfil,
    handleUpdatePerfil,
    handleDeletePerfil,
    handleUpdateTema,
    handleSaveTableConfig,
    handleResetTableConfig,
    handleMarkNotificationRead,
  };
}

import {
  AuditLogItem,
  AuthSessionResponse,
  Chamado,
  ChamadoPrioridade,
  ChamadoStatus,
  Comentario,
  Fila,
  FuncionarioOption,
  FuncionarioWithStats,
  KpiGlobalData,
  KpiPessoalData,
  KpiRange,
  NotificationItem,
  PerfilWithPermissoes,
  PermissionMap,
  SlaMetrics,
  SlaRiskItem,
  TableColumnConfig,
  TableConfigPayload,
  TableKey,
  TenantSelectionResponse,
  TenantSettings,
  UserTablePreferencesMap,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || '/api';
const TOKEN_KEY = 'pulsedesk_token';

let unauthorizedHandler: (() => void) | null = null;

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

interface ErrorBody {
  message?: string;
  issues?: Array<{ path?: string; message?: string }>;
}

function extractErrorMessage(body: ErrorBody, status: number): string {
  if (Array.isArray(body.issues) && body.issues.length > 0) {
    const first = body.issues[0];
    return first.path ? `${first.path}: ${first.message}` : (first.message ?? `Erro HTTP ${status}`);
  }
  return body.message || `Erro HTTP ${status}`;
}

async function requestJson<T>(
  path: string,
  init?: RequestInit,
  options?: { skipAuthRedirect?: boolean },
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(init?.headers as Record<string, string> | undefined),
  };

  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (!response.ok) {
    if (response.status === 401 && !options?.skipAuthRedirect) {
      clearStoredToken();
      unauthorizedHandler?.();
    }
    const body = (await response.json().catch(() => ({}))) as ErrorBody;
    throw new Error(extractErrorMessage(body, response.status));
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  // Auth
  async registerTenant(payload: {
    empresaNome: string;
    empresaSlug?: string;
    adminNome: string;
    cargo?: string;
    email: string;
    password: string;
  }): Promise<AuthSessionResponse> {
    return requestJson<AuthSessionResponse>(
      '/auth/register-tenant',
      { method: 'POST', body: JSON.stringify(payload) },
      { skipAuthRedirect: true },
    );
  },

  async login(payload: {
    email: string;
    password: string;
    tenantSlug?: string;
  }): Promise<AuthSessionResponse | TenantSelectionResponse> {
    return requestJson<AuthSessionResponse | TenantSelectionResponse>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify(payload) },
      { skipAuthRedirect: true },
    );
  },

  async me(): Promise<Omit<AuthSessionResponse, 'token'>> {
    return requestJson<Omit<AuthSessionResponse, 'token'>>('/auth/me');
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ updated: boolean }> {
    return requestJson<{ updated: boolean }>('/auth/password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // Perfis
  async listPerfis(): Promise<PerfilWithPermissoes[]> {
    const res = await requestJson<{ data: PerfilWithPermissoes[] }>('/perfis');
    return res.data;
  },

  async createPerfil(payload: {
    nome: string;
    descricao: string;
    permissoes: Partial<PermissionMap>;
  }): Promise<PerfilWithPermissoes> {
    const res = await requestJson<{ data: PerfilWithPermissoes }>('/perfis', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updatePerfil(
    id: string,
    payload: {
      nome?: string;
      descricao?: string;
      permissoes?: Partial<PermissionMap>;
    },
  ): Promise<PerfilWithPermissoes> {
    const res = await requestJson<{ data: PerfilWithPermissoes }>(`/perfis/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deletePerfil(id: string): Promise<void> {
    await requestJson<{ deleted: boolean }>(`/perfis/${id}`, { method: 'DELETE' });
  },

  // Funcionários
  async listFuncionarios(): Promise<FuncionarioWithStats[]> {
    const res = await requestJson<{ data: FuncionarioWithStats[] }>('/funcionarios');
    return res.data;
  },

  async listFuncionarioOptions(): Promise<FuncionarioOption[]> {
    const res = await requestJson<{ data: FuncionarioOption[] }>('/funcionarios/options');
    return res.data;
  },

  async createFuncionario(payload: {
    name: string;
    email: string;
    cargo: string;
    perfil_id: string;
    password: string;
    active?: boolean;
  }): Promise<FuncionarioWithStats> {
    const res = await requestJson<{ data: FuncionarioWithStats }>('/funcionarios', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateFuncionario(
    id: string,
    payload: {
      name?: string;
      email?: string;
      cargo?: string;
      perfil_id?: string;
      password?: string;
      active?: boolean;
    },
  ): Promise<FuncionarioWithStats> {
    const res = await requestJson<{ data: FuncionarioWithStats }>(`/funcionarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deleteFuncionario(id: string): Promise<void> {
    await requestJson<{ deleted: boolean }>(`/funcionarios/${id}`, { method: 'DELETE' });
  },

  // KPIs
  async getKpiPessoal(range: KpiRange): Promise<KpiPessoalData> {
    const res = await requestJson<{ data: KpiPessoalData }>(`/kpis/pessoal?range=${range}`);
    return res.data;
  },

  async getKpiGlobal(range: KpiRange): Promise<KpiGlobalData> {
    const res = await requestJson<{ data: KpiGlobalData }>(`/kpis/global?range=${range}`);
    return res.data;
  },

  // Configurações
  async getConfiguracoes(): Promise<{
    tenantSettings: TenantSettings;
    userTablePreferences: UserTablePreferencesMap;
  }> {
    const res = await requestJson<{
      data: {
        tenantSettings: TenantSettings;
        userTablePreferences: UserTablePreferencesMap;
      };
    }>('/configuracoes');
    return res.data;
  },

  async updateTema(payload: {
    brand_name?: string;
    accent_color?: string;
    theme_mode?: 'dark' | 'light';
    density?: 'comfortable' | 'compact';
  }): Promise<TenantSettings> {
    const res = await requestJson<{ data: TenantSettings }>('/configuracoes/tema', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async saveTableConfig(
    tableKey: TableKey,
    payload: {
      scope: 'user' | 'tenant';
      columns: TableColumnConfig[];
      density?: 'comfortable' | 'compact';
    },
  ): Promise<{ scope: 'user' | 'tenant'; tableKey: TableKey; config: TableConfigPayload }> {
    const res = await requestJson<{
      data: { scope: 'user' | 'tenant'; tableKey: TableKey; config: TableConfigPayload };
    }>(`/configuracoes/tabelas/${tableKey}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async resetTableConfig(tableKey: TableKey): Promise<{ reset: boolean; tableKey: TableKey }> {
    const res = await requestJson<{ data: { reset: boolean; tableKey: TableKey } }>(
      `/configuracoes/tabelas/${tableKey}`,
      { method: 'DELETE' },
    );
    return res.data;
  },

  // Filas
  async listFilas(): Promise<Fila[]> {
    const res = await requestJson<{ data: Fila[] }>('/filas');
    return res.data;
  },

  async createFila(payload: {
    nome: string;
    descricao: string;
    sla_critica_min: number;
    sla_alta_min: number;
    sla_media_min: number;
    sla_baixa_min: number;
  }): Promise<Fila> {
    const res = await requestJson<{ data: Fila }>('/filas', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateFila(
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
  ): Promise<Fila> {
    const res = await requestJson<{ data: Fila }>(`/filas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deleteFila(id: string): Promise<void> {
    await requestJson<{ deleted: boolean }>(`/filas/${id}`, { method: 'DELETE' });
  },

  // Chamados
  async listChamados(filters?: {
    status?: string;
    prioridade?: string;
    filaId?: string;
    search?: string;
  }): Promise<Chamado[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.prioridade) params.set('prioridade', filters.prioridade);
    if (filters?.filaId) params.set('filaId', filters.filaId);
    if (filters?.search) params.set('search', filters.search);
    params.set('limit', '100');
    const queryStr = params.toString();
    const res = await requestJson<{ data: Chamado[] }>(
      `/chamados${queryStr ? `?${queryStr}` : ''}`,
    );
    return res.data;
  },

  async getChamadoDetail(id: string): Promise<{ chamado: Chamado; comentarios: Comentario[] }> {
    const res = await requestJson<{
      data: { chamado: Chamado; comentarios: Comentario[] };
    }>(`/chamados/${id}`);
    return res.data;
  },

  async createChamado(payload: {
    titulo: string;
    descricao: string;
    filaId: string;
    prioridade: ChamadoPrioridade;
    solicitanteNome: string;
    solicitanteEmail: string;
    responsavelId?: string | null;
    responsavelNome?: string | null;
  }): Promise<Chamado> {
    const res = await requestJson<{ data: Chamado }>('/chamados', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateChamado(
    id: string,
    payload: {
      titulo?: string;
      descricao?: string;
      filaId?: string;
      prioridade?: ChamadoPrioridade;
      solicitanteNome?: string;
      solicitanteEmail?: string;
    },
  ): Promise<Chamado> {
    const res = await requestJson<{ data: Chamado }>(`/chamados/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deleteChamado(id: string): Promise<void> {
    await requestJson<{ deleted: boolean }>(`/chamados/${id}`, { method: 'DELETE' });
  },

  async updateChamadoStatus(
    id: string,
    status: ChamadoStatus,
    observacao?: string,
  ): Promise<Chamado> {
    const res = await requestJson<{ data: Chamado }>(`/chamados/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, observacao }),
    });
    return res.data;
  },

  async assignChamado(
    id: string,
    payload: { responsavelId?: string | null; responsavelNome: string },
  ): Promise<Chamado> {
    const res = await requestJson<{ data: Chamado }>(`/chamados/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async createComentario(
    id: string,
    payload: { autorNome?: string; conteudo: string; interno: boolean },
  ): Promise<Comentario> {
    const res = await requestJson<{ data: Comentario }>(`/chamados/${id}/comentarios`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  // Monitor SLA
  async getSlaMetrics(): Promise<SlaMetrics> {
    const res = await requestJson<{ data: SlaMetrics }>('/monitor-sla/metrics');
    return res.data;
  },

  async listSlaRisco(): Promise<SlaRiskItem[]> {
    const res = await requestJson<{ data: SlaRiskItem[] }>('/monitor-sla/risco');
    return res.data;
  },

  async dispatchSlaAlerts(): Promise<{ dispatched: number; protocols: string[] }> {
    const res = await requestJson<{ data: { dispatched: number; protocols: string[] } }>(
      '/monitor-sla/dispatch-alerts',
      { method: 'POST', body: JSON.stringify({}) },
    );
    return res.data;
  },

  // Notifications & Audit
  async listNotifications(): Promise<NotificationItem[]> {
    const res = await requestJson<{ data: NotificationItem[] }>('/notifications');
    return res.data;
  },

  async markNotificationRead(id: string): Promise<NotificationItem> {
    const res = await requestJson<{ data: NotificationItem }>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
    return res.data;
  },

  async listAuditLogs(): Promise<AuditLogItem[]> {
    const res = await requestJson<{ data: AuditLogItem[] }>('/logs');
    return res.data;
  },
};

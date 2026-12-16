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

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || '/api';

const now = Date.now();
const mins = (m: number) => new Date(now + m * 60_000).toISOString();

export const DEMO_FILAS: Fila[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    nome: 'Infraestrutura',
    slug: 'infraestrutura',
    descricao: 'Incidentes de cloud, bancos de dados, VPN, DNS e disponibilidade de clusters.',
    sla_critica_min: 30,
    sla_alta_min: 120,
    sla_media_min: 480,
    sla_baixa_min: 1440,
    ativa: true,
    chamados_ativos: 1,
    created_at: mins(-10000),
    updated_at: mins(-10000),
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    nome: 'Financeiro',
    slug: 'financeiro',
    descricao: 'Faturamento, notas fiscais, divergências de cobrança e conciliação bancária.',
    sla_critica_min: 60,
    sla_alta_min: 240,
    sla_media_min: 720,
    sla_baixa_min: 2880,
    ativa: true,
    chamados_ativos: 1,
    created_at: mins(-10000),
    updated_at: mins(-10000),
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    nome: 'Produto',
    slug: 'produto',
    descricao: 'Bugs de interface, integrações API, webhooks e dúvidas funcionais da plataforma.',
    sla_critica_min: 45,
    sla_alta_min: 180,
    sla_media_min: 600,
    sla_baixa_min: 2160,
    ativa: true,
    chamados_ativos: 2,
    created_at: mins(-10000),
    updated_at: mins(-10000),
  },
];

export const DEMO_CHAMADOS: Chamado[] = [
  {
    id: '33333333-3333-4333-8333-333333333301',
    protocolo: 'PD-2026-0001',
    titulo: 'Latência elevada no gateway de pagamentos us-east-1',
    descricao:
      'Tempo médio de resposta subiu de 180ms para 4.2s após deploy de rotina. Clientes reportam timeout no checkout.',
    fila_id: DEMO_FILAS[0].id,
    fila_nome: 'Infraestrutura',
    fila_slug: 'infraestrutura',
    prioridade: 'critica',
    status: 'em_andamento',
    solicitante_nome: 'Mariana Silva',
    solicitante_email: 'mariana.silva@clientecorp.com',
    responsavel_id: null,
    responsavel_nome: 'Bruno Mendes',
    sla_due_at: mins(-18),
    sla_notified_at: mins(-15),
    resolved_at: null,
    closed_at: null,
    created_at: mins(-48),
    updated_at: mins(-15),
    sla_status: 'estourado',
    sla_remaining_minutes: -18,
    allowed_next_statuses: ['aguardando_cliente', 'resolvido', 'fechado'],
  },
  {
    id: '33333333-3333-4333-8333-333333333302',
    protocolo: 'PD-2026-0002',
    titulo: 'Webhook de faturas retornando HTTP 502 intermitente',
    descricao:
      'Eventos invoice.paid estão falhando na primeira entrega e exigindo retry manual no ERP do cliente.',
    fila_id: DEMO_FILAS[2].id,
    fila_nome: 'Produto',
    fila_slug: 'produto',
    prioridade: 'alta',
    status: 'aberto',
    solicitante_nome: 'Rafael Oliveira',
    solicitante_email: 'rafael@fintechplus.io',
    responsavel_id: null,
    responsavel_nome: null,
    sla_due_at: mins(22),
    sla_notified_at: null,
    resolved_at: null,
    closed_at: null,
    created_at: mins(-158),
    updated_at: mins(-158),
    sla_status: 'em_risco',
    sla_remaining_minutes: 22,
    allowed_next_statuses: ['em_andamento', 'aguardando_cliente', 'resolvido', 'fechado'],
  },
  {
    id: '33333333-3333-4333-8333-333333333303',
    protocolo: 'PD-2026-0003',
    titulo: 'Divergência de alíquota ISS na emissão de NFS-e lote março',
    descricao: 'Notas emitidas para município de São Paulo saíram com código de serviço antigo.',
    fila_id: DEMO_FILAS[1].id,
    fila_nome: 'Financeiro',
    fila_slug: 'financeiro',
    prioridade: 'alta',
    status: 'aguardando_cliente',
    solicitante_nome: 'Fernanda Lima',
    solicitante_email: 'fernanda@grupovale.com.br',
    responsavel_id: null,
    responsavel_nome: 'Carla Nogueira',
    sla_due_at: mins(145),
    sla_notified_at: null,
    resolved_at: null,
    closed_at: null,
    created_at: mins(-95),
    updated_at: mins(-50),
    sla_status: 'ok',
    sla_remaining_minutes: 145,
    allowed_next_statuses: ['em_andamento', 'resolvido', 'fechado'],
  },
  {
    id: '33333333-3333-4333-8333-333333333304',
    protocolo: 'PD-2026-0004',
    titulo: 'Exportação CSV de relatório gerencial truncando acentos',
    descricao:
      'Ao abrir no Excel Windows, colunas com UTF-8 sem BOM aparecem com caracteres quebrados.',
    fila_id: DEMO_FILAS[2].id,
    fila_nome: 'Produto',
    fila_slug: 'produto',
    prioridade: 'media',
    status: 'aberto',
    solicitante_nome: 'Lucas Prado',
    solicitante_email: 'lucas.prado@orbitlog.com',
    responsavel_id: null,
    responsavel_nome: 'Carla Nogueira',
    sla_due_at: mins(410),
    sla_notified_at: null,
    resolved_at: null,
    closed_at: null,
    created_at: mins(-190),
    updated_at: mins(-190),
    sla_status: 'ok',
    sla_remaining_minutes: 410,
    allowed_next_statuses: ['em_andamento', 'aguardando_cliente', 'resolvido', 'fechado'],
  },
  {
    id: '33333333-3333-4333-8333-333333333305',
    protocolo: 'PD-2026-0005',
    titulo: 'Renovação automática de certificado TLS do domínio api.cliente.io',
    descricao: 'Certificado validado e propagado no load balancer sem indisponibilidade.',
    fila_id: DEMO_FILAS[0].id,
    fila_nome: 'Infraestrutura',
    fila_slug: 'infraestrutura',
    prioridade: 'baixa',
    status: 'resolvido',
    solicitante_nome: 'Thiago Rocha',
    solicitante_email: 'thiago@cliente.io',
    responsavel_id: null,
    responsavel_nome: 'Bruno Mendes',
    sla_due_at: mins(800),
    sla_notified_at: null,
    resolved_at: mins(-40),
    closed_at: null,
    created_at: mins(-640),
    updated_at: mins(-40),
    sla_status: 'ok',
    sla_remaining_minutes: 800,
    allowed_next_statuses: ['em_andamento', 'fechado'],
  },
];

export const DEMO_COMENTARIOS: Record<string, Comentario[]> = {
  [DEMO_CHAMADOS[0].id]: [
    {
      id: '44444444-4444-4444-8444-444444444401',
      chamado_id: DEMO_CHAMADOS[0].id,
      autor_id: null,
      autor_nome: 'Bruno Mendes',
      conteudo:
        'Identificamos saturação no pool de conexões do read-replica. Escalando instâncias e drenando tráfego.',
      interno: false,
      created_at: mins(-25),
    },
    {
      id: '44444444-4444-4444-8444-444444444402',
      chamado_id: DEMO_CHAMADOS[0].id,
      autor_id: null,
      autor_nome: 'Ana Costa',
      conteudo: 'Nota interna: acionar plantão DBA caso p99 não normalize em 10 minutos.',
      interno: true,
      created_at: mins(-12),
    },
  ],
};

export const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '55555555-5555-4555-8555-555555555501',
    chamado_id: DEMO_CHAMADOS[0].id,
    tipo: 'sla_estourado',
    titulo: 'SLA Estourado: PD-2026-0001 (Infraestrutura)',
    mensagem:
      'O chamado crítico PD-2026-0001 excedeu o prazo de SLA em 18 minutos. Responsável: Bruno Mendes.',
    canal: 'in_app',
    lida: false,
    created_at: mins(-15),
  },
  {
    id: '55555555-5555-4555-8555-555555555502',
    chamado_id: DEMO_CHAMADOS[1].id,
    tipo: 'sla_risco',
    titulo: 'SLA em Risco: PD-2026-0002 (Produto)',
    mensagem:
      'Restam 22 minutos para o vencimento do SLA do chamado PD-2026-0002. Sem responsável atribuído.',
    canal: 'in_app',
    lida: false,
    created_at: mins(-8),
  },
  {
    id: '55555555-5555-4555-8555-555555555503',
    chamado_id: DEMO_CHAMADOS[4].id,
    tipo: 'status_alterado',
    titulo: 'Chamado PD-2026-0005 resolvido',
    mensagem: 'Bruno Mendes alterou o status do chamado PD-2026-0005 para resolvido dentro do SLA.',
    canal: 'in_app',
    lida: true,
    created_at: mins(-40),
  },
];

export const DEMO_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: '66666666-6666-4666-8666-666666666603',
    actor_id: null,
    actor_name: 'monitor_sla',
    entity: 'chamado',
    entity_id: DEMO_CHAMADOS[0].id,
    action: 'sla_alert_dispatched',
    metadata: { protocolo: 'PD-2026-0001', riskStatus: 'estourado', canal: 'in_app' },
    created_at: mins(-15),
  },
  {
    id: '66666666-6666-4666-8666-666666666602',
    actor_id: null,
    actor_name: 'Bruno Mendes',
    entity: 'chamado',
    entity_id: DEMO_CHAMADOS[0].id,
    action: 'status_changed',
    metadata: { protocolo: 'PD-2026-0001', from: 'aberto', to: 'em_andamento' },
    created_at: mins(-35),
  },
  {
    id: '66666666-6666-4666-8666-666666666601',
    actor_id: null,
    actor_name: 'Ana Costa',
    entity: 'chamado',
    entity_id: DEMO_CHAMADOS[0].id,
    action: 'created',
    metadata: { protocolo: 'PD-2026-0001', prioridade: 'critica', fila: 'Infraestrutura' },
    created_at: mins(-48),
  },
];

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message =
      (body as { message?: string }).message || `Erro HTTP ${response.status}`;
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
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
    params.set('limit', '50');
    const queryStr = params.toString();
    const res = await requestJson<{ data: Chamado[] }>(
      `/chamados${queryStr ? `?${queryStr}` : ''}`,
    );
    return res.data;
  },

  async getChamadoDetail(id: string): Promise<{ chamado: Chamado; comentarios: Comentario[] }> {
    const res = await requestJson<{ data: Chamado; comentarios: Comentario[] }>(`/chamados/${id}`);
    return { chamado: res.data, comentarios: res.comentarios };
  },

  async createChamado(payload: {
    titulo: string;
    descricao: string;
    filaId: string;
    prioridade: ChamadoPrioridade;
    solicitanteNome: string;
    solicitanteEmail: string;
    responsavelNome?: string;
  }): Promise<Chamado> {
    const res = await requestJson<{ data: Chamado }>('/chamados', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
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

  async assignChamado(id: string, responsavelNome: string): Promise<Chamado> {
    const res = await requestJson<{ data: Chamado }>(`/chamados/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ responsavelNome }),
    });
    return res.data;
  },

  async createComentario(
    id: string,
    payload: { autorNome: string; conteudo: string; interno: boolean },
  ): Promise<Comentario> {
    const res = await requestJson<{ data: Comentario }>(`/chamados/${id}/comentarios`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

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
      {
        method: 'POST',
        body: JSON.stringify({}),
      },
    );
    return res.data;
  },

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

export type ChamadoPrioridade = 'critica' | 'alta' | 'media' | 'baixa';

export type ChamadoStatus =
  | 'aberto'
  | 'em_andamento'
  | 'aguardando_cliente'
  | 'resolvido'
  | 'fechado';

export type SlaRiskStatus = 'ok' | 'em_risco' | 'estourado';

export interface Fila {
  id: string;
  nome: string;
  slug: string;
  descricao: string;
  sla_critica_min: number;
  sla_alta_min: number;
  sla_media_min: number;
  sla_baixa_min: number;
  ativa: boolean;
  chamados_ativos?: number;
  created_at: string;
  updated_at: string;
}

export interface Chamado {
  id: string;
  protocolo: string;
  titulo: string;
  descricao: string;
  fila_id: string;
  fila_nome?: string;
  fila_slug?: string;
  prioridade: ChamadoPrioridade;
  status: ChamadoStatus;
  solicitante_nome: string;
  solicitante_email: string;
  responsavel_id: string | null;
  responsavel_nome: string | null;
  sla_due_at: string;
  sla_notified_at: string | null;
  resolved_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  sla_status: SlaRiskStatus;
  sla_remaining_minutes: number;
  allowed_next_statuses: ChamadoStatus[];
}

export interface Comentario {
  id: string;
  chamado_id: string;
  autor_id: string | null;
  autor_nome: string;
  conteudo: string;
  interno: boolean;
  created_at: string;
}

export interface SlaMetrics {
  total_abertos: number;
  em_risco: number;
  estourados: number;
  resolvidos: number;
  resolvidos_no_prazo: number;
  taxa_cumprimento: number;
}

export interface SlaRiskItem {
  id: string;
  protocolo: string;
  titulo: string;
  fila_id: string;
  fila_nome: string;
  prioridade: ChamadoPrioridade;
  status: ChamadoStatus;
  solicitante_nome: string;
  responsavel_nome: string | null;
  sla_due_at: string;
  sla_notified_at: string | null;
  created_at: string;
  sla_status: SlaRiskStatus;
  sla_remaining_minutes: number;
}

export interface NotificationItem {
  id: string;
  chamado_id: string | null;
  tipo: 'sla_risco' | 'sla_estourado' | 'chamado_criado' | 'status_alterado' | 'atribuicao';
  titulo: string;
  mensagem: string;
  canal: string;
  lida: boolean;
  created_at: string;
}

export interface AuditLogItem {
  id: string;
  actor_id: string | null;
  actor_name: string;
  entity: string;
  entity_id: string;
  action: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

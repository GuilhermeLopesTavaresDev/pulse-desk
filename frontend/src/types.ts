export const ALL_SCREENS = [
  'monitor_sla',
  'chamados',
  'filas',
  'funcionarios',
  'kpi_pessoal',
  'kpi_global',
  'perfis',
  'configuracoes',
  'auditoria',
] as const;

export type ScreenKey = (typeof ALL_SCREENS)[number];
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete';

export interface ScreenPermission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export type PermissionMap = Record<ScreenKey, ScreenPermission>;

export interface AuthenticatedUser {
  id: string;
  tenantId: string;
  perfilId: string;
  perfilNome: string;
  isSystemAdmin: boolean;
  name: string;
  email: string;
  cargo: string;
  active: boolean;
  permissions: PermissionMap;
}

export interface TenantInfo {
  id: string;
  nome: string;
  slug: string;
  ativa: boolean;
}

export type TableKey = 'chamados' | 'funcionarios' | 'filas';

export interface TableColumnConfig {
  key: string;
  visible: boolean;
  order: number;
}

export interface TableConfigPayload {
  columns: TableColumnConfig[];
  density?: 'comfortable' | 'compact';
}

export interface TenantSettings {
  tenant_id: string;
  brand_name: string;
  accent_color: string;
  theme_mode: 'dark' | 'light';
  density: 'comfortable' | 'compact';
  default_table_configs: Partial<Record<TableKey, TableConfigPayload>>;
  updated_at: string;
}

export type UserTablePreferencesMap = Partial<Record<TableKey, TableConfigPayload>>;

export interface AuthSessionResponse {
  token: string;
  user: AuthenticatedUser;
  tenant: TenantInfo;
  settings: TenantSettings;
  tablePreferences: UserTablePreferencesMap;
}

export interface TenantSelectionResponse {
  requiresTenantSelection: true;
  tenants: Array<{ slug: string; nome: string }>;
}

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

export interface PerfilWithPermissoes {
  id: string;
  tenant_id: string;
  nome: string;
  descricao: string;
  is_system_admin: boolean;
  total_usuarios: number;
  permissoes: PermissionMap;
  created_at: string;
  updated_at: string;
}

export interface FuncionarioWithStats {
  id: string;
  tenant_id: string;
  perfil_id: string;
  perfil_nome: string;
  is_system_admin: boolean;
  name: string;
  email: string;
  cargo: string;
  active: boolean;
  total_atribuidos: number;
  em_aberto: number;
  resolvidos: number;
  resolvidos_no_prazo: number;
  estourados_ativos: number;
  tempo_medio_resolucao_min: number;
  taxa_sla_pct: number;
  created_at: string;
  updated_at: string;
}

export interface FuncionarioOption {
  id: string;
  name: string;
  cargo: string;
}

export type KpiRange = '7d' | '30d' | '90d' | 'all';

export interface KpiPrioridadeItem {
  prioridade: ChamadoPrioridade;
  total: number;
  abertos: number;
}

export interface KpiUrgenteItem {
  id: string;
  protocolo: string;
  titulo: string;
  prioridade: ChamadoPrioridade;
  status: ChamadoStatus;
  sla_due_at: string;
  created_at: string;
  fila_nome: string;
  sla_status: SlaRiskStatus;
  sla_remaining_minutes: number;
}

export interface KpiPessoalData {
  range: KpiRange;
  meus_abertos: number;
  meus_resolvidos: number;
  meus_no_prazo: number;
  minha_taxa_sla: number;
  meu_tempo_medio_min: number;
  por_prioridade: KpiPrioridadeItem[];
  chamados_urgentes: KpiUrgenteItem[];
}

export interface KpiRankingItem {
  id: string;
  name: string;
  cargo: string;
  total_atribuidos: number;
  resolvidos: number;
  resolvidos_no_prazo: number;
  tempo_medio_min: number;
  taxa_sla_pct: number;
}

export interface KpiFilaItem {
  fila_id: string;
  fila_nome: string;
  total: number;
  abertos: number;
  estourados: number;
}

export interface KpiGlobalData {
  range: KpiRange;
  total_chamados: number;
  abertos: number;
  resolvidos: number;
  em_risco: number;
  estourados: number;
  taxa_sla_global: number;
  tempo_medio_global_min: number;
  ranking_funcionarios: KpiRankingItem[];
  por_fila: KpiFilaItem[];
  por_prioridade: KpiPrioridadeItem[];
}

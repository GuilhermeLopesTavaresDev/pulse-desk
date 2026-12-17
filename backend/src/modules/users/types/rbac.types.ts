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

export interface PermissionRow {
  tela: ScreenKey;
  can_view: boolean;
  can_create: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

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

export function buildEmptyPermissionMap(): PermissionMap {
  const map = {} as PermissionMap;
  for (const screen of ALL_SCREENS) {
    map[screen] = { view: false, create: false, edit: false, delete: false };
  }
  return map;
}

export function buildFullPermissionMap(): PermissionMap {
  const map = {} as PermissionMap;
  for (const screen of ALL_SCREENS) {
    map[screen] = { view: true, create: true, edit: true, delete: true };
  }
  return map;
}

export function buildDefaultAgentPermissionMap(): PermissionMap {
  const map = buildEmptyPermissionMap();
  map.chamados = { view: true, create: true, edit: true, delete: false };
  map.monitor_sla = { view: true, create: false, edit: false, delete: false };
  map.filas = { view: true, create: false, edit: false, delete: false };
  map.kpi_pessoal = { view: true, create: false, edit: false, delete: false };
  map.auditoria = { view: true, create: false, edit: false, delete: false };
  return map;
}

export function rowsToPermissionMap(
  rows: PermissionRow[],
  isSystemAdmin = false,
): PermissionMap {
  if (isSystemAdmin) {
    return buildFullPermissionMap();
  }
  const map = buildEmptyPermissionMap();
  for (const row of rows) {
    if (row.tela in map) {
      map[row.tela] = {
        view: Boolean(row.can_view),
        create: Boolean(row.can_create),
        edit: Boolean(row.can_edit),
        delete: Boolean(row.can_delete),
      };
    }
  }
  return map;
}

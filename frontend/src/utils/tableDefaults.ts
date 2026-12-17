import { TableColumnConfig, TableConfigPayload, TableKey } from '../types';

export interface TableColumnMeta {
  key: string;
  label: string;
  defaultVisible: boolean;
}

export const TABLE_LABELS: Record<TableKey, string> = {
  chamados: 'Chamados',
  funcionarios: 'Funcionários',
  filas: 'Filas & SLA',
};

export const TABLE_DEFAULT_COLUMNS: Record<TableKey, TableColumnMeta[]> = {
  chamados: [
    { key: 'protocolo', label: 'Protocolo', defaultVisible: true },
    { key: 'titulo', label: 'Título', defaultVisible: true },
    { key: 'fila_nome', label: 'Fila', defaultVisible: true },
    { key: 'prioridade', label: 'Prioridade', defaultVisible: true },
    { key: 'status', label: 'Status', defaultVisible: true },
    { key: 'sla', label: 'SLA Restante', defaultVisible: true },
    { key: 'responsavel_nome', label: 'Responsável', defaultVisible: true },
    { key: 'solicitante_nome', label: 'Solicitante', defaultVisible: false },
    { key: 'created_at', label: 'Aberto em', defaultVisible: false },
  ],
  funcionarios: [
    { key: 'name', label: 'Nome', defaultVisible: true },
    { key: 'cargo', label: 'Cargo', defaultVisible: true },
    { key: 'perfil_nome', label: 'Perfil', defaultVisible: true },
    { key: 'active', label: 'Status', defaultVisible: true },
    { key: 'total_atribuidos', label: 'Atribuídos', defaultVisible: true },
    { key: 'em_aberto', label: 'Em Aberto', defaultVisible: true },
    { key: 'resolvidos', label: 'Resolvidos', defaultVisible: true },
    { key: 'taxa_sla_pct', label: 'Taxa SLA (%)', defaultVisible: true },
    { key: 'tempo_medio_resolucao_min', label: 'Tempo Médio (min)', defaultVisible: true },
    { key: 'acoes', label: 'Ações', defaultVisible: true },
  ],
  filas: [
    { key: 'nome', label: 'Nome', defaultVisible: true },
    { key: 'slug', label: 'Slug', defaultVisible: true },
    { key: 'sla_critica_min', label: 'SLA Crítica', defaultVisible: true },
    { key: 'sla_alta_min', label: 'SLA Alta', defaultVisible: true },
    { key: 'sla_media_min', label: 'SLA Média', defaultVisible: true },
    { key: 'sla_baixa_min', label: 'SLA Baixa', defaultVisible: true },
    { key: 'chamados_ativos', label: 'Ativos', defaultVisible: true },
    { key: 'ativa', label: 'Status', defaultVisible: true },
    { key: 'acoes', label: 'Ações', defaultVisible: true },
  ],
};

export function resolveColumnConfigs(
  defaults: TableColumnMeta[],
  savedConfig?: TableConfigPayload | null,
): TableColumnConfig[] {
  const base: TableColumnConfig[] = defaults.map((col, index) => ({
    key: col.key,
    visible: col.defaultVisible,
    order: index,
  }));

  if (!savedConfig?.columns?.length) {
    return base;
  }

  const savedMap = new Map(savedConfig.columns.map((c) => [c.key, c]));
  const merged = base.map((item) => {
    const found = savedMap.get(item.key);
    return found
      ? { key: item.key, visible: found.visible, order: found.order }
      : { ...item, order: item.order + 100 };
  });

  return merged
    .sort((a, b) => a.order - b.order)
    .map((item, idx) => ({ ...item, order: idx }));
}

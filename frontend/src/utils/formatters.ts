import { ChamadoPrioridade, ChamadoStatus, SlaRiskStatus } from '../types';

export const STATUS_SEQUENCE: ChamadoStatus[] = [
  'aberto',
  'em_andamento',
  'aguardando_cliente',
  'resolvido',
  'fechado',
];

export const STATUS_LABELS: Record<ChamadoStatus, string> = {
  aberto: 'Aberto',
  em_andamento: 'Em Andamento',
  aguardando_cliente: 'Aguardando',
  resolvido: 'Resolvido',
  fechado: 'Fechado',
};

export const PRIORITY_LABELS: Record<ChamadoPrioridade, string> = {
  critica: 'Crítica',
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
};

export const PRIORITY_DOT_COLORS: Record<ChamadoPrioridade, string> = {
  critica: '#EF4444',
  alta: '#F59E0B',
  media: '#3B82F6',
  baixa: '#64748B',
};

export const ALLOWED_TRANSITIONS: Record<ChamadoStatus, ChamadoStatus[]> = {
  aberto: ['em_andamento', 'aguardando_cliente', 'resolvido', 'fechado'],
  em_andamento: ['aguardando_cliente', 'resolvido', 'fechado'],
  aguardando_cliente: ['em_andamento', 'resolvido', 'fechado'],
  resolvido: ['em_andamento', 'fechado'],
  fechado: [],
};

export const SLA_COLOR_MAP: Record<SlaRiskStatus, string> = {
  ok: 'var(--sla-ok)',
  em_risco: 'var(--sla-risk)',
  estourado: 'var(--sla-breached)',
};

export function formatMinutesCompact(minutes: number): string {
  const abs = Math.abs(Math.round(minutes));
  const prefix = minutes < 0 ? '-' : '';
  if (abs < 60) {
    return `${prefix}${abs}m`;
  }
  const hours = Math.floor(abs / 60);
  const rem = abs % 60;
  return rem === 0 ? `${prefix}${hours}h` : `${prefix}${hours}h ${rem}m`;
}

export function formatSlaMatrixValue(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  if (minutes % 60 === 0) {
    return `${minutes / 60}h`;
  }
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

export function computeSlaConsumptionPercent(
  createdAt: string,
  dueAt: string,
  remainingMinutes: number,
): number {
  const createdMs = new Date(createdAt).getTime();
  const dueMs = new Date(dueAt).getTime();
  const totalMinutes = Math.max(1, (dueMs - createdMs) / 60_000);
  const consumed = totalMinutes - remainingMinutes;
  const pct = Math.round((consumed / totalMinutes) * 100);
  return Math.max(4, Math.min(100, pct));
}

export function formatTimestampShort(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

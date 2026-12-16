export type ChamadoPrioridade = 'critica' | 'alta' | 'media' | 'baixa';

export type ChamadoStatus =
  | 'aberto'
  | 'em_andamento'
  | 'aguardando_cliente'
  | 'resolvido'
  | 'fechado';

export type SlaRiskStatus = 'ok' | 'em_risco' | 'estourado';

export interface FilaSlaRules {
  sla_critica_min: number;
  sla_alta_min: number;
  sla_media_min: number;
  sla_baixa_min: number;
}

export interface SlaEvaluation {
  slaDueAt: Date;
  remainingMinutes: number;
  riskStatus: SlaRiskStatus;
  breached: boolean;
}

const VALID_TRANSITIONS: Record<ChamadoStatus, ChamadoStatus[]> = {
  aberto: ['em_andamento', 'aguardando_cliente', 'resolvido', 'fechado'],
  em_andamento: ['aguardando_cliente', 'resolvido', 'fechado'],
  aguardando_cliente: ['em_andamento', 'resolvido', 'fechado'],
  resolvido: ['em_andamento', 'fechado'],
  fechado: [],
};

export function getSlaMinutesForPriority(
  rules: FilaSlaRules,
  prioridade: ChamadoPrioridade,
): number {
  switch (prioridade) {
    case 'critica':
      return rules.sla_critica_min;
    case 'alta':
      return rules.sla_alta_min;
    case 'media':
      return rules.sla_media_min;
    case 'baixa':
      return rules.sla_baixa_min;
  }
}

export function computeSlaDueDate(
  createdAt: Date,
  slaMinutes: number,
): Date {
  return new Date(createdAt.getTime() + slaMinutes * 60_000);
}

export function evaluateSla(
  createdAtInput: Date | string,
  slaDueAtInput: Date | string,
  status: ChamadoStatus,
  now: Date = new Date(),
): SlaEvaluation {
  const createdAt = createdAtInput instanceof Date ? createdAtInput : new Date(createdAtInput);
  const slaDueAt = slaDueAtInput instanceof Date ? slaDueAtInput : new Date(slaDueAtInput);

  const remainingMs = slaDueAt.getTime() - now.getTime();
  const remainingMinutes = Math.round(remainingMs / 60_000);

  if (status === 'resolvido' || status === 'fechado') {
    return {
      slaDueAt,
      remainingMinutes,
      riskStatus: remainingMs < 0 ? 'estourado' : 'ok',
      breached: remainingMs < 0,
    };
  }

  if (remainingMs <= 0) {
    return {
      slaDueAt,
      remainingMinutes,
      riskStatus: 'estourado',
      breached: true,
    };
  }

  const totalWindowMs = Math.max(slaDueAt.getTime() - createdAt.getTime(), 60_000);
  const remainingRatio = remainingMs / totalWindowMs;
  const isAtRisk = remainingRatio <= 0.25 || remainingMinutes <= 30;

  return {
    slaDueAt,
    remainingMinutes,
    riskStatus: isAtRisk ? 'em_risco' : 'ok',
    breached: false,
  };
}

export function canTransitionStatus(
  fromStatus: ChamadoStatus,
  toStatus: ChamadoStatus,
): boolean {
  if (fromStatus === toStatus) {
    return false;
  }
  return VALID_TRANSITIONS[fromStatus].includes(toStatus);
}

export function getAllowedNextStatuses(status: ChamadoStatus): ChamadoStatus[] {
  return [...VALID_TRANSITIONS[status]];
}

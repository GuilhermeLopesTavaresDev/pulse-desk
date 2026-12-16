import { describe, expect, it } from 'vitest';
import {
  canTransitionStatus,
  computeSlaDueDate,
  evaluateSla,
  getAllowedNextStatuses,
  getSlaMinutesForPriority,
} from '../src/modules/pulse_desk/utils/sla-calculator.util';

describe('SLA Calculator & State Machine', () => {
  const rules = {
    sla_critica_min: 30,
    sla_alta_min: 120,
    sla_media_min: 480,
    sla_baixa_min: 1440,
  };

  it('returns correct SLA minutes per priority', () => {
    expect(getSlaMinutesForPriority(rules, 'critica')).toBe(30);
    expect(getSlaMinutesForPriority(rules, 'alta')).toBe(120);
    expect(getSlaMinutesForPriority(rules, 'media')).toBe(480);
    expect(getSlaMinutesForPriority(rules, 'baixa')).toBe(1440);
  });

  it('computes due date from createdAt + minutes', () => {
    const createdAt = new Date('2026-03-01T10:00:00.000Z');
    const due = computeSlaDueDate(createdAt, 45);
    expect(due.toISOString()).toBe('2026-03-01T10:45:00.000Z');
  });

  it('evaluates SLA status as ok, em_risco, and estourado', () => {
    const createdAt = new Date('2026-03-01T10:00:00.000Z');
    const dueAt = new Date('2026-03-01T12:00:00.000Z'); // 120 min window

    const okEval = evaluateSla(
      createdAt,
      dueAt,
      'em_andamento',
      new Date('2026-03-01T10:30:00.000Z'), // 90 min left (75%)
    );
    expect(okEval.riskStatus).toBe('ok');
    expect(okEval.remainingMinutes).toBe(90);
    expect(okEval.breached).toBe(false);

    const riskEval = evaluateSla(
      createdAt,
      dueAt,
      'em_andamento',
      new Date('2026-03-01T11:40:00.000Z'), // 20 min left (16.6%)
    );
    expect(riskEval.riskStatus).toBe('em_risco');
    expect(riskEval.remainingMinutes).toBe(20);
    expect(riskEval.breached).toBe(false);

    const breachedEval = evaluateSla(
      createdAt,
      dueAt,
      'aberto',
      new Date('2026-03-01T12:15:00.000Z'), // -15 min
    );
    expect(breachedEval.riskStatus).toBe('estourado');
    expect(breachedEval.remainingMinutes).toBe(-15);
    expect(breachedEval.breached).toBe(true);
  });

  it('enforces valid ticket status transitions', () => {
    expect(canTransitionStatus('aberto', 'em_andamento')).toBe(true);
    expect(canTransitionStatus('em_andamento', 'resolvido')).toBe(true);
    expect(canTransitionStatus('resolvido', 'fechado')).toBe(true);
    expect(canTransitionStatus('fechado', 'aberto')).toBe(false);
    expect(canTransitionStatus('aberto', 'aberto')).toBe(false);
    expect(getAllowedNextStatuses('fechado')).toEqual([]);
  });
});

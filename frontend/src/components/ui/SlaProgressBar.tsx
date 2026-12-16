import { SlaRiskStatus } from '../../types';
import {
  computeSlaConsumptionPercent,
  formatMinutesCompact,
  SLA_COLOR_MAP,
} from '../../utils/formatters';

interface SlaProgressBarProps {
  status: SlaRiskStatus;
  remainingMinutes: number;
  createdAt: string;
  dueAt: string;
  compact?: boolean;
}

const STATUS_TEXT: Record<SlaRiskStatus, string> = {
  ok: 'No prazo',
  em_risco: 'Em risco',
  estourado: 'Estourado',
};

export function SlaProgressBar({
  status,
  remainingMinutes,
  createdAt,
  dueAt,
  compact = false,
}: SlaProgressBarProps) {
  const percent = computeSlaConsumptionPercent(createdAt, dueAt, remainingMinutes);
  const color = SLA_COLOR_MAP[status];
  const remainingLabel =
    remainingMinutes < 0
      ? `Estourado há ${formatMinutesCompact(Math.abs(remainingMinutes))}`
      : `Resta ${formatMinutesCompact(remainingMinutes)}`;

  return (
    <div className="pd-sla-bar-wrap" style={compact ? { minWidth: 120 } : undefined}>
      <div className="pd-sla-bar-meta">
        <span className="mono" style={{ color, fontWeight: 500 }}>
          {remainingLabel}
        </span>
        <span className="mono text-muted" style={{ fontSize: '0.7rem' }}>
          {compact ? `${percent}%` : `${STATUS_TEXT[status]} · ${percent}%`}
        </span>
      </div>
      <div className="pd-sla-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="pd-sla-fill"
          style={{
            width: `${percent}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}

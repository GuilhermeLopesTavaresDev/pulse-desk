import { AlertTriangle, CheckCircle2, Flame } from 'lucide-react';
import { SlaRiskStatus } from '../types';

interface SlaBadgeProps {
  status: SlaRiskStatus;
  remainingMinutes: number;
}

function formatDuration(minutes: number): string {
  const abs = Math.abs(minutes);
  if (abs < 60) {
    return `${abs}m`;
  }
  const hours = Math.floor(abs / 60);
  const mins = abs % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export function SlaBadge({ status, remainingMinutes }: SlaBadgeProps) {
  if (status === 'estourado') {
    return (
      <span className="badge badge-estourado">
        <Flame size={13} />
        Estourado há {formatDuration(remainingMinutes)}
      </span>
    );
  }

  if (status === 'em_risco') {
    return (
      <span className="badge badge-risco">
        <AlertTriangle size={13} />
        Risco · {formatDuration(remainingMinutes)}
      </span>
    );
  }

  return (
    <span className="badge badge-ok">
      <CheckCircle2 size={13} />
      No prazo · {formatDuration(remainingMinutes)}
    </span>
  );
}

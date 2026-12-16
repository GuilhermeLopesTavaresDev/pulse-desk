import { ChevronRight, CircleDot } from 'lucide-react';
import { ChamadoStatus } from '../../types';
import { STATUS_LABELS, STATUS_SEQUENCE } from '../../utils/formatters';

interface StateMachineStepperProps {
  currentStatus: ChamadoStatus;
  allowedNextStatuses: ChamadoStatus[];
  disabled?: boolean;
  onTransition: (nextStatus: ChamadoStatus) => void;
}

export function StateMachineStepper({
  currentStatus,
  allowedNextStatuses,
  disabled = false,
  onTransition,
}: StateMachineStepperProps) {
  return (
    <div className="pd-stepper" role="group" aria-label="Máquina de estados do chamado">
      {STATUS_SEQUENCE.map((status, index) => {
        const isCurrent = status === currentStatus;
        const isAllowed = allowedNextStatuses.includes(status);

        const stateClass = isCurrent ? 'current' : isAllowed ? 'allowed' : '';

        return (
          <div key={status} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className={`pd-step-btn ${stateClass}`}
              disabled={disabled || isCurrent || !isAllowed}
              title={
                isCurrent
                  ? `Status atual: ${STATUS_LABELS[status]}`
                  : isAllowed
                    ? `Transicionar para ${STATUS_LABELS[status]}`
                    : `Transição indisponível a partir de ${STATUS_LABELS[currentStatus]}`
              }
              onClick={() => {
                if (isAllowed && !disabled) {
                  onTransition(status);
                }
              }}
            >
              {isCurrent && <CircleDot size={12} color="var(--accent-cobalt)" />}
              <span>{STATUS_LABELS[status]}</span>
            </button>
            {index < STATUS_SEQUENCE.length - 1 && (
              <ChevronRight size={13} color="var(--text-muted)" />
            )}
          </div>
        );
      })}
    </div>
  );
}

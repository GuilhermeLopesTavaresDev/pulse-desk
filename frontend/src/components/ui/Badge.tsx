import { ReactNode } from 'react';

export type BadgeVariant = 'neutral' | 'ok' | 'risk' | 'breached' | 'cobalt';

interface BadgeProps {
  variant?: BadgeVariant;
  mono?: boolean;
  children: ReactNode;
}

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  neutral: '',
  ok: 'pd-badge-ok',
  risk: 'pd-badge-risk',
  breached: 'pd-badge-breached',
  cobalt: 'pd-badge-cobalt',
};

export function Badge({ variant = 'neutral', mono = false, children }: BadgeProps) {
  const classes = ['pd-badge', VARIANT_CLASS[variant], mono ? 'mono' : '']
    .filter(Boolean)
    .join(' ');

  return <span className={classes}>{children}</span>;
}

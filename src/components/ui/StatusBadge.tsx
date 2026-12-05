import type { ReactNode } from 'react';
import { cn } from '@/components/ui/cn';

export interface StatusBadgeProps {
  readonly variant: 'win' | 'draw' | 'loss' | 'accent' | 'neutral';
  readonly children: ReactNode;
  readonly className?: string;
}

const VARIANT_CLASSES: Readonly<Record<StatusBadgeProps['variant'], string>> = {
  win: 'border-status-win/45 bg-status-win-bg text-status-win',
  draw: 'border-status-draw/45 bg-status-draw-bg text-status-draw',
  loss: 'border-status-loss/45 bg-status-loss-bg text-status-loss',
  accent: 'border-border-accent bg-accent-muted text-accent-ink',
  neutral: 'border-border-subtle bg-surface-subtle text-ink-secondary',
};

export function StatusBadge({
  variant,
  children,
  className,
}: StatusBadgeProps): React.JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex min-h-[28px] items-center justify-center rounded-[2px] border px-2 py-0.5 font-heading text-sm font-bold leading-none tracking-[0.03em] tabular-nums',
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

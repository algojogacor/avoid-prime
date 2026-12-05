'use client';

import { useExperience } from '@/components/experience/ExperienceProvider';
import type { ExperienceBeatId } from '@/data/experience';
import { cn } from '@/components/ui/cn';

export interface LaunchExperienceButtonProps {
  readonly targetBeat?: ExperienceBeatId;
  readonly label?: string;
  readonly className?: string;
}

export function LaunchExperienceButton({
  targetBeat = 'tunnel',
  label = 'Masuk Mode 3D',
  className,
}: LaunchExperienceButtonProps): React.JSX.Element {
  const { switchMode, webgl } = useExperience();

  return (
    <button
      type="button"
      onClick={() => switchMode('full', targetBeat)}
      className={cn(
        'inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-border-accent bg-accent-muted px-4 font-heading text-sm font-bold tracking-[0.05em] text-accent-ink uppercase transition-[background-color,border-color,color,transform] duration-[var(--dur-micro)] hover:border-accent-primary hover:bg-accent-primary hover:text-ink-on-accent active:translate-y-px',
        className
      )}
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M8 1.5L14 5V11L8 14.5L2 11V5L8 1.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="miter"
        />
        <path
          d="M8 8L14 5M8 8L2 5M8 8V14.5"
          stroke="currentColor"
          strokeWidth="1.3"
        />
      </svg>
      <span>{webgl.supported ? label : 'Pilih Mode 3D'}</span>
    </button>
  );
}

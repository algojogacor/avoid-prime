'use client';

import { useExperience } from '@/components/experience/ExperienceProvider';
import { detectVisibleStandardSection } from '@/lib/experience-storage';

export interface ModeSwitchButtonProps {
  readonly variant?: 'header' | 'drawer';
  readonly onBeforeSwitch?: () => void;
}

export function ModeSwitchButton({
  variant = 'header',
  onBeforeSwitch,
}: ModeSwitchButtonProps): React.JSX.Element {
  const { state, webgl, switchMode } = useExperience();

  const handleClick = () => {
    onBeforeSwitch?.();
    if (state === 'full') {
      switchMode('standard');
      return;
    }
    const currentBeat = detectVisibleStandardSection();
    switchMode('full', currentBeat);
  };

  if (variant === 'drawer') {
    return (
      <button
        type="button"
        data-testid="mobile-mode-switch"
        onClick={handleClick}
        className="chamfer-peak mt-3 flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 bg-accent-primary px-4 font-heading text-base font-bold tracking-[0.04em] text-ink-on-accent uppercase transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-accent-primary-hover active:translate-y-px"
      >
        <span>{state === 'full' ? 'Standard Mode' : 'Full Experience 3D'}</span>
        <span className="text-xs font-semibold opacity-80">
          {webgl.supported ? '3D' : 'Info'}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      data-testid="header-mode-switch"
      onClick={handleClick}
      aria-label={state === 'full' ? 'Kembali ke Standard Mode' : 'Masuk ke Mode 3D'}
      title={
        state === 'full'
          ? 'Kembali ke Standard Mode'
          : 'Masuk ke mode interaktif 3D AVOID CITY Hub'
      }
      className="chamfer-peak inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 bg-accent-primary px-2.5 font-heading text-xs font-bold tracking-[0.05em] text-ink-on-accent uppercase whitespace-nowrap transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-accent-primary-hover active:translate-y-px sm:px-3.5 sm:text-sm"
    >
      <svg
        width="14"
        height="14"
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
      <span>{state === 'full' ? 'Standard' : 'Mode 3D'}</span>
    </button>
  );
}

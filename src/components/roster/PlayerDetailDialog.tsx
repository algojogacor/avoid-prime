'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/components/ui/cn';
import { SafePlayerImage } from '@/components/roster/SafePlayerImage';
import {
  formatLeadershipLabel,
  formatRoleFullName,
  formatSquadTierLabel,
} from '@/data/selectors';
import type { PlayerWithCharacter } from '@/types/roster';

export interface PlayerDetailDialogProps {
  readonly player: PlayerWithCharacter | null;
  readonly onClose: () => void;
  readonly returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

interface DialogBodyProps {
  readonly player: PlayerWithCharacter;
  readonly headingId: string;
  readonly onClose: () => void;
}

function DialogBody({ player, headingId, onClose }: DialogBodyProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>(
    'idle'
  );
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopyIgn() {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    try {
      if (!navigator.clipboard?.writeText) {
        setCopyStatus('error');
        return;
      }
      await navigator.clipboard.writeText(player.ign);
      setCopyStatus('copied');
      timeoutRef.current = setTimeout(() => {
        setCopyStatus('idle');
      }, 2000);
    } catch {
      setCopyStatus('error');
    }
  }

  const leadershipLabel = formatLeadershipLabel(player.leadershipRole);
  const tierLabel = formatSquadTierLabel(player.squadTier, player.divisionId);
  const isCaptain = player.leadershipRole === 'captain';
  const divisionBadge = `AVOID ${player.divisionId.toUpperCase()}`;

  return (
    <div className="relative rounded-[var(--radius-md)] border border-border-strong bg-surface-card p-5 text-ink-primary sm:p-7">
      <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="neutral">{divisionBadge}</StatusBadge>
            <StatusBadge variant="neutral">{tierLabel}</StatusBadge>
            {leadershipLabel ? (
              <StatusBadge variant={isCaptain ? 'accent' : 'neutral'}>
                {leadershipLabel}
              </StatusBadge>
            ) : null}
          </div>
          <h3
            id={headingId}
            className="mt-3 font-display text-2xl font-bold leading-tight tracking-[-0.015em] text-ink-primary sm:text-3xl"
          >
            {player.displayName}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-border-strong bg-surface-subtle px-3 font-heading text-sm font-semibold tracking-[0.03em] text-ink-primary transition-[background-color,border-color,transform] duration-[var(--dur-micro)] hover:bg-bg-elevated active:translate-y-px"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="h-4 w-4 stroke-current"
            fill="none"
            strokeWidth="1.75"
            strokeLinecap="square"
          >
            <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" />
          </svg>
          <span>Tutup</span>
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-[240px_minmax(0,1fr)] sm:items-start">
        <div className="mx-auto aspect-square w-full max-w-[200px] overflow-hidden rounded-[var(--radius-sm)] border border-border-subtle bg-bg-elevated sm:mx-0 sm:max-w-none">
          <SafePlayerImage
            key={player.character.portraitSrc}
            src={player.character.portraitSrc}
            alt={player.character.portraitAlt}
            width={player.character.portraitWidth}
            height={player.character.portraitHeight}
            sizes="(max-width: 639px) 200px, 240px"
            fallbackRoleCode={player.roles[0]}
            className="h-full w-full object-contain object-bottom"
            fallbackClassName="text-4xl"
            priority
          />
        </div>

        <div className="min-w-0 space-y-5">
          <div>
            <p className="text-sm font-medium text-ink-muted">
              In-Game Name (IGN)
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
              <span className="break-all rounded-[var(--radius-xs)] border border-border-subtle bg-surface-subtle px-3 py-2 font-sans text-base font-medium tracking-[0.01em] text-ink-primary">
                {player.ign}
              </span>

              <button
                type="button"
                onClick={handleCopyIgn}
                className={cn(
                  'inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border px-3.5 font-heading text-sm font-semibold tracking-[0.03em] transition-[background-color,border-color,color,transform] duration-[var(--dur-micro)] active:translate-y-px',
                  copyStatus === 'copied'
                    ? 'border-status-win bg-status-win-bg text-status-win'
                    : 'border-border-strong bg-surface-subtle text-ink-primary hover:bg-bg-elevated'
                )}
              >
                {copyStatus === 'copied' ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-4 w-4 stroke-current"
                    fill="none"
                    strokeWidth="1.75"
                    strokeLinecap="square"
                  >
                    <path d="M3 8.5L6.5 12L13 4.5" />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-4 w-4 stroke-current"
                    fill="none"
                    strokeWidth="1.75"
                    strokeLinecap="square"
                  >
                    <rect x="5" y="5" width="8.5" height="8.5" />
                    <path d="M11 5V2.5H2.5V11H5" />
                  </svg>
                )}
                <span>
                  {copyStatus === 'copied'
                    ? 'IGN Tersalin'
                    : copyStatus === 'error'
                      ? 'Salin Manual'
                      : 'Salin IGN'}
                </span>
              </button>
            </div>
            <p aria-live="polite" className="sr-only">
              {copyStatus === 'copied'
                ? `IGN ${player.ign} berhasil disalin ke papan klip.`
                : copyStatus === 'error'
                  ? 'Penyalinan otomatis tidak tersedia di peramban ini.'
                  : ''}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-ink-muted">Posisi Bermain</p>
            <ul role="list" className="mt-2 flex flex-wrap gap-2">
              {player.roles.map((role) => (
                <li
                  key={role}
                  className="inline-flex items-center rounded-[var(--radius-xs)] border border-border-subtle bg-surface-subtle px-2.5 py-1 text-sm font-medium text-ink-primary"
                >
                  {formatRoleFullName(role)}
                </li>
              ))}
            </ul>
          </div>

          <dl className="space-y-2 border-t border-border-subtle pt-4 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="font-medium text-ink-muted">
                Karakter Flash Peak
              </dt>
              <dd className="font-semibold text-ink-primary">
                {player.character.name}{' '}
                <span className="text-xs font-normal text-ink-muted">
                  ({player.characterStatus === 'confirmed' ? 'Terkonfirmasi' : 'Perwakilan Role'})
                </span>
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="font-medium text-ink-muted">
                Posisi Bawaan Gim
              </dt>
              <dd className="tabular-nums text-ink-secondary">
                {player.character.inGamePosition} (ID #{player.character.id})
              </dd>
            </div>
          </dl>

          <p className="rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated p-3.5 text-sm leading-[1.55] text-ink-muted">
            {player.bio ??
              'Catatan biografi dan statistik individu belum terdokumentasi pada arsip saat ini.'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function PlayerDetailDialog({
  player,
  onClose,
  returnFocusRef,
}: PlayerDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const headingId = useId();
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (player) {
      if (!dialog.open) {
        dialog.showModal();
      }
      wasOpenRef.current = true;
    } else {
      if (dialog.open) {
        dialog.close();
      }
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        returnFocusRef.current?.focus();
      }
    }
  }, [player, returnFocusRef]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-[680px] overflow-y-auto bg-transparent p-0 text-ink-primary shadow-[0_24px_48px_rgba(0,0,0,0.68)] backdrop:bg-bg-canvas/85"
    >
      {player ? (
        <DialogBody
          key={player.id}
          player={player}
          headingId={headingId}
          onClose={onClose}
        />
      ) : null}
    </dialog>
  );
}

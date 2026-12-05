'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { NavItem } from '@/types/organization';
import { ModeSwitchButton } from '@/components/experience/ModeSwitchButton';

export interface MobileNavDrawerProps {
  readonly items: readonly NavItem[];
  readonly activePath: string;
}

export function MobileNavDrawer({
  items,
  activePath,
}: MobileNavDrawerProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerPanelRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setIsOpen(false);
          return;
        }
        if (event.key === 'Tab' && drawerPanelRef.current) {
          const focusables = drawerPanelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled])'
          );
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (!first || !last) return;

          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      };

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = previousOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
    return undefined;
  }, [isOpen]);

  const drawerMarkup =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi utama"
            className="fixed inset-0 z-[var(--z-drawer)] flex justify-end md:hidden"
          >
            <div
              aria-hidden="true"
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-bg-canvas/85"
            />

            <div
              ref={drawerPanelRef}
              className="relative z-10 flex h-dvh w-full max-w-[20rem] flex-col overflow-y-auto border-l border-border-strong bg-surface-card p-5 shadow-[0_24px_48px_rgba(0,0,0,0.68)]"
            >
              <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                <span className="font-display text-base font-bold tracking-[0.02em] text-ink-primary">
                  AVOID CITY HUB
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-border-strong bg-surface-subtle px-3 font-heading text-sm font-semibold tracking-[0.03em] text-ink-primary whitespace-nowrap transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-bg-elevated active:translate-y-px"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2.5 2.5L11.5 11.5M11.5 2.5L2.5 11.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="square"
                    />
                  </svg>
                  <span>Tutup</span>
                </button>
              </div>

              <nav
                aria-label="Navigasi seluler"
                className="mt-4 flex flex-col gap-1"
              >
                {items.map((item) => {
                  const isActive =
                    item.href === '/'
                      ? activePath === '/'
                      : activePath.startsWith(item.href);

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[48px] items-center justify-between rounded-[4px] px-3 font-heading text-lg font-semibold tracking-[0.02em] no-underline transition-colors duration-[var(--dur-micro)] ${
                        isActive
                          ? 'bg-accent-primary/15 text-ink-primary'
                          : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.badge ? (
                        <span className="rounded-[2px] border border-accent-primary/45 bg-accent-primary/15 px-2 py-0.5 font-heading text-xs font-bold text-accent-ink">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-auto border-t border-border-subtle pt-4">
                <ModeSwitchButton
                  variant="drawer"
                  onBeforeSwitch={() => setIsOpen(false)}
                />
                <p className="mt-4 font-sans text-sm text-ink-muted">
                  AVOID CITY Ecosystem · Flash Peak Indonesia
                </p>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="md:hidden">
      <button
        ref={menuButtonRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-controls="mobile-nav-drawer"
        aria-label="Buka menu navigasi"
        className="inline-flex min-h-[44px] min-w-[82px] cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-border-strong bg-surface-card px-3.5 font-heading text-base font-semibold tracking-[0.03em] text-ink-primary whitespace-nowrap transition-[background-color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-surface-subtle active:translate-y-px"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 5H14M2 11H14"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="square"
          />
        </svg>
        <span>Menu</span>
      </button>
      {drawerMarkup}
    </div>
  );
}

'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { ORGANIZATION } from '@/data/organization';
import type { ExperienceMode } from '@/data/experience';
import type { WebGLCapability } from '@/lib/experience-storage';

export interface EntryExperienceSelectorProps {
  readonly webgl: WebGLCapability;
  readonly onSelect: (mode: ExperienceMode) => void;
  readonly onRetryWebGL: () => void;
}

export function EntryExperienceSelector({
  webgl,
  onSelect,
  onRetryWebGL,
}: EntryExperienceSelectorProps): React.JSX.Element {
  const firstActionRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      firstActionRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onSelect('standard');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onSelect]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-selector-title"
      aria-describedby="entry-selector-subtitle"
      className="fixed inset-0 z-[500] overflow-y-auto bg-bg-canvas text-ink-primary"
    >
      {/* Atmospheric subtle stadium depth backdrop using authentic Flash Peak asset */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <Image
          src="/assets/backgrounds/bg-login-tunnel.webp"
          alt=""
          fill
          sizes="100vw"
          priority
          className="object-cover object-center opacity-20"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 18%, rgba(245, 166, 35, 0.08) 0%, rgba(13, 15, 18, 0.88) 54%, #0D0F12 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1160px] flex-col justify-between px-4 py-5 sm:px-6 sm:py-6 lg:px-10 lg:py-7">
        {/* Top brand identity bar */}
        <header className="flex flex-col items-center text-center">
          <div className="relative flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
            <Image
              src={ORGANIZATION.logoSrc}
              alt={ORGANIZATION.logoAlt}
              width={64}
              height={64}
              priority
              className="h-full w-full object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.7)]"
            />
          </div>
          <p className="mt-2.5 font-heading text-xs font-semibold tracking-[0.14em] text-accent-ink uppercase sm:text-sm">
            {ORGANIZATION.parentOrganization} · {ORGANIZATION.waveIdentity} · {ORGANIZATION.game}
          </p>
          <h1
            id="entry-selector-title"
            className="mt-1.5 font-display text-2xl font-bold leading-[1.08] tracking-[-0.02em] text-ink-primary sm:text-3xl lg:text-[2.5rem]"
          >
            Pilih Pengalaman AVOID CITY HUB
          </h1>
          <p
            id="entry-selector-subtitle"
            className="mt-2 max-w-[60ch] font-sans text-sm leading-relaxed text-ink-secondary sm:text-base"
          >
            Masuki portal resmi AVOID CITY — menaungi divisi Prime, Impact, Nova,
            Turnamen Season 1, dan jalur seleksi Academy sesuai kenyamanan perangkat Anda.
          </p>
        </header>

        {/* Two distinct branded experience choices */}
        <div className="my-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          {/* Option 1: Standard Mode */}
          <article className="group relative flex flex-col overflow-hidden border border-border-subtle bg-bg-elevated/95 transition-[border-color,transform] duration-[var(--dur-short)] ease-[var(--ease-out)] hover:border-border-strong">
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-surface-card">
              <Image
                src="/assets/backgrounds/bg-lobby.webp"
                alt="Pratinjau Standard Mode AVOID Prime dengan latar lapangan Flash Peak"
                fill
                sizes="(min-width: 768px) 46vw, 94vw"
                className="object-cover object-center opacity-75"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-bg-elevated via-bg-canvas/45 to-transparent"
              />
              <div className="absolute bottom-3 left-4 flex items-center gap-2">
                <span className="border border-border-strong bg-bg-canvas/90 px-2.5 py-1 font-heading text-xs font-semibold tracking-[0.06em] text-ink-primary uppercase">
                  Editorial Ringan
                </span>
                <span className="border border-border-subtle bg-bg-canvas/85 px-2.5 py-1 font-heading text-xs font-medium tracking-[0.04em] text-ink-secondary">
                  Tanpa Beban 3D
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl font-bold tracking-[-0.015em] text-ink-primary">
                  Standard Mode
                </h2>
                <span className="font-heading text-sm font-semibold text-ink-muted">
                  Akses Instan
                </span>
              </div>
              <p className="mt-2.5 font-sans text-sm leading-relaxed text-ink-secondary sm:text-base">
                Portal editorial cepat mencakup 3 divisi aktif (Prime, Impact, Nova),
                hub Turnamen Season 1, Open Recruitment Academy, dan arsip tanding lengkap.
              </p>

              <ul className="mt-5 space-y-2 border-t border-border-subtle pt-4 text-sm text-ink-secondary">
                <li className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-ink-secondary" />
                  <span>Pemuatan instan tanpa mengunduh aset 3D di semua perangkat</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-ink-secondary" />
                  <span>Navigasi cepat antar divisi, jadwal &amp; klasemen Turnamen S1</span>
                </li>
              </ul>

              <div className="mt-6 pt-2">
                <button
                  ref={firstActionRef}
                  type="button"
                  data-testid="enter-standard-mode"
                  onClick={() => onSelect('standard')}
                  className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 border border-border-strong bg-surface-card px-5 font-heading text-base font-bold tracking-[0.05em] text-ink-primary uppercase transition-[background-color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-ink-primary hover:bg-surface-subtle active:translate-y-px"
                >
                  <span>Masuk Standard Mode</span>
                </button>
              </div>
            </div>
          </article>

          {/* Option 2: Full Experience (3D) */}
          <article className="group relative flex flex-col overflow-hidden border border-border-accent bg-bg-elevated/95 shadow-[0_24px_48px_rgba(0,0,0,0.45)] transition-[border-color,transform] duration-[var(--dur-short)] ease-[var(--ease-out)] hover:border-accent-primary">
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-surface-card">
              <Image
                src="/assets/backgrounds/bg-match-loading.webp"
                alt="Pratinjau Full Experience 3D AVOID Prime di stadion Flash Peak"
                fill
                sizes="(min-width: 768px) 46vw, 94vw"
                className="object-cover object-center opacity-85"
              />
              {/* Authentic character cutouts layered subtly inside preview frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center gap-1 px-4"
              >
                <div className="relative h-28 w-24 opacity-90 sm:h-32 sm:w-28">
                  <Image
                    src="/assets/characters/rafael-card.webp"
                    alt=""
                    fill
                    sizes="120px"
                    className="object-contain object-bottom"
                  />
                </div>
                <div className="relative h-32 w-28 sm:h-36 sm:w-32">
                  <Image
                    src="/assets/characters/ford-card.webp"
                    alt=""
                    fill
                    sizes="140px"
                    className="object-contain object-bottom"
                  />
                </div>
                <div className="relative h-28 w-24 opacity-90 sm:h-32 sm:w-28">
                  <Image
                    src="/assets/characters/andrew-card.webp"
                    alt=""
                    fill
                    sizes="120px"
                    className="object-contain object-bottom"
                  />
                </div>
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-bg-elevated via-bg-canvas/25 to-bg-canvas/35"
              />
              <div className="absolute bottom-3 left-4 flex items-center gap-2">
                <span className="chamfer-peak bg-accent-primary px-2.5 py-1 font-heading text-xs font-bold tracking-[0.06em] text-ink-on-accent uppercase">
                  Interaktif 3D
                </span>
                <span className="border border-border-accent/60 bg-bg-canvas/90 px-2.5 py-1 font-heading text-xs font-semibold tracking-[0.04em] text-accent-ink">
                  11 Model Asli Flash Peak
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl font-bold tracking-[-0.015em] text-ink-primary">
                  Full Experience
                </h2>
                <span className="font-heading text-sm font-semibold text-accent-ink">
                  Matchday World
                </span>
              </div>
              <p className="mt-2.5 font-sans text-sm leading-relaxed text-ink-secondary sm:text-base">
                Masuki dunia stadion 3D AVOID CITY: ganti lineup lintas divisi
                (Prime, Impact, Nova), inspeksi 11 model asli Flash Peak 360°,
                lemari trofi back-to-back, dan soundtrack opsional.
              </p>

              <ul className="mt-5 space-y-2 border-t border-border-subtle pt-4 text-sm text-ink-secondary">
                <li className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-accent-primary" />
                  <span>11 rig 3D karakter asli Flash Peak + switcher divisi interaktif</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-accent-primary" />
                  <span>Kamera sinematik antar-zona, inspeksi 360°, &amp; shortcut ke portal</span>
                </li>
              </ul>

              <div className="mt-6 pt-2">
                {webgl.supported ? (
                  <button
                    type="button"
                    data-testid="enter-full-experience"
                    onClick={() => onSelect('full')}
                    className="chamfer-peak inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 bg-accent-primary px-5 font-heading text-base font-bold tracking-[0.05em] text-ink-on-accent uppercase transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-accent-primary-hover active:translate-y-px"
                  >
                    <span>Masuk Full Experience 3D</span>
                  </button>
                ) : (
                  <div
                    role="alert"
                    className="border border-status-loss/40 bg-status-loss-bg/70 p-3.5 text-sm text-ink-primary"
                  >
                    <p className="font-semibold text-status-loss">
                      WebGL tidak tersedia di browser ini
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {webgl.reason ?? 'Perangkat tidak mendukung akselerasi 3D WebGL.'} Gunakan
                      Standard Mode atau coba periksa ulang kemampuan grafis.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={onRetryWebGL}
                        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center border border-border-strong bg-surface-card px-3 font-heading text-xs font-semibold tracking-[0.05em] text-ink-primary uppercase hover:bg-surface-subtle"
                      >
                        Coba Deteksi Ulang
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelect('standard')}
                        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center border border-border-accent bg-accent-muted px-3 font-heading text-xs font-semibold tracking-[0.05em] text-accent-ink uppercase hover:bg-accent-primary hover:text-ink-on-accent"
                      >
                        Lanjut Standard Mode
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </article>
        </div>

        {/* Footer metadata line */}
        <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-border-subtle pt-5 text-center font-sans text-xs text-ink-muted">
          <span>Berdiri {ORGANIZATION.establishedDisplay}</span>
          <span>3 Divisi Aktif · 26 Anggota · 11 Karakter Flash Peak</span>
          <span>Turnamen S1 Rp 300.000 · Data identik pada kedua mode</span>
        </footer>
      </div>
    </div>
  );
}

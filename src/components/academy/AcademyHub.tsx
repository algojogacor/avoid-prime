import Image from 'next/image';
import Link from 'next/link';
import type { AcademyProfile } from '@/types/academy';
import { Container } from '@/components/ui/Container';
import { StatusBadge } from '@/components/ui/StatusBadge';

export interface AcademyHubProps {
  readonly academy: AcademyProfile;
}

export function AcademyHub({ academy }: AcademyHubProps): React.JSX.Element {
  return (
    <div className="bg-bg-canvas py-10 lg:py-14">
      <Container size="wide">
        {/* Hero Split Studio Banner */}
        <section className="grid grid-cols-1 items-center gap-8 rounded-[var(--radius-sm)] border border-border-subtle bg-bg-elevated p-6 lg:grid-cols-12 lg:p-10">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge variant="accent">Open Recruitment Aktif</StatusBadge>
              <StatusBadge variant="neutral">
                {academy.scheduleDay} · {academy.scheduleTime}
              </StatusBadge>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.02em] text-ink-primary uppercase sm:text-4xl lg:text-5xl">
              {academy.title}
            </h1>
            <p className="mt-2 font-heading text-xl font-semibold text-accent-ink">
              {academy.slogan}
            </p>
            <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-ink-secondary">
              {academy.summary}
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-border-subtle py-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium tracking-[0.04em] text-ink-muted uppercase">
                  Format Seleksi Resmi
                </dt>
                <dd className="mt-1 font-sans text-sm font-semibold text-ink-primary">
                  {academy.selectionFormat}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-[0.04em] text-ink-muted uppercase">
                  Identitas Clan Lolos
                </dt>
                <dd className="mt-1 font-heading text-xl font-bold text-accent-ink">
                  Marga {academy.clanTagFormat}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={academy.inviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="chamfer-peak inline-flex min-h-[48px] items-center justify-center bg-accent-primary px-6 font-heading text-base font-bold tracking-[0.04em] text-ink-on-accent uppercase no-underline transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-accent-primary-hover active:translate-y-px"
              >
                Masuk Grup WA Seleksi
              </a>
              <Link
                href="/divisions?tab=nova"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface-card px-5 font-heading text-base font-semibold tracking-[0.03em] text-ink-primary uppercase no-underline transition-[background-color] duration-[var(--dur-micro)] hover:bg-surface-subtle"
              >
                Lihat Jalur Divisi
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="w-full max-w-[340px] overflow-hidden rounded-[var(--radius-sm)] border border-border-accent/50 bg-surface-card">
              <Image
                src={academy.posterSrc}
                alt={academy.posterAlt}
                width={768}
                height={1376}
                priority
                sizes="(max-width: 1023px) 340px, 340px"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Requirements Grid */}
        <section aria-labelledby="academy-req-heading" className="mt-12">
          <h2
            id="academy-req-heading"
            className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl"
          >
            Syarat Minimal Pendaftaran
          </h2>
          <p className="mt-2 max-w-[60ch] text-base text-ink-secondary">
            Pastikan akun Flash Peak Anda memenuhi seluruh kriteria dasar di bawah ini
            sebelum mengikuti sesi seleksi Sabtu malam.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {academy.requirements.map((req) => (
              <article
                key={req.id}
                className="rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5"
              >
                <p className="font-heading text-xs font-bold tracking-[0.06em] text-ink-muted uppercase">
                  {req.label}
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-accent-ink">
                  {req.requirementValue}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {req.note}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Workflow & Promotion Pipeline */}
        <section className="mt-12 grid grid-cols-1 gap-8 border-t border-border-subtle pt-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl">
              Alur Seleksi Sabtu 19.30 WIB
            </h2>
            <p className="mt-2 text-base text-ink-secondary">
              {academy.evaluatorNote}
            </p>

            <ol className="mt-6 space-y-4">
              {academy.workflowSteps.map((step) => (
                <li
                  key={step.stepNumber}
                  className="flex gap-4 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-xs)] border border-border-accent bg-accent-muted font-heading text-base font-bold text-accent-ink tabular-nums">
                    {step.stepNumber}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink-primary">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl">
              Jenjang Promosi Divisi
            </h2>
            <p className="mt-2 text-base text-ink-secondary">
              Setiap pemain yang lolos memiliki jalur peningkatan karier kompetitif
              di dalam AVOID CITY.
            </p>

            <div className="mt-6 space-y-4">
              {academy.promotionTracks.map((track, idx) => (
                <article
                  key={idx}
                  className="rounded-[var(--radius-sm)] border border-border-subtle bg-bg-elevated p-5"
                >
                  <p className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                    {track.title}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-ink-primary">
                    {track.destination}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {track.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}

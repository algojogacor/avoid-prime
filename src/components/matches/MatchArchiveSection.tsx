import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MatchArchiveExplorer } from '@/components/matches/MatchArchiveExplorer';
import type { MatchArchiveSummary, MatchRecord } from '@/types/records';

export interface MatchArchiveSectionProps {
  readonly records: readonly MatchRecord[];
  readonly summary: MatchArchiveSummary;
}

export function MatchArchiveSection({
  records,
  summary,
}: MatchArchiveSectionProps) {
  return (
    <section
      id="matches"
      aria-labelledby="matches-heading"
      className="border-t border-border-subtle bg-bg-canvas py-14 md:py-20 lg:pt-24 lg:pb-28"
    >
      <Container>
        <SectionHeading
          id="matches-heading"
          title="Riwayat Pertandingan"
          description="Catatan resmi hasil tanding menghadapi tim lawan yang terdokumentasi di Flash Peak."
        />

        <div className="mt-8 overflow-hidden rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card">
          <div className="border-b border-border-subtle bg-surface-subtle px-4 py-3 sm:px-6">
            <p className="text-sm font-medium text-ink-secondary">
              Ringkasan Terdokumentasi: {summary.qualifierLabel} (bukan klaim
              seluruh riwayat sepanjang masa).
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-border-subtle lg:grid-cols-4">
            <div className="bg-surface-card p-4 sm:p-6">
              <dt className="text-sm font-medium text-ink-muted">
                Laga Tercatat
              </dt>
              <dd className="mt-2 font-display text-[clamp(2rem,3.4vw+0.75rem,3.25rem)] font-bold leading-none tracking-[-0.02em] tabular-nums text-ink-primary">
                {summary.totalMatches}
              </dd>
            </div>

            <div className="bg-surface-card p-4 sm:p-6">
              <dt className="text-sm font-medium text-ink-muted">Menang (W)</dt>
              <dd className="mt-2 font-display text-[clamp(2rem,3.4vw+0.75rem,3.25rem)] font-bold leading-none tracking-[-0.02em] tabular-nums text-status-win">
                {summary.wins}
              </dd>
            </div>

            <div className="bg-surface-card p-4 sm:p-6">
              <dt className="text-sm font-medium text-ink-muted">Kalah (L)</dt>
              <dd className="mt-2 font-display text-[clamp(2rem,3.4vw+0.75rem,3.25rem)] font-bold leading-none tracking-[-0.02em] tabular-nums text-status-loss">
                {summary.losses}
              </dd>
            </div>

            <div className="bg-surface-card p-4 sm:p-6">
              <dt className="text-sm font-medium text-ink-muted">Tim Lawan</dt>
              <dd className="mt-2 font-display text-[clamp(2rem,3.4vw+0.75rem,3.25rem)] font-bold leading-none tracking-[-0.02em] tabular-nums text-ink-primary">
                {summary.totalOpponents}
              </dd>
            </div>
          </dl>
        </div>

        <MatchArchiveExplorer
          records={records}
          totalOpponents={summary.totalOpponents}
        />
      </Container>
    </section>
  );
}

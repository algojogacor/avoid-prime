import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SquadExplorer } from '@/components/roster/SquadExplorer';
import type { PlayerWithCharacter, RosterSummary } from '@/types/roster';

export interface SquadSectionProps {
  readonly players: readonly PlayerWithCharacter[];
  readonly summary: RosterSummary;
}

export function SquadSection({ players, summary }: SquadSectionProps) {
  return (
    <section
      id="squad"
      aria-labelledby="squad-heading"
      className="relative border-t border-border-subtle bg-bg-elevated py-16 md:py-22 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[280px] overflow-hidden"
      >
        <Image
          src="/assets/backgrounds/bg-dugout.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-[0.24]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--bg-elevated) 68%, transparent) 0%, var(--bg-elevated) 100%)',
          }}
        />
      </div>

      <Container className="relative z-[3]">
        <SectionHeading
          id="squad-heading"
          title="Skuad AVOID Prime"
          description={`${summary.totalPlayers} pemain aktif Flash Peak (${summary.mainCount} Main Squad dan ${summary.substituteCount} Substitute Squad). Pilih pemain untuk melihat detail karakter dan IGN.`}
        />

        <SquadExplorer players={players} summary={summary} />
      </Container>
    </section>
  );
}

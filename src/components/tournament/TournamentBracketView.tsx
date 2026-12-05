import type { TournamentLiveState } from '@/types/tournament';
import { cn } from '@/components/ui/cn';

export interface TournamentBracketViewProps {
  readonly live: TournamentLiveState;
}

export function TournamentBracketView({
  live,
}: TournamentBracketViewProps): React.JSX.Element {
  const left24 = live.bracketRound24.filter((m) => m.side === 'left');
  const right24 = live.bracketRound24.filter((m) => m.side === 'right');
  const left12 = live.bracketRound12.filter((m) => m.side === 'left');
  const right12 = live.bracketRound12.filter((m) => m.side === 'right');

  return (
    <div className="space-y-10">
      {/* Phase Notice */}
      <div className="rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-4 sm:p-5">
        <p className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
          Status Bracket Turnamen Season 1
        </p>
        <p className="mt-1 text-sm text-ink-secondary">
          Pengundian resmi (TM &amp; Drawing Bagan Kiri/Kanan) dilaksanakan pada{' '}
          <strong className="text-ink-primary">Selasa, 15 Desember 2026 pukul 20.00 WIB</strong>.
          Setiap skor dan pemenang babak di bawah ini tersinkronisasi dari database resmi panitia.
        </p>
      </div>

      {/* Round of 24 & Round of 12 */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5">
          <div className="flex items-baseline justify-between gap-2 border-b border-border-subtle pb-3">
            <h3 className="font-display text-xl font-bold text-ink-primary">
              Babak 24 Besar (16 Des 2026)
            </h3>
            <span className="font-heading text-xs font-semibold text-ink-muted uppercase">
              KO BO1 · 12 Laga
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                Bagan Kiri
              </p>
              <ul className="mt-2 space-y-2">
                {left24.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated px-3 py-2.5 text-sm"
                  >
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span className="font-heading font-bold text-ink-secondary">
                        {m.id}
                      </span>
                      <span className="tabular-nums">Skor: {m.score}</span>
                    </div>
                    <p className="mt-1 truncate font-medium text-ink-primary">
                      {m.teamA} vs {m.teamB}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                Bagan Kanan
              </p>
              <ul className="mt-2 space-y-2">
                {right24.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated px-3 py-2.5 text-sm"
                  >
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span className="font-heading font-bold text-ink-secondary">
                        {m.id}
                      </span>
                      <span className="tabular-nums">Skor: {m.score}</span>
                    </div>
                    <p className="mt-1 truncate font-medium text-ink-primary">
                      {m.teamA} vs {m.teamB}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-between gap-6 rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5">
          <div>
            <div className="flex items-baseline justify-between gap-2 border-b border-border-subtle pb-3">
              <h3 className="font-display text-xl font-bold text-ink-primary">
                Babak 12 Besar (17 Des 2026)
              </h3>
              <span className="font-heading text-xs font-semibold text-ink-muted uppercase">
                KO BO1 · 6 Laga
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                  Bagan Kiri
                </p>
                <ul className="mt-2 space-y-2">
                  {left12.map((m) => (
                    <li
                      key={m.id}
                      className="rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated px-3 py-2.5 text-sm"
                    >
                      <div className="flex items-center justify-between text-xs text-ink-muted">
                        <span className="font-heading font-bold text-ink-secondary">
                          {m.id}
                        </span>
                        <span className="tabular-nums">Skor: {m.score}</span>
                      </div>
                      <p className="mt-1 truncate font-medium text-ink-primary">
                        {m.teamA} vs {m.teamB}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                  Bagan Kanan
                </p>
                <ul className="mt-2 space-y-2">
                  {right12.map((m) => (
                    <li
                      key={m.id}
                      className="rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated px-3 py-2.5 text-sm"
                    >
                      <div className="flex items-center justify-between text-xs text-ink-muted">
                        <span className="font-heading font-bold text-ink-secondary">
                          {m.id}
                        </span>
                        <span className="tabular-nums">Skor: {m.score}</span>
                      </div>
                      <p className="mt-1 truncate font-medium text-ink-primary">
                        {m.teamA} vs {m.teamB}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Finals Live Summary */}
          <div className="border-t border-border-subtle pt-4">
            <h4 className="font-display text-lg font-bold text-ink-primary">
              Semifinal, 3rd Place &amp; Grand Final (19 Des · BO3 Live)
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {live.knockoutFinals.map((match) => (
                <div
                  key={match.stage}
                  className={cn(
                    'rounded-[var(--radius-xs)] border px-3 py-2.5 text-sm',
                    match.stage.includes('Grand Final')
                      ? 'border-border-accent bg-accent-muted/35'
                      : 'border-border-subtle bg-bg-elevated'
                  )}
                >
                  <p className="font-heading text-xs font-bold tracking-[0.04em] text-accent-ink uppercase">
                    {match.stage}
                  </p>
                  <p className="mt-1 font-medium text-ink-primary">
                    {match.teamA} vs {match.teamB}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                    Series: {match.seriesScore}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 6 Besar Mini-Groups X & Y */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[live.groupX, live.groupY].map((group) => (
          <section
            key={group.name}
            className="rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5"
          >
            <div className="flex items-baseline justify-between gap-2 border-b border-border-subtle pb-3">
              <h3 className="font-display text-xl font-bold text-ink-primary">
                Babak 6 Besar · {group.name}
              </h3>
              <span className="font-heading text-xs font-semibold text-ink-muted uppercase">
                18 Des 2026 · Top 2 Lolos
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-border-subtle text-xs font-semibold text-ink-muted uppercase">
                    <th className="py-2 pr-2">#</th>
                    <th className="py-2 pr-3">Tim</th>
                    <th className="px-2 py-2 text-center">P</th>
                    <th className="px-2 py-2 text-center">M</th>
                    <th className="px-2 py-2 text-center">S</th>
                    <th className="px-2 py-2 text-center">K</th>
                    <th className="px-2 py-2 text-center">GD</th>
                    <th className="py-2 pl-2 text-right text-accent-ink">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {group.standings.map((row) => (
                    <tr key={`${group.name}-${row.position}`}>
                      <td className="py-2.5 pr-2 font-heading font-bold text-ink-muted">
                        {row.position}
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-ink-primary">
                        {row.teamName}
                      </td>
                      <td className="px-2 py-2.5 text-center text-ink-secondary">
                        {row.played}
                      </td>
                      <td className="px-2 py-2.5 text-center text-ink-secondary">
                        {row.won}
                      </td>
                      <td className="px-2 py-2.5 text-center text-ink-secondary">
                        {row.drawn}
                      </td>
                      <td className="px-2 py-2.5 text-center text-ink-secondary">
                        {row.lost}
                      </td>
                      <td className="px-2 py-2.5 text-center text-ink-secondary">
                        {row.goalDifference}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-heading font-bold text-accent-ink">
                        {row.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="mt-4 space-y-1.5 border-t border-border-subtle pt-3 text-xs text-ink-secondary">
              {group.matches.map((gm) => (
                <li
                  key={gm.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="font-semibold text-ink-primary">
                    {gm.id}: {gm.teamA} vs {gm.teamB}
                  </span>
                  <span className="tabular-nums text-ink-muted">
                    Skor: {gm.score}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

'use client';

import { Fragment, useDeferredValue, useState } from 'react';
import { cn } from '@/components/ui/cn';
import {
  computeOpponentStats,
  filterAndSortMatches,
} from '@/data/selectors';
import type {
  MatchOutcome,
  MatchOutcomeFilter,
  MatchRecord,
  MatchSortOption,
} from '@/types/records';

export interface MatchArchiveExplorerProps {
  readonly records: readonly MatchRecord[];
  readonly totalOpponents: number;
  readonly emptyMessage?: string;
}

function OutcomeChip({ outcome }: { readonly outcome: MatchOutcome }) {
  const isWin = outcome === 'W';
  const isDraw = outcome === 'D';

  return (
    <span
      className={cn(
        'inline-flex h-[28px] min-w-[32px] items-center justify-center rounded-[var(--radius-xs)] border px-2 font-heading text-sm font-bold tabular-nums',
        isWin
          ? 'border-status-win/45 bg-status-win-bg text-status-win'
          : isDraw
            ? 'border-status-draw/45 bg-status-draw-bg text-status-draw'
            : 'border-status-loss/45 bg-status-loss-bg text-status-loss'
      )}
    >
      {outcome}
      <span className="sr-only">
        {' '}
        ({isWin ? 'Menang' : isDraw ? 'Seri' : 'Kalah'})
      </span>
    </span>
  );
}

function EncounterDetails({ record }: { readonly record: MatchRecord }) {
  return (
    <div className="space-y-3 border-t border-border-subtle bg-bg-elevated/70 px-4 py-4 sm:px-5">
      <ol className="flex flex-wrap gap-2">
        {record.results.map((result, idx) => {
          const isWin = result === 'W';
          const isDraw = result === 'D';
          const dateEntry = record.dates?.[idx] ?? null;
          const scoreEntry = record.scores?.[idx] ?? null;

          return (
            <li
              key={`${record.id}-enc-${idx}`}
              className="rounded-[var(--radius-xs)] border border-border-subtle bg-surface-card px-3 py-2 text-sm"
            >
              <span className="font-medium text-ink-muted tabular-nums">
                Pertemuan {idx + 1}:{' '}
              </span>
              <span
                className={cn(
                  'font-semibold',
                  isWin
                    ? 'text-status-win'
                    : isDraw
                      ? 'text-status-draw'
                      : 'text-status-loss'
                )}
              >
                {isWin ? 'Menang (W)' : isDraw ? 'Seri (D)' : 'Kalah (L)'}
              </span>
              {dateEntry || scoreEntry ? (
                <span className="ml-2 text-xs text-ink-muted tabular-nums">
                  {[dateEntry, scoreEntry].filter(Boolean).join(' · ')}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      <p className="text-sm leading-[1.5] text-ink-muted">
        {record.notes ??
          'Catatan arsip: Tanggal pertandingan dan skor gol belum terdokumentasi.'}
      </p>
    </div>
  );
}

export function MatchArchiveExplorer({
  records,
  totalOpponents,
  emptyMessage = 'Belum ada catatan pertandingan yang dipublikasikan untuk divisi ini.',
}: MatchArchiveExplorerProps) {
  const [query, setQuery] = useState('');
  const [outcomeFilter, setOutcomeFilter] =
    useState<MatchOutcomeFilter>('all');
  const [sortBy, setSortBy] = useState<MatchSortOption>('archive');
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  const deferredQuery = useDeferredValue(query);
  const visibleRecords = filterAndSortMatches(records, {
    query: deferredQuery,
    outcomeFilter,
    sortBy,
  });

  if (records.length === 0) {
    return (
      <div className="mt-8 rounded-[var(--radius-sm)] border border-border-strong bg-surface-card p-8 text-base text-ink-secondary">
        {emptyMessage}
      </div>
    );
  }

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleReset() {
    setQuery('');
    setOutcomeFilter('all');
    setSortBy('archive');
  }

  const filterOptions: readonly {
    readonly value: MatchOutcomeFilter;
    readonly label: string;
  }[] = [
    { value: 'all', label: `Semua (${totalOpponents})` },
    { value: 'undefeated', label: 'Tak Terkalahkan' },
    { value: 'has_draw', label: 'Ada Seri' },
    { value: 'has_loss', label: 'Ada Kekalahan' },
    { value: 'multi_match', label: 'Multi-Laga' },
  ];

  const filterButtonClass = (isActive: boolean) =>
    cn(
      'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border px-3.5 font-heading text-[15px] font-semibold tracking-[0.04em] tabular-nums transition-[background-color,border-color,color,transform] duration-[var(--dur-micro)] active:translate-y-px',
      isActive
        ? 'border-border-accent bg-accent-muted text-accent-ink'
        : 'border-border-strong bg-surface-subtle text-ink-secondary hover:bg-surface-card hover:text-ink-primary'
    );

  return (
    <div className="mt-8">
      <div className="rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-4">
            <label
              htmlFor="match-opponent-search"
              className="block text-sm font-medium text-ink-secondary"
            >
              Cari Lawan
            </label>
            <div className="relative mt-1.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 stroke-ink-muted"
                fill="none"
                strokeWidth="1.75"
                strokeLinecap="square"
              >
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.5 10.5L14 14" />
              </svg>

              <input
                id="match-opponent-search"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ketik nama tim lawan..."
                className={cn(
                  'min-h-[44px] w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg-elevated pl-9 text-base text-ink-primary placeholder:text-ink-muted transition-colors duration-[var(--dur-micro)]',
                  query.length > 0 ? 'pr-12' : 'pr-3.5'
                )}
              />

              {query.length > 0 ? (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => setQuery('')}
                  className="absolute right-0 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center text-ink-muted transition-colors duration-[var(--dur-micro)] hover:text-ink-primary"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    className="h-4 w-4 stroke-current"
                    fill="none"
                    strokeWidth="1.75"
                    strokeLinecap="square"
                  >
                    <path d="M4 4L12 12M12 4L4 12" />
                  </svg>
                </button>
              ) : null}
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <span className="block text-sm font-medium text-ink-secondary">
              Filter Catatan
            </span>
            <div
              role="group"
              aria-label="Filter hasil pertandingan"
              className="mt-1.5 flex flex-wrap gap-2"
            >
              {filterOptions.map((option) => {
                const isActive = outcomeFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setOutcomeFilter(option.value)}
                    className={filterButtonClass(isActive)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-w-0 lg:col-span-3">
            <label
              htmlFor="match-sort"
              className="block text-sm font-medium text-ink-secondary"
            >
              Urutkan
            </label>
            <select
              id="match-sort"
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as MatchSortOption)
              }
              className="mt-1.5 min-h-[44px] w-full cursor-pointer rounded-[var(--radius-sm)] border border-border-strong bg-bg-elevated px-3.5 font-sans text-sm font-medium text-ink-primary transition-colors duration-[var(--dur-micro)]"
            >
              <option value="archive">Urutan Arsip</option>
              <option value="matches_desc">Pertemuan Terbanyak</option>
              <option value="name_asc">Nama Lawan (A-Z)</option>
            </select>
          </div>
        </div>

        <p
          aria-live="polite"
          className="mt-4 border-t border-border-subtle pt-3 text-sm font-medium tabular-nums text-ink-muted"
        >
          Menampilkan {visibleRecords.length} dari {totalOpponents} tim lawan.
        </p>
      </div>

      {visibleRecords.length === 0 ? (
        <div className="mt-6 rounded-[var(--radius-sm)] border border-dashed border-border-strong bg-surface-card p-8 text-center sm:text-left">
          <p className="font-heading text-xl font-bold text-ink-primary">
            Tidak ditemukan catatan lawan untuk filter atau kata kunci tersebut.
          </p>
          <p className="mt-2 max-w-[58ch] text-base text-ink-secondary">
            Ubah kata kunci pencarian atau kembalikan filter ke seluruh catatan
            lawan yang terdokumentasi.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] bg-accent-primary px-5 font-heading text-base font-bold tracking-[0.03em] text-ink-on-accent transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-accent-primary-hover active:translate-y-px"
          >
            Reset Pencarian &amp; Filter
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 hidden overflow-hidden rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card md:block">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                Arsip hasil pertandingan AVOID Prime per tim lawan berdasarkan
                catatan yang terdokumentasi saat ini.
              </caption>
              <thead>
                <tr className="border-b border-border-subtle bg-surface-subtle text-xs font-semibold tracking-[0.04em] text-ink-muted uppercase">
                  <th
                    scope="col"
                    className="w-14 px-3 py-3.5 tabular-nums lg:px-4"
                  >
                    #
                  </th>
                  <th scope="col" className="px-3 py-3.5 lg:px-4">
                    Tim Lawan
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3.5 whitespace-nowrap tabular-nums lg:px-4"
                  >
                    Laga
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3.5 whitespace-nowrap tabular-nums lg:px-4"
                  >
                    Rekor W-D-L
                  </th>
                  <th scope="col" className="px-3 py-3.5 lg:px-4">
                    Urutan Hasil
                  </th>
                  <th scope="col" className="px-3 py-3.5 text-right lg:px-4">
                    Rincian
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {visibleRecords.map((record, index) => {
                  const stats = computeOpponentStats(record);
                  const isExpanded = expandedIds.has(record.id);
                  const rowIndex = String(index + 1).padStart(2, '0');
                  const detailId = `match-detail-desktop-${record.id}`;

                  return (
                    <Fragment key={record.id}>
                      <tr className="transition-colors duration-[var(--dur-micro)] hover:bg-surface-subtle/60">
                        <td className="px-3 py-4 font-heading text-sm font-semibold tabular-nums text-ink-muted lg:px-4">
                          {rowIndex}
                        </td>
                        <td className="px-3 py-4 font-display text-base font-bold text-ink-primary lg:px-4">
                          {record.opponent}
                        </td>
                        <td className="px-3 py-4 text-sm font-medium whitespace-nowrap tabular-nums text-ink-secondary lg:px-4">
                          {stats.played} Laga
                        </td>
                        <td className="px-3 py-4 font-heading text-base font-bold whitespace-nowrap tabular-nums text-ink-primary lg:px-4">
                          {stats.draws > 0
                            ? `${stats.wins}W - ${stats.draws}D - ${stats.losses}L`
                            : `${stats.wins}W - ${stats.losses}L`}
                        </td>
                        <td className="px-3 py-4 lg:px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {record.results.map((result, resIdx) => (
                              <OutcomeChip
                                key={`${record.id}-chip-${resIdx}`}
                                outcome={result}
                              />
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right lg:px-4">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            aria-controls={detailId}
                            onClick={() => toggleExpanded(record.id)}
                            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-border-strong bg-surface-subtle px-3 font-heading text-sm font-semibold tracking-[0.03em] text-ink-primary transition-[background-color,border-color,transform] duration-[var(--dur-micro)] hover:bg-bg-elevated active:translate-y-px"
                          >
                            <span>{isExpanded ? 'Tutup' : 'Detail'}</span>
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 16 16"
                              className={cn(
                                'h-4 w-4 stroke-current transition-transform duration-[var(--dur-short)]',
                                isExpanded && 'rotate-180'
                              )}
                              fill="none"
                              strokeWidth="1.75"
                              strokeLinecap="square"
                            >
                              <path d="M3.5 6L8 10.5L12.5 6" />
                            </svg>
                          </button>
                        </td>
                      </tr>

                      <tr className="border-none">
                        <td colSpan={6} className="p-0">
                          <div
                            id={detailId}
                            aria-hidden={!isExpanded}
                            className={cn(
                              'grid transition-[grid-template-rows] duration-[var(--dur-short)] ease-[var(--ease-in-out)]',
                              isExpanded
                                ? 'grid-rows-[1fr]'
                                : 'grid-rows-[0fr]'
                            )}
                          >
                            <div
                              className={cn(
                                'overflow-hidden',
                                !isExpanded && 'invisible'
                              )}
                            >
                              <EncounterDetails record={record} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul role="list" className="mt-6 space-y-3 md:hidden">
            {visibleRecords.map((record, index) => {
              const stats = computeOpponentStats(record);
              const isExpanded = expandedIds.has(record.id);
              const rowIndex = String(index + 1).padStart(2, '0');
              const detailId = `match-detail-mobile-${record.id}`;

              return (
                <li key={record.id} className="min-w-0">
                  <article className="rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <span className="font-heading text-xs font-semibold tabular-nums text-ink-muted">
                          #{rowIndex}
                        </span>
                        <h3 className="mt-0.5 break-words font-display text-lg font-bold leading-snug text-ink-primary">
                          {record.opponent}
                        </h3>
                      </div>

                      <span className="shrink-0 rounded-[var(--radius-xs)] border border-border-subtle bg-bg-elevated px-2.5 py-1 font-heading text-sm font-bold tabular-nums text-ink-primary">
                        {stats.draws > 0
                          ? `${stats.wins}W - ${stats.draws}D - ${stats.losses}L`
                          : `${stats.wins}W - ${stats.losses}L`}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                      <span className="text-sm font-medium tabular-nums text-ink-secondary">
                        {stats.played} Laga
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {record.results.map((result, resIdx) => (
                          <OutcomeChip
                            key={`${record.id}-mchip-${resIdx}`}
                            outcome={result}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="mt-3">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={detailId}
                        onClick={() => toggleExpanded(record.id)}
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] border border-border-strong bg-surface-subtle px-3.5 font-heading text-sm font-semibold tracking-[0.03em] text-ink-primary transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-bg-elevated active:translate-y-px"
                      >
                        <span>Rincian Pertemuan</span>
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          className={cn(
                            'h-4 w-4 stroke-current transition-transform duration-[var(--dur-short)]',
                            isExpanded && 'rotate-180'
                          )}
                          fill="none"
                          strokeWidth="1.75"
                          strokeLinecap="square"
                        >
                          <path d="M3.5 6L8 10.5L12.5 6" />
                        </svg>
                      </button>

                      <div
                        id={detailId}
                        aria-hidden={!isExpanded}
                        className={cn(
                          'grid transition-[grid-template-rows] duration-[var(--dur-short)] ease-[var(--ease-in-out)]',
                          isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                        )}
                      >
                        <div
                          className={cn(
                            'overflow-hidden',
                            !isExpanded && 'invisible'
                          )}
                        >
                          <div className="mt-3">
                            <EncounterDetails record={record} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

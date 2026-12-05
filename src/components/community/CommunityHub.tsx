'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import type {
  CommunityProfile,
  OfficialMediaAsset,
} from '@/types/community';
import { Container } from '@/components/ui/Container';
import { StatusBadge } from '@/components/ui/StatusBadge';

export interface CommunityHubProps {
  readonly community: CommunityProfile;
}

export function CommunityHub({
  community,
}: CommunityHubProps): React.JSX.Element {
  const [selectedMedia, setSelectedMedia] = useState<OfficialMediaAsset | null>(
    null
  );

  useEffect(() => {
    if (!selectedMedia) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedMedia(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedMedia]);

  return (
    <div className="bg-bg-canvas py-10 lg:py-14">
      <Container size="wide">
        <header className="border-b border-border-subtle pb-7">
          <p className="font-heading text-xs font-bold tracking-[0.08em] text-accent-ink uppercase">
            KOMUNITAS, KEPEMIMPINAN &amp; DOKUMENTASI
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-ink-primary uppercase sm:text-4xl lg:text-5xl">
            {community.title}
          </h1>
          <p className="mt-3 max-w-[66ch] text-base leading-relaxed text-ink-secondary">
            {community.subtitle}
          </p>
        </header>

        {/* Management & Division Captains */}
        <section aria-labelledby="mgmt-heading" className="mt-10">
          <h2
            id="mgmt-heading"
            className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl"
          >
            Manajemen &amp; Kapten Divisi
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {community.management.map((person) => (
              <article
                key={person.id}
                className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5"
              >
                <div>
                  <StatusBadge variant="accent">{person.scopeLabel}</StatusBadge>
                  <h3 className="mt-3 font-display text-xl font-bold text-ink-primary">
                    {person.name}
                  </h3>
                  <p className="mt-0.5 font-sans text-sm font-semibold text-accent-ink">
                    {person.ign}
                  </p>
                  <p className="mt-2 font-heading text-sm font-bold text-ink-secondary uppercase">
                    {person.roleTitle}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {person.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Content Partner Spotlight */}
        <section
          aria-labelledby="partners-heading"
          className="mt-12 border-t border-border-subtle pt-10"
        >
          <h2
            id="partners-heading"
            className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl"
          >
            Kreator &amp; Mitra Siaran Resmi
          </h2>

          <div className="mt-5 space-y-5">
            {community.partners.map((partner) => (
              <article
                key={partner.id}
                className="grid grid-cols-1 items-center gap-6 rounded-[var(--radius-sm)] border border-border-accent/55 bg-bg-elevated p-6 lg:grid-cols-12"
              >
                <div className="overflow-hidden rounded-[var(--radius-xs)] border border-border-subtle bg-surface-card lg:col-span-4">
                  <Image
                    src={partner.visualSrc}
                    alt={partner.visualAlt}
                    width={688}
                    height={1024}
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                </div>
                <div className="lg:col-span-8">
                  <StatusBadge variant="accent">
                    {partner.platformLabel}
                  </StatusBadge>
                  <h3 className="mt-3 font-display text-2xl font-bold text-ink-primary sm:text-3xl">
                    {partner.name}
                  </h3>
                  <p className="mt-1 font-heading text-base font-semibold text-accent-ink">
                    {partner.roleTitle} · {partner.handle}
                  </p>
                  <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-ink-secondary">
                    {partner.summary}
                  </p>
                  <div className="mt-5">
                    <a
                      href={partner.featuredUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="chamfer-peak inline-flex min-h-[46px] items-center justify-center bg-accent-primary px-5 font-heading text-sm font-bold tracking-[0.04em] text-ink-on-accent uppercase no-underline transition-[background-color] duration-[var(--dur-micro)] hover:bg-accent-primary-hover"
                    >
                      {partner.featuredLabel} &rarr;
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Public Channels */}
        <section
          aria-labelledby="channels-heading"
          className="mt-12 border-t border-border-subtle pt-10"
        >
          <h2
            id="channels-heading"
            className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl"
          >
            Kanal Publik &amp; Tautan Resmi
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {community.channels.map((channel) => (
              <article
                key={channel.id}
                className="flex flex-col justify-between rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card p-5"
              >
                <div>
                  <span className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                    {channel.category}
                  </span>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-ink-primary">
                    {channel.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {channel.description}
                  </p>
                </div>
                <div className="mt-4 pt-2">
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface-subtle px-4 font-heading text-sm font-bold tracking-[0.04em] text-ink-primary uppercase no-underline transition-[background-color,border-color] duration-[var(--dur-micro)] hover:border-accent-primary hover:bg-bg-elevated"
                  >
                    {channel.ctaLabel} &rarr;
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Official Media & Poster Archive */}
        <section
          aria-labelledby="media-archive-heading"
          className="mt-12 border-t border-border-subtle pt-10"
        >
          <h2
            id="media-archive-heading"
            className="font-display text-2xl font-bold text-ink-primary uppercase sm:text-3xl"
          >
            Arsip Poster &amp; Media Resmi
          </h2>
          <p className="mt-2 max-w-[60ch] text-base text-ink-secondary">
            Pilih poster di bawah ini untuk melihat ukuran penuh materi publikasi
            resmi AVOID CITY.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {community.mediaArchive.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedMedia(item)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-[var(--radius-sm)] border border-border-subtle bg-surface-card text-left transition-[border-color,background-color] duration-[var(--dur-micro)] hover:border-border-accent hover:bg-surface-subtle"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-border-subtle bg-bg-elevated">
                  <Image
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    width={item.width}
                    height={item.height}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-4">
                  <span className="font-heading text-xs font-bold tracking-[0.06em] text-accent-ink uppercase">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-ink-primary">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {item.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </Container>

      {/* Media Preview Modal */}
      {selectedMedia ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedMedia.title}
          className="fixed inset-0 z-[400] flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={() => setSelectedMedia(null)}
            className="fixed inset-0 bg-bg-canvas/85 backdrop-blur-xs"
          />
          <div className="relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-[var(--radius-md)] border border-border-strong bg-surface-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
              <div className="min-w-0 pr-3">
                <p className="font-heading text-xs font-bold text-accent-ink uppercase">
                  {selectedMedia.category}
                </p>
                <h3 className="truncate font-display text-lg font-bold text-ink-primary">
                  {selectedMedia.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMedia(null)}
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface-subtle px-3 font-heading text-sm font-semibold text-ink-primary hover:bg-bg-elevated"
              >
                Tutup
              </button>
            </div>
            <div className="overflow-y-auto bg-bg-canvas p-4">
              <Image
                src={selectedMedia.imageSrc}
                alt={selectedMedia.imageAlt}
                width={selectedMedia.width}
                height={selectedMedia.height}
                className="mx-auto h-auto max-h-[70dvh] w-auto object-contain"
              />
              <p className="mt-3 text-center text-sm text-ink-secondary">
                {selectedMedia.description}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

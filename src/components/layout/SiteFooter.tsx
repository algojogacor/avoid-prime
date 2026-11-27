import Image from 'next/image';
import type { NavItem, OrganizationProfile } from '@/types/organization';
import { Container } from '@/components/ui/Container';

export interface SiteFooterProps {
  readonly organization: OrganizationProfile;
  readonly navItems: readonly NavItem[];
}

export function SiteFooter({
  organization,
  navItems,
}: SiteFooterProps): React.JSX.Element {
  return (
    <footer className="border-t border-border-subtle bg-bg-canvas py-10 lg:py-14">
      <Container>
        <div className="flex flex-col gap-6 border-b border-border-subtle pb-8 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <Image
              src={organization.logoSrc}
              alt={organization.logoAlt}
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="font-display text-lg font-bold tracking-[0.02em] text-ink-primary">
                AVOID PRIME
              </p>
              <p className="mt-0.5 font-sans text-sm text-ink-secondary">
                Divisi dari {organization.parentOrganization} ·{' '}
                {organization.waveIdentity} · Berdiri{' '}
                {organization.establishedDisplay}
              </p>
            </div>
          </div>

          <nav
            aria-label="Navigasi kaki halaman"
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
          >
            <a
              href="#home"
              className="inline-flex min-h-[44px] items-center px-2.5 font-heading text-base font-semibold text-ink-secondary whitespace-nowrap no-underline transition-colors duration-[var(--dur-micro)] hover:text-ink-primary"
            >
              Beranda
            </a>
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="inline-flex min-h-[44px] items-center px-2.5 font-heading text-base font-semibold text-ink-secondary whitespace-nowrap no-underline transition-colors duration-[var(--dur-micro)] hover:text-ink-primary"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#home"
              className="inline-flex min-h-[44px] items-center rounded-[4px] border border-border-strong bg-surface-card px-3 font-heading text-sm font-semibold tracking-[0.03em] text-ink-primary whitespace-nowrap no-underline transition-[background-color,border-color] duration-[var(--dur-micro)] hover:bg-surface-subtle"
            >
              Kembali ke Atas
            </a>
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-3 pt-6 font-sans text-sm text-ink-muted sm:flex-row sm:items-start">
          <p className="shrink-0">
            &copy; 2026 {organization.name} ({organization.parentOrganization}).{' '}
            {organization.motto}
          </p>
          <p className="max-w-[62ch] sm:text-right">
            {organization.assetAttributionNote}
          </p>
        </div>
      </Container>
    </footer>
  );
}

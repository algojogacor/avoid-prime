'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavItem, OrganizationProfile } from '@/types/organization';
import { Container } from '@/components/ui/Container';
import { MobileNavDrawer } from '@/components/layout/MobileNavDrawer';
import { ModeSwitchButton } from '@/components/experience/ModeSwitchButton';

export interface SiteHeaderProps {
  readonly organization: OrganizationProfile;
  readonly navItems: readonly NavItem[];
}

export function SiteHeader({
  organization,
  navItems,
}: SiteHeaderProps): React.JSX.Element {
  const pathname = usePathname();

  return (
    <header
      id="top"
      className="sticky top-0 z-[var(--z-sticky)] h-14 border-b border-border-subtle bg-bg-canvas/90 backdrop-blur-[10px] md:h-16"
    >
      <Container
        size="wide"
        className="flex h-full items-center justify-between gap-3"
      >
        <Link
          href="/"
          className="inline-flex min-h-[44px] min-w-0 items-center gap-2.5 no-underline sm:gap-3"
        >
          <Image
            src={organization.logoSrc}
            alt={organization.logoAlt}
            width={40}
            height={40}
            priority
            className="h-9 w-9 shrink-0 object-contain md:h-10 md:w-10"
          />
          <span className="font-display text-base font-bold tracking-[0.02em] text-ink-primary whitespace-nowrap sm:text-lg">
            AVOID CITY
          </span>
          <span className="hidden border-l border-border-subtle pl-3 font-heading text-xs font-semibold tracking-[0.08em] text-ink-muted uppercase whitespace-nowrap lg:inline-flex">
            HUB · FLASH PEAK
          </span>
        </Link>

        <div className="flex items-center gap-2 lg:gap-3">
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 md:flex lg:gap-1.5"
          >
            {navItems.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 border-b-2 px-2.5 font-heading text-sm font-semibold tracking-[0.04em] uppercase whitespace-nowrap no-underline transition-[color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] active:translate-y-px lg:px-3 lg:text-[0.95rem] ${
                    isActive
                      ? 'border-accent-primary text-ink-primary'
                      : 'border-transparent text-ink-secondary hover:border-border-strong hover:text-ink-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="rounded-[2px] border border-accent-primary/45 bg-accent-primary/15 px-1.5 py-0.5 font-heading text-[11px] leading-none font-bold text-accent-ink">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <ModeSwitchButton variant="header" />
          <MobileNavDrawer items={navItems} activePath={pathname} />
        </div>
      </Container>
    </header>
  );
}

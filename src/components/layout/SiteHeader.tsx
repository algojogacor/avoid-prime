import Image from 'next/image';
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
  return (
    <header className="sticky top-0 z-[var(--z-sticky)] h-14 border-b border-border-subtle bg-bg-canvas/88 backdrop-blur-[10px] md:h-16">
      <Container
        size="wide"
        className="flex h-full items-center justify-between gap-4"
      >
        <a
          href="#home"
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
            AVOID PRIME
          </span>
          <span className="hidden border-l border-border-subtle pl-3 font-heading text-xs font-semibold tracking-[0.06em] text-ink-muted whitespace-nowrap lg:inline-flex">
            FLASH PEAK
          </span>
        </a>

        <div className="flex items-center gap-2 lg:gap-3">
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 md:flex lg:gap-2"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="inline-flex min-h-[44px] items-center border-b-2 border-transparent px-3 font-heading text-base font-semibold tracking-[0.03em] text-ink-secondary whitespace-nowrap no-underline transition-[color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-accent-primary hover:text-ink-primary active:translate-y-px"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <ModeSwitchButton variant="header" />
          <MobileNavDrawer items={navItems} />
        </div>
      </Container>
    </header>
  );
}

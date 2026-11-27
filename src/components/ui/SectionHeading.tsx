import { cn } from '@/components/ui/cn';

export interface SectionHeadingProps {
  readonly id: string;
  readonly eyebrow?: string;
  readonly title: string;
  readonly description?: string;
  readonly align?: 'left' | 'center';
  readonly className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: SectionHeadingProps): React.JSX.Element {
  const isCentered = align === 'center';

  return (
    <header
      className={cn(
        'min-w-0',
        isCentered ? 'mx-auto max-w-[44rem] text-center' : 'max-w-[44rem]',
        className
      )}
    >
      {eyebrow ? (
        <p className="mb-2 font-heading text-sm font-semibold tracking-[0.06em] text-accent-ink">
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className="font-display text-[clamp(1.75rem,2.6vw+0.85rem,2.75rem)] font-bold leading-[1.1] tracking-[-0.015em] text-ink-primary [text-wrap:balance]"
      >
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            'mt-3 font-sans text-base leading-[1.6] text-ink-secondary',
            isCentered ? 'mx-auto max-w-[60ch]' : 'max-w-[62ch]'
          )}
        >
          {description}
        </p>
      ) : null}
    </header>
  );
}

import type { ReactNode } from 'react';
import { cn } from '@/components/ui/cn';

export interface ContainerProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly size?: 'default' | 'narrow' | 'wide';
}

const SIZE_CLASSES: Readonly<Record<NonNullable<ContainerProps['size']>, string>> = {
  default: 'max-w-[78rem]',
  wide: 'max-w-[86rem]',
  narrow: 'max-w-[64rem]',
};

export function Container({
  children,
  className,
  size = 'default',
}: ContainerProps): React.JSX.Element {
  return (
    <div
      className={cn(
        'mx-auto w-full px-[clamp(1rem,4vw,2.5rem)]',
        SIZE_CLASSES[size],
        className
      )}
    >
      {children}
    </div>
  );
}

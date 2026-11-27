'use client';

import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/components/ui/cn';
import type { PlayerRole } from '@/types/roster';

export interface SafePlayerImageProps {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly sizes: string;
  readonly fallbackRoleCode: PlayerRole;
  readonly className?: string;
  readonly fallbackClassName?: string;
  readonly priority?: boolean;
}

/**
 * Renders a Flash Peak character image with a controlled role-monogram fallback
 * when the image fails to decode. Pass `key={src}` from callers so error state
 * resets automatically across player switches without an effect.
 */
export function SafePlayerImage({
  src,
  alt,
  width,
  height,
  sizes,
  fallbackRoleCode,
  className,
  fallbackClassName,
  priority = false,
}: SafePlayerImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex h-full w-full items-center justify-center bg-surface-subtle font-display font-bold tracking-tight text-ink-muted select-none',
          fallbackClassName
        )}
      >
        {fallbackRoleCode}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

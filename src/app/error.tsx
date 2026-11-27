'use client';

import { useEffect } from 'react';
import { Container } from '@/components/ui/Container';

export default function ErrorPage({
  error,
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}): React.JSX.Element {
  useEffect(() => {
    console.error('AVOID Prime route error:', error);
  }, [error]);

  return (
    <section className="bg-bg-canvas py-20 md:py-28">
      <Container size="narrow">
        <div className="rounded-[6px] border border-border-strong bg-surface-card p-6 sm:p-8">
          <p className="font-heading text-sm font-semibold tracking-[0.06em] text-accent-ink uppercase">
            Gangguan Tampilan
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary">
            Halaman gagal dimuat karena kendala teknis.
          </h1>
          <p className="mt-3 max-w-[56ch] font-sans text-base text-ink-secondary">
            Terjadi kesalahan saat menyiapkan tampilan profil AVOID Prime.
            Silakan muat ulang halaman untuk mencoba kembali.
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={reset}
              className="chamfer-peak inline-flex min-h-[44px] cursor-pointer items-center justify-center bg-accent-primary px-6 font-heading text-base font-bold tracking-[0.04em] text-ink-on-accent transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-accent-primary-hover active:translate-y-px"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}

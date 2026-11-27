import Link from 'next/link';
import { Container } from '@/components/ui/Container';

export default function NotFound(): React.JSX.Element {
  return (
    <section className="bg-bg-canvas py-20 md:py-28">
      <Container size="narrow">
        <div className="rounded-[6px] border border-border-strong bg-surface-card p-6 sm:p-8">
          <p className="font-heading text-sm font-semibold tracking-[0.06em] text-accent-ink uppercase">
            Arsip 404
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            Halaman Tidak Ditemukan
          </h1>
          <p className="mt-3 max-w-[56ch] font-sans text-base text-ink-secondary">
            Tautan yang Anda tuju tidak tersedia pada arsip resmi AVOID Prime.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="chamfer-peak inline-flex min-h-[44px] items-center justify-center bg-accent-primary px-6 font-heading text-base font-bold tracking-[0.04em] text-ink-on-accent no-underline transition-[background-color,transform] duration-[var(--dur-micro)] hover:bg-accent-primary-hover active:translate-y-px"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

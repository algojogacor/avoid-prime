import { Container } from '@/components/ui/Container';

export default function Loading(): React.JSX.Element {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-bg-canvas py-16 md:py-24"
    >
      <span className="sr-only">Memuat profil resmi AVOID Prime...</span>
      <Container size="wide">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-4 md:col-span-7">
            <div className="h-5 w-64 rounded-[2px] bg-surface-subtle" />
            <div className="h-14 w-80 max-w-full rounded-[4px] bg-surface-card" />
            <div className="h-6 w-96 max-w-full rounded-[2px] bg-surface-card" />
            <div className="h-20 w-full max-w-[52ch] rounded-[4px] bg-surface-card" />
            <div className="flex gap-3 pt-2">
              <div className="h-12 w-36 rounded-[4px] bg-surface-subtle" />
              <div className="h-12 w-40 rounded-[4px] bg-surface-card" />
            </div>
          </div>
          <div className="flex items-center justify-center md:col-span-5">
            <div className="h-52 w-52 rounded-[6px] bg-surface-card" />
          </div>
        </div>
      </Container>
    </div>
  );
}

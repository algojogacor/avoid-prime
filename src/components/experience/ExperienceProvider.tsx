'use client';

import dynamic from 'next/dynamic';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  ExperienceBeatId,
  ExperienceMode,
  ExperienceState,
} from '@/data/experience';
import { EntryExperienceSelector } from '@/components/experience/EntryExperienceSelector';
import {
  beatToSectionId,
  detectWebGLSupport,
  readStoredExperienceMode,
  sectionIdToBeat,
  setDocumentExperienceAttribute,
  writeStoredExperienceMode,
  type WebGLCapability,
} from '@/lib/experience-storage';

// Lazy-loaded ONLY when Full Experience is selected: Standard Mode NEVER downloads Three.js or 3D code.
const FullExperienceShell = dynamic(
  () => import('@/components/experience/FullExperienceShell'),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-[450] flex items-center justify-center bg-bg-canvas text-ink-primary"
      >
        <div className="border border-border-subtle bg-bg-elevated px-6 py-4 text-center">
          <p className="font-heading text-xs font-bold tracking-[0.12em] text-accent-ink uppercase">
            AVOID Prime · Matchday World 3D
          </p>
          <p className="mt-1 font-display text-lg font-bold text-ink-primary">
            Menyiapkan Mesin 3D...
          </p>
        </div>
      </div>
    ),
  }
);

interface ExperienceContextValue {
  readonly state: ExperienceState;
  readonly activeBeat: ExperienceBeatId;
  readonly webgl: WebGLCapability;
  readonly switchMode: (mode: ExperienceMode, targetBeat?: ExperienceBeatId) => void;
  readonly openSelector: () => void;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function useExperience(): ExperienceContextValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error('useExperience must be used inside ExperienceProvider');
  }
  return ctx;
}

export interface ExperienceProviderProps {
  readonly children: React.ReactNode;
}

export function ExperienceProvider({
  children,
}: ExperienceProviderProps): React.JSX.Element {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<ExperienceState>('standard');
  const [activeBeat, setActiveBeat] = useState<ExperienceBeatId>('arrival');
  const [webgl, setWebgl] = useState<WebGLCapability>({
    supported: true,
    renderer: null,
    reason: null,
  });
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const cap = detectWebGLSupport();
    setWebgl(cap);

    const hashBeat =
      typeof window !== 'undefined' && window.location.hash
        ? sectionIdToBeat(window.location.hash)
        : 'arrival';
    setActiveBeat(hashBeat);

    const stored = readStoredExperienceMode();
    if (stored === 'full' && !cap.supported) {
      // Stored preference was Full, but WebGL is unavailable on this device -> show selector with fallback UI
      setState('selecting');
      setDocumentExperienceAttribute('selecting');
    } else if (stored) {
      setState(stored);
      setDocumentExperienceAttribute(stored);
    } else {
      setState('selecting');
      setDocumentExperienceAttribute('selecting');
    }
    setHydrated(true);
  }, []);

  // Lock body scroll while overlay selector or 3D canvas owns viewport
  useEffect(() => {
    if (!hydrated) return;
    setDocumentExperienceAttribute(state);
    if (state === 'standard') {
      document.body.style.overflow = '';
    } else {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [hydrated, state]);

  const handleRetryWebGL = useCallback(() => {
    const cap = detectWebGLSupport();
    setWebgl(cap);
    setAnnouncement(
      cap.supported
        ? 'WebGL terdeteksi. Full Experience 3D siap dijalankan.'
        : 'WebGL masih belum tersedia pada browser ini.'
    );
  }, []);

  const switchMode = useCallback(
    (mode: ExperienceMode, targetBeat?: ExperienceBeatId) => {
      if (mode === 'full') {
        const cap = detectWebGLSupport();
        setWebgl(cap);
        if (!cap.supported) {
          setState('selecting');
          setDocumentExperienceAttribute('selecting');
          setAnnouncement(
            'WebGL tidak tersedia. Silakan lanjutkan dengan Standard Mode.'
          );
          return;
        }
        if (targetBeat) {
          setActiveBeat(targetBeat);
        }
        writeStoredExperienceMode('full');
        setState('full');
        setDocumentExperienceAttribute('full');
        setAnnouncement('Memasuki Full Experience 3D AVOID Prime.');
        return;
      }

      // Switching to Standard Mode: preserve current beat's corresponding section anchor
      const destBeat = targetBeat ?? activeBeat;
      const sectionId = beatToSectionId(destBeat);
      writeStoredExperienceMode('standard');
      setState('standard');
      setDocumentExperienceAttribute('standard');
      setAnnouncement('Beralih ke Standard Mode.');

      window.requestAnimationFrame(() => {
        const targetEl =
          document.getElementById(sectionId) ??
          document.getElementById('main-content');
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
        const mainEl = document.getElementById('main-content');
        mainEl?.focus({ preventScroll: true });
      });
    },
    [activeBeat]
  );

  const openSelector = useCallback(() => {
    setState('selecting');
    setDocumentExperienceAttribute('selecting');
  }, []);

  const ctxValue = useMemo<ExperienceContextValue>(
    () => ({
      state,
      activeBeat,
      webgl,
      switchMode,
      openSelector,
    }),
    [state, activeBeat, webgl, switchMode, openSelector]
  );

  const standardHidden = hydrated && state !== 'standard';

  return (
    <ExperienceContext.Provider value={ctxValue}>
      {/* Live region for assistive technology mode announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Preserved Standard Mode shell (always server-rendered for SEO & fast Standard Mode) */}
      <div
        data-standard-shell="true"
        aria-hidden={standardHidden || undefined}
        inert={standardHidden ? true : undefined}
      >
        {children}
      </div>

      {/* First-entry Branded Mode Selector */}
      {hydrated && state === 'selecting' && (
        <EntryExperienceSelector
          webgl={webgl}
          onSelect={(mode) => switchMode(mode)}
          onRetryWebGL={handleRetryWebGL}
        />
      )}

      {/* Lazily-loaded Interactive 3D Full Experience */}
      {hydrated && state === 'full' && (
        <FullExperienceShell
          initialBeat={activeBeat}
          onBeatChange={setActiveBeat}
          onSwitchToStandard={() => switchMode('standard')}
        />
      )}
    </ExperienceContext.Provider>
  );
}

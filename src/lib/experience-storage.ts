import {
  EXPERIENCE_BEATS,
  type ExperienceBeatId,
  type ExperienceMode,
  type ExperienceState,
} from '@/data/experience';

export const EXPERIENCE_STORAGE_KEY = 'avoid_prime_experience_mode';

export interface WebGLCapability {
  readonly supported: boolean;
  readonly renderer: string | null;
  readonly reason: string | null;
}

export function isValidExperienceMode(value: unknown): value is ExperienceMode {
  return value === 'standard' || value === 'full';
}

export function readQueryModeOverride(): ExperienceMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('mode');
    if (isValidExperienceMode(raw)) {
      return raw;
    }
  } catch {
    // Ignore malformed query state
  }
  return null;
}

export function readStoredExperienceMode(): ExperienceMode | null {
  const queryOverride = readQueryModeOverride();
  if (queryOverride) return queryOverride;

  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(EXPERIENCE_STORAGE_KEY);
    if (isValidExperienceMode(raw)) {
      return raw;
    }
  } catch {
    // Storage may be unavailable in restricted contexts
  }
  return null;
}

export function writeStoredExperienceMode(mode: ExperienceMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EXPERIENCE_STORAGE_KEY, mode);
  } catch {
    // Continue in-memory gracefully if storage is disabled
  }
}

export function setDocumentExperienceAttribute(state: ExperienceState): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.experience = state;
}

export function detectWebGLSupport(): WebGLCapability {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      supported: false,
      renderer: null,
      reason: 'Lingkungan browser belum siap.',
    };
  }

  try {
    if (!window.WebGLRenderingContext) {
      return {
        supported: false,
        renderer: null,
        reason: 'Browser ini tidak mendukung WebGL.',
      };
    }

    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2', {
        failIfMajorPerformanceCaveat: false,
      }) as WebGL2RenderingContext | null) ??
      (canvas.getContext('webgl', {
        failIfMajorPerformanceCaveat: false,
      }) as WebGLRenderingContext | null);

    if (!gl) {
      return {
        supported: false,
        renderer: null,
        reason: 'Konteks WebGL tidak dapat diinisialisasi pada perangkat ini.',
      };
    }

    let renderer: string | null = null;
    try {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const raw = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        if (typeof raw === 'string' && raw.trim().length > 0) {
          renderer = raw.trim();
        }
      }
    } catch {
      // Optional debug info extension
    }

    const loseCtx = gl.getExtension('WEBGL_lose_context');
    loseCtx?.loseContext();

    return {
      supported: true,
      renderer,
      reason: null,
    };
  } catch {
    return {
      supported: false,
      renderer: null,
      reason: 'Akselerasi WebGL diblokir atau tidak tersedia.',
    };
  }
}

export function sectionIdToBeat(sectionId: string): ExperienceBeatId {
  const clean = sectionId.replace(/^#/, '').trim().toLowerCase();
  const match = EXPERIENCE_BEATS.find((beat) => beat.sectionId === clean);
  return match ? match.id : 'arrival';
}

export function beatToSectionId(beatId: ExperienceBeatId): string {
  const match = EXPERIENCE_BEATS.find((beat) => beat.id === beatId);
  return match ? match.sectionId : 'home';
}

export function detectVisibleStandardSection(): ExperienceBeatId {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'arrival';
  }
  const hash = window.location.hash;
  if (hash) {
    const fromHash = sectionIdToBeat(hash);
    if (fromHash !== 'arrival' || hash === '#home') {
      return fromHash;
    }
  }

  const probeY = window.scrollY + window.innerHeight * 0.35;
  let active: ExperienceBeatId = 'arrival';
  for (const beat of EXPERIENCE_BEATS) {
    const el = document.getElementById(beat.sectionId);
    if (!el) continue;
    const top = el.getBoundingClientRect().top + window.scrollY;
    if (top <= probeY) {
      active = beat.id;
    }
  }
  return active;
}

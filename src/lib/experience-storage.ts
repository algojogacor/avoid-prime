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
  if (clean === '/' || clean === 'home' || clean === 'tunnel') return 'tunnel';
  if (clean.includes('divisions') || clean === 'squad' || clean === 'about') return 'squad';
  if (clean === 'achievements' || clean === 'honours') return 'honours';
  if (clean.includes('tournament') || clean === 'matches' || clean === 'archive') return 'archive';
  if (clean.includes('academy') || clean.includes('community')) return 'community';
  return 'tunnel';
}

export function routeToBeat(pathname: string): ExperienceBeatId {
  const clean = pathname.trim().toLowerCase();
  if (clean.startsWith('/divisions')) return 'squad';
  if (clean.startsWith('/tournament')) return 'archive';
  if (clean.startsWith('/academy') || clean.startsWith('/community')) return 'community';
  return 'tunnel';
}

export function beatToRouteHref(beatId: ExperienceBeatId): string {
  const match = EXPERIENCE_BEATS.find((beat) => beat.id === beatId);
  return match ? match.standardSectionHref : '/';
}

export function beatToSectionId(beatId: ExperienceBeatId): string {
  if (beatId === 'tunnel') return 'home';
  if (beatId === 'squad') return 'divisions';
  if (beatId === 'honours') return 'achievements';
  if (beatId === 'archive') return 'tournament';
  return 'community';
}

export function detectVisibleStandardSection(): ExperienceBeatId {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'tunnel';
  }
  const pathname = window.location.pathname;
  if (pathname && pathname !== '/') {
    return routeToBeat(pathname);
  }
  const hash = window.location.hash;
  if (hash) {
    return sectionIdToBeat(hash);
  }
  return 'tunnel';
}

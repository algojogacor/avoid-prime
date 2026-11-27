import { AUDIO_TRACKS, type AudioTrackSpec } from '@/data/experience';

/**
 * Strictly opt-in web audio controller for AVOID Prime Full Experience.
 * Never autoplays or fetches audio files until the visitor explicitly enables sound.
 */
export class ExperienceAudioController {
  private enabled = false;
  private volume = 0.45;
  private activeBgmId: 'lobby' | 'match' = 'lobby';
  private bgmElement: HTMLAudioElement | null = null;
  private stingerElement: HTMLAudioElement | null = null;
  private disposed = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getVolume(): number {
    return this.volume;
  }

  public getActiveTrack(): AudioTrackSpec {
    return AUDIO_TRACKS[this.activeBgmId];
  }

  public async setEnabled(next: boolean): Promise<boolean> {
    if (this.disposed) return false;
    this.enabled = next;

    if (!next) {
      this.stopAll();
      return false;
    }

    return this.playBgm(this.activeBgmId);
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.bgmElement) {
      this.bgmElement.volume = this.volume;
    }
    if (this.stingerElement) {
      this.stingerElement.volume = Math.min(1, this.volume * 0.9);
    }
  }

  public async switchTrack(trackId: 'lobby' | 'match'): Promise<boolean> {
    this.activeBgmId = trackId;
    if (!this.enabled || this.disposed) return false;
    return this.playBgm(trackId);
  }

  public async playGoalStinger(): Promise<void> {
    if (!this.enabled || this.disposed || typeof Audio === 'undefined') return;
    try {
      if (this.stingerElement) {
        this.stingerElement.pause();
        this.stingerElement.currentTime = 0;
      }
      const el = new Audio(AUDIO_TRACKS.stinger.src);
      el.volume = Math.min(1, this.volume * 0.85);
      el.preload = 'auto';
      this.stingerElement = el;
      await el.play();
    } catch {
      // Ignore user-gesture or network failures gracefully
    }
  }

  private async playBgm(trackId: 'lobby' | 'match'): Promise<boolean> {
    if (typeof Audio === 'undefined' || this.disposed) return false;
    const spec = AUDIO_TRACKS[trackId];

    try {
      if (this.bgmElement && this.bgmElement.dataset.trackId === trackId) {
        this.bgmElement.volume = this.volume;
        await this.bgmElement.play();
        return true;
      }

      this.stopBgm();
      const el = new Audio(spec.src);
      el.dataset.trackId = trackId;
      el.loop = spec.loop;
      el.volume = this.volume;
      el.preload = 'auto';
      this.bgmElement = el;
      await el.play();
      return true;
    } catch {
      this.enabled = false;
      return false;
    }
  }

  private stopBgm(): void {
    if (this.bgmElement) {
      this.bgmElement.pause();
      this.bgmElement.removeAttribute('src');
      this.bgmElement.load();
      this.bgmElement = null;
    }
  }

  public stopAll(): void {
    this.stopBgm();
    if (this.stingerElement) {
      this.stingerElement.pause();
      this.stingerElement.removeAttribute('src');
      this.stingerElement.load();
      this.stingerElement = null;
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.enabled = false;
    this.stopAll();
  }
}

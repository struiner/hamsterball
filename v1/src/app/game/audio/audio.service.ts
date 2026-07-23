import { Injectable } from '@angular/core';
import { AUDIO_CATALOG } from './audio-catalog';
import { AUDIO_ASSET_MANIFEST, AudioAssetVariant } from './audio-asset-manifest';
import { SoundId } from './audio.model';

@Injectable({providedIn: 'root'})
export class AudioService {
  private context: AudioContext | null = null;
  private master = .8;
  private sfx = 1;
  private muted = false;

  setMasterVolume(value: number): void { this.master = clamp(value); }
  setSfxVolume(value: number): void { this.sfx = clamp(value); }
  setMuted(value: boolean): void { this.muted = value; }

  play(id: SoundId): void {
    if (this.muted) return;

    const asset = AUDIO_ASSET_MANIFEST.sounds.find(candidate => candidate.id === id);
    const variant = pickVariant(asset?.variants);
    if (!variant) {
      this.fallback(id, asset?.fallback ?? 'oscillator');
      return;
    }

    try {
      const audio = new Audio(variant.url);
      audio.volume = clamp((variant.volume ?? 1) * this.master * this.sfx);
      let repeats = Math.max(0, Math.min(8, variant.loop ?? 0));
      if (repeats > 0) {
        audio.addEventListener('ended', () => {
          if (repeats-- > 0) {
            audio.currentTime = 0;
            void audio.play();
          }
        });
      }
      void audio.play().catch(() => this.fallback(id, asset?.fallback ?? 'oscillator'));
    } catch {
      this.fallback(id, asset?.fallback ?? 'oscillator');
    }
  }

  private fallback(id: SoundId, mode: 'oscillator' | 'silent'): void {
    if (mode === 'silent') return;
    try {
      this.context ??= new AudioContext();
      const definition = AUDIO_CATALOG[id];
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const now = this.context.currentTime;
      oscillator.type = definition.wave;
      oscillator.frequency.setValueAtTime(definition.frequency, now);
      gain.gain.setValueAtTime(definition.gain * this.master * this.sfx, now);
      gain.gain.exponentialRampToValueAtTime(.0001, now + definition.durationMs / 1000);
      oscillator.connect(gain).connect(this.context.destination);
      oscillator.start(now);
      oscillator.stop(now + definition.durationMs / 1000);
    } catch {
      // Audio is optional.
    }
  }
}

const clamp = (value: number): number =>
  Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

function pickVariant(variants: AudioAssetVariant[] | undefined): AudioAssetVariant | undefined {
  if (!variants?.length) return undefined;
  const eligible = variants.filter(variant => variant.chance === undefined || Math.random() < variant.chance);
  return eligible.length ? eligible[Math.floor(Math.random() * eligible.length)] : undefined;
}

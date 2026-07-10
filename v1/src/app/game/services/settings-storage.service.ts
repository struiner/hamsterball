import { Injectable } from '@angular/core';

export interface GameSettings {
  masterVolume: number;
  fullscreen: boolean;
  minimapScale: number;
}

const STORAGE_KEY = 'hamsterball.settings.v1';
const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  fullscreen: false,
  minimapScale: 1
};

@Injectable({ providedIn: 'root' })
export class SettingsStorageService {
  load(): GameSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_SETTINGS };
      }
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<GameSettings>) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  save(settings: GameSettings): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }
}

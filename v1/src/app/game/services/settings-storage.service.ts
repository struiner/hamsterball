import { Injectable } from '@angular/core';
import { DEFAULT_MAP_SETTINGS, MapGenerationSettings } from '../models/map-settings.model';

export interface GameSettings {
  masterVolume: number;
  fullscreen: boolean;
  minimapScale: number;
  map: MapGenerationSettings;
  sfxVolume:number;muted:boolean;accessibility:{reducedMotion:boolean;screenShake:boolean;highContrastUi:boolean};
}

const STORAGE_KEY = 'hamsterball.settings.v1';
const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  fullscreen: false,
  minimapScale: 1,
  map: { ...DEFAULT_MAP_SETTINGS },sfxVolume:1,muted:false,accessibility:{reducedMotion:false,screenShake:true,highContrastUi:false}
};

@Injectable({ providedIn: 'root' })
export class SettingsStorageService {
  load(): GameSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_SETTINGS };
      }
      const saved=JSON.parse(raw) as Partial<GameSettings>;
      return { ...DEFAULT_SETTINGS, ...saved, map:{...DEFAULT_MAP_SETTINGS,...saved.map},accessibility:{...DEFAULT_SETTINGS.accessibility,...saved.accessibility} };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  save(settings: GameSettings): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }
}

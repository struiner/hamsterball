import { GeneratedMap, BoosterPickupType, PickupKind } from './map.model';
import { PlayerId, PlayerState } from './player.model';
import { ProjectileState, SplatState, ImpactEffect } from './projectile.model';
import { WeaponId } from './weapon.model';
import { VisualEffectState } from './effect.model';

export interface PickupState {
  id: string;
  x: number;
  y: number;
  radius: number;
  weaponId: WeaponId;
  kind: PickupKind;
  boosterId?: BoosterPickupType;
  taken: boolean;
  respawnTimerMs: number;
  bobMs: number;
}

export interface GameState {
  tick: number;
  elapsedMs: number;
  map: GeneratedMap;
  players: Record<PlayerId, PlayerState>;
  pickups: PickupState[];
  projectiles: ProjectileState[];
  splats: SplatState[];
  impacts: ImpactEffect[];
  visualEffects:VisualEffectState[];
}

export interface SerializableGameState {
  tick: number;
  elapsedMs: number;
  players: Record<PlayerId, Pick<PlayerState, 'x' | 'y' | 'vx' | 'vy' | 'hp' | 'score' | 'weaponId' | 'hidden' | 'respawnTimerMs'>>;
  pickups: PickupState[];
  projectiles: ProjectileState[];
  splats: SplatState[];
}

import { GeneratedMap, BoosterPickupType, PickupKind } from './map.model';
import { PlayerId, PlayerState } from './player.model';
import { ProjectileState, SplatState, ImpactEffect } from './projectile.model';
import { WeaponId } from './weapon.model';
import { VisualEffectState } from './effect.model';
import { ElevatorVisualState } from './elevator-visual.model';
import { VerticalPlaytestStats } from './vertical-playtest-stats.model';
import { VerticalEffectsSettings } from './vertical-readability.model';

export interface PickupState {
  id: string;
  x: number;
  y: number;
  zLevel?: number;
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
  elevatorVisuals?:ElevatorVisualState[];
  verticalStats?:VerticalPlaytestStats;
  verticalEffects?:VerticalEffectsSettings;
}

export interface SerializableGameState {
  tick: number;
  elapsedMs: number;
  players: Record<PlayerId, Pick<PlayerState, 'x' | 'y' | 'zLevel' | 'zOffset' | 'vx' | 'vy' | 'hp' | 'score' | 'weaponId' | 'hidden' | 'respawnTimerMs'>>;
  pickups: PickupState[];
  projectiles: ProjectileState[];
  splats: SplatState[];
}

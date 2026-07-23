import { WeaponId } from './weapon.model';
import { PlayerId } from './player.model';

export interface ProjectileState {
  id: string;
  weaponId: WeaponId;
  ownerId: PlayerId;
  x: number;
  y: number;
  zLevel?: number;
  vx: number;
  vy: number;
  radius: number;
  lifeMs: number;
  damage: number;
  bouncesRemaining: number;
  armedAtMs: number;
  heightMismatchNotified?: boolean;
}

export interface SplatState {
  id: string;
  x: number;
  y: number;
  zLevel?: number;
  radius: number;
  expiresAtMs: number;
}

export interface ImpactEffect {
  id: string;
  x: number;
  y: number;
  color: string;
  ageMs: number;
  lifeMs: number;
}

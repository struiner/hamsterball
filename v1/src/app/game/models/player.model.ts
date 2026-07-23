export type PlayerId = 'p1' | 'p2';
export type PlayerColor = 'blue' | 'pink';

export interface PlayerInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  fire: boolean;
}

export interface PlayerAnimationState {
  wobble: number;
  hitFlashMs: number;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  color: PlayerColor;
  x: number;
  y: number;
  zLevel: number;
  zOffset: number;
  verticalVelocity: number;
  transitionCooldownMs: number;
  suppressedTransitionId?: string;
  lastTransitionId?: string;
  lastZChangeAt?: number;
  vx: number;
  vy: number;
  radius: number;
  aimX: number;
  aimY: number;
  hp: number;
  maxHp: number;
  score: number;
  weaponId: import('./weapon.model').WeaponId;
  hidden: boolean;
  respawnTimerMs: number;
  cooldownMs: number;
  slowTimerMs: number;
  invincibleTimerMs: number;
  speedBoostTimerMs: number;
  animation: PlayerAnimationState;
}

export type PlayerInputMap = Record<PlayerId, PlayerInput>;

export const EMPTY_INPUT: PlayerInput = {
  up: false,
  down: false,
  left: false,
  right: false,
  fire: false
};

export const PLAYER_IDS: PlayerId[] = ['p1', 'p2'];

export function otherPlayerId(id: PlayerId): PlayerId {
  return id === 'p1' ? 'p2' : 'p1';
}

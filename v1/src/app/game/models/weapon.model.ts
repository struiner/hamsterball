export type WeaponId = 'bubble' | 'jam' | 'crumb';

export interface WeaponConfig {
  id: WeaponId;
  name: string;
  iconSpriteId: string;
  cooldownMs: number;
  speed: number;
  projectileRadius: number;
  lifeMs: number;
  damage: number;
}

export const WEAPONS: Record<WeaponId, WeaponConfig> = {
  bubble: {
    id: 'bubble',
    name: 'Bubble Popper',
    iconSpriteId: 'weapon.bubble.pickup',
    cooldownMs: 220,
    speed: 540,
    projectileRadius: 7,
    lifeMs: 1800,
    damage: 1
  },
  jam: {
    id: 'jam',
    name: 'Jam Splat',
    iconSpriteId: 'weapon.jam.pickup',
    cooldownMs: 520,
    speed: 330,
    projectileRadius: 10,
    lifeMs: 2300,
    damage: 1
  },
  crumb: {
    id: 'crumb',
    name: 'Crumb Mine',
    iconSpriteId: 'weapon.crumb.pickup',
    cooldownMs: 780,
    speed: 0,
    projectileRadius: 13,
    lifeMs: 6500,
    damage: 2
  }
};

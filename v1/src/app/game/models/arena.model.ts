import { PlayerId } from './player.model';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ObstacleType =
  | 'wall'
  | 'sofa'
  | 'counter'
  | 'table'
  | 'books'
  | 'mug'
  | 'plant'
  | 'toy'
  | 'snack';

export interface ArenaObstacle extends Rect {
  id: string;
  type: ObstacleType;
}

export type HidingSpotType = 'rug' | 'plant_shadow' | 'cereal_box' | 'blanket';

export interface HidingSpot extends Rect {
  id: string;
  type: HidingSpotType;
}

export interface SpawnPoint {
  id: PlayerId;
  x: number;
  y: number;
}

export interface ArenaState {
  width: number;
  height: number;
  seed: number;
  obstacles: ArenaObstacle[];
  hidingSpots: HidingSpot[];
  spawns: Record<PlayerId, SpawnPoint>;
}

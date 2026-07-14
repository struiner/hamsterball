import { ArenaObstacle, ArenaState, Rect, SpawnPoint } from '../models/arena.model';
import { PickupState } from '../models/game-state.model';
import { PlayerId } from '../models/player.model';
import { WeaponId } from '../models/weapon.model';
import { circleRectOverlap } from './collision.system';
import { MapGenerationService } from '../services/map-generation.service';
import { MapGenerationSettings } from '../models/map-settings.model';
import { GeneratedMap } from '../models/map.model';

const WORLD_WIDTH = 2400;
const WORLD_HEIGHT = 1600;
const PLAYER_RADIUS = 24;
const GRID_SIZE = 80;

export interface ArenaValidationResult {
  valid: boolean;
  errors: string[];
}

export function mulberry32(seed: number): () => number {
  let current = seed;
  return () => {
    current += 0x6D2B79F5;
    let value = Math.imul(current ^ (current >>> 15), current | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateArena(input: number|MapGenerationSettings = 20260709): ArenaState {
  const map = new MapGenerationService().generateMap(typeof input==='number'?{ seed:input }:input);
  return generatedMapToArena(map);
}
export function generatedMapToArena(map:GeneratedMap):ArenaState {
  return {
    width: map.width, height: map.height, seed: map.seed,
    floorTiles: map.floorLayers.map(f => ({ id:f.id, spriteId:f.spriteId, spriteSheet:f.spriteSheet, x:f.x, y:f.y, w:f.w, h:f.h, zone:f.tags.includes('kitchen')?'kitchen':'living-room' })),
    obstacles: map.collisionRects.map(c => { const source=map.objectLayers.find(o=>o.id===c.sourceObjectId); return { id:c.id, x:c.x, y:c.y, w:c.w, h:c.h, type: assetToObstacle(source?.assetType), spriteId:source?.spriteId, spriteSheet:source?.spriteSheet, zIndex:source?.zIndex, visualX:source?.x, visualY:source?.y, visualW:source?.w, visualH:source?.h }; }),
    hidingSpots: map.hidingZones.map(h => ({ id:h.id,x:h.x,y:h.y,w:h.w,h:h.h,type:'plant_shadow',spriteId:map.objectLayers.find(o=>h.id.startsWith(o.id))?.spriteId })),
    spawns: { p1:{id:'p1',x:map.playerSpawns[0].x,y:map.playerSpawns[0].y}, p2:{id:'p2',x:map.playerSpawns[1].x,y:map.playerSpawns[1].y} }
  };
}

function assetToObstacle(type: string | undefined): ArenaObstacle['type'] { switch(type){case'sofa':return'sofa';case'table':return'table';case'cabinet':return'counter';case'plant':return'plant';case'toy':return'toy';case'snack':return'snack';default:return'books';} }

export function createInitialPickups(input: number|MapGenerationSettings = 20260709): PickupState[] {
  const generated = new MapGenerationService().generateMap(typeof input==='number'?{ seed:input }:input);
  return pickupsFromGeneratedMap(generated);
}
export function pickupsFromGeneratedMap(generated:GeneratedMap):PickupState[]{
  return generated.pickupSpawns.map((pickup, index) => ({
    id: pickup.id,
    x: pickup.x,
    y: pickup.y,
    zLevel: pickup.zLevel ?? 0,
    radius: pickup.radius,
    weaponId: pickup.weaponType ?? 'bubble',
    kind: pickup.kind,
    boosterId: pickup.boosterType,
    taken: false,
    respawnTimerMs: 0,
    bobMs: index * 130
  }));
}

export function validateArena(arena: ArenaState): ArenaValidationResult {
  const errors: string[] = [];

  for (const spawn of Object.values(arena.spawns)) {
    if (!isCircleClear(spawn.x, spawn.y, PLAYER_RADIUS, arena.obstacles)) {
      errors.push(`${spawn.id} spawn overlaps an obstacle`);
    }
  }

  if (!areSpawnsConnected(arena)) {
    errors.push('player spawns are not connected');
  }

  return { valid: errors.length === 0, errors };
}

export function isCircleClear(
  x: number,
  y: number,
  radius: number,
  obstacles: readonly ArenaObstacle[]
): boolean {
  return !obstacles.some((obstacle) => circleRectOverlap(x, y, radius, obstacle));
}

export function areSpawnsConnected(arena: ArenaState): boolean {
  const start = gridCellFor(arena.spawns.p1);
  const target = gridCellFor(arena.spawns.p2);
  const queue = [start];
  const visited = new Set<string>([cellKey(start)]);
  const maxX = Math.floor(arena.width / GRID_SIZE);
  const maxY = Math.floor(arena.height / GRID_SIZE);

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) {
      break;
    }

    if (current.x === target.x && current.y === target.y) {
      return true;
    }

    for (const next of [
      { x: current.x + 1, y: current.y },
      { x: current.x - 1, y: current.y },
      { x: current.x, y: current.y + 1 },
      { x: current.x, y: current.y - 1 }
    ]) {
      if (next.x < 0 || next.y < 0 || next.x > maxX || next.y > maxY) {
        continue;
      }

      const key = cellKey(next);
      if (visited.has(key)) {
        continue;
      }

      const worldX = next.x * GRID_SIZE + GRID_SIZE / 2;
      const worldY = next.y * GRID_SIZE + GRID_SIZE / 2;
      if (!isCircleClear(worldX, worldY, PLAYER_RADIUS, arena.obstacles)) {
        continue;
      }

      visited.add(key);
      queue.push(next);
    }
  }

  return false;
}

function buildArena(seed: number): ArenaState {
  const rng = mulberry32(seed);
  const spawns: Record<PlayerId, SpawnPoint> = {
    p1: { id: 'p1', x: 220, y: 250 },
    p2: { id: 'p2', x: WORLD_WIDTH - 230, y: WORLD_HEIGHT - 250 }
  };
  const obstacles: ArenaObstacle[] = [
    obstacle('wall-top', -40, -40, WORLD_WIDTH + 80, 40, 'wall'),
    obstacle('wall-bottom', -40, WORLD_HEIGHT, WORLD_WIDTH + 80, 40, 'wall'),
    obstacle('wall-left', -40, 0, 40, WORLD_HEIGHT, 'wall'),
    obstacle('wall-right', WORLD_WIDTH, 0, 40, WORLD_HEIGHT, 'wall'),
    obstacle('sofa-a', 360, 120, 390, 150, 'sofa'),
    obstacle('counter-a', 930, 120, 330, 150, 'counter'),
    obstacle('island-a', 1510, 130, 340, 190, 'counter'),
    obstacle('books-a', 170, 960, 340, 210, 'books'),
    obstacle('table-a', 780, 1030, 380, 210, 'table'),
    obstacle('fruit-a', 1500, 1020, 330, 220, 'snack'),
    obstacle('plant-a', 1080, 520, 130, 170, 'plant'),
    obstacle('toy-bin-a', 560, 560, 150, 120, 'toy')
  ];

  const obstacleTypes: ArenaObstacle['type'][] = ['mug', 'toy', 'snack', 'books', 'plant'];
  for (let index = 0; index < 26; index += 1) {
    const w = randomChoice([62, 74, 86, 104, 118], rng);
    const h = randomChoice([52, 64, 78, 92], rng);
    const x = 120 + rng() * (WORLD_WIDTH - w - 240);
    const y = 120 + rng() * (WORLD_HEIGHT - h - 240);
    const type = randomChoice(obstacleTypes, rng);
    const candidate = obstacle(`random-${index}`, x, y, w, h, type);

    if (spawnSafe(candidate, spawns) && !overlapsMany(candidate, obstacles)) {
      obstacles.push(candidate);
    }
  }

  return {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    seed,
    floorTiles: [],
    obstacles,
    spawns,
    hidingSpots: [
      { id: 'rug-blue', x: 760, y: 420, w: 320, h: 190, type: 'rug' },
      { id: 'rug-pink', x: 1280, y: 820, w: 360, h: 190, type: 'rug' },
      { id: 'blanket-a', x: 360, y: 1300, w: 260, h: 150, type: 'blanket' },
      { id: 'cereal-box-a', x: 1770, y: 470, w: 210, h: 170, type: 'cereal_box' }
    ]
  };
}

function obstacle(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  type: ArenaObstacle['type']
): ArenaObstacle {
  return { id, x, y, w, h, type };
}

function spawnSafe(rect: Rect, spawns: Record<PlayerId, SpawnPoint>): boolean {
  return Object.values(spawns).every((spawn) => {
    const padding = 230;
    return (
      rect.x + rect.w < spawn.x - padding ||
      rect.x > spawn.x + padding ||
      rect.y + rect.h < spawn.y - padding ||
      rect.y > spawn.y + padding
    );
  });
}

function overlapsMany(rect: Rect, obstacles: readonly ArenaObstacle[]): boolean {
  return obstacles.some((obstacle) => {
    const padding = 38;
    return !(
      rect.x + rect.w + padding < obstacle.x ||
      rect.x > obstacle.x + obstacle.w + padding ||
      rect.y + rect.h + padding < obstacle.y ||
      rect.y > obstacle.y + obstacle.h + padding
    );
  });
}

function randomChoice<T>(values: readonly T[], rng: () => number): T {
  return values[Math.floor(rng() * values.length)];
}

function gridCellFor(point: { x: number; y: number }): { x: number; y: number } {
  return {
    x: Math.floor(point.x / GRID_SIZE),
    y: Math.floor(point.y / GRID_SIZE)
  };
}

function cellKey(cell: { x: number; y: number }): string {
  return `${cell.x}:${cell.y}`;
}

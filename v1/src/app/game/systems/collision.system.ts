import { ArenaObstacle, Rect } from '../models/arena.model';
import { PlayerState } from '../models/player.model';

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function pointInRect(x: number, y: number, rect: Rect): boolean {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function circleRectOverlap(cx: number, cy: number, radius: number, rect: Rect): boolean {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < radius * radius;
}

export function circleAnyObstacleOverlap(
  x: number,
  y: number,
  radius: number,
  obstacles: readonly ArenaObstacle[]
): boolean {
  return obstacles.some((obstacle) => circleRectOverlap(x, y, radius, obstacle));
}

export function movePlayerWithCollision(
  player: PlayerState,
  dx: number,
  dy: number,
  worldWidth: number,
  worldHeight: number,
  obstacles: readonly ArenaObstacle[]
): void {
  const oldX = player.x;
  const oldY = player.y;

  player.x = clamp(player.x + dx, player.radius, worldWidth - player.radius);
  if (circleAnyObstacleOverlap(player.x, player.y, player.radius, obstacles)) {
    player.x = oldX;
  }

  player.y = clamp(player.y + dy, player.radius, worldHeight - player.radius);
  if (circleAnyObstacleOverlap(player.x, player.y, player.radius, obstacles)) {
    player.y = oldY;
  }
}

import { Rect } from '../models/arena.model';
import { GameState } from '../models/game-state.model';
import { PlayerState } from '../models/player.model';

export interface Camera {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function cameraForPlayer(player: PlayerState, viewportWidth: number, viewportHeight: number, state: GameState): Camera {
  return {
    x: clamp(player.x - viewportWidth / 2, 0, state.arena.width - viewportWidth),
    y: clamp(player.y - viewportHeight / 2, 0, state.arena.height - viewportHeight),
    w: viewportWidth,
    h: viewportHeight
  };
}

export function projectToMinimap(
  x: number,
  y: number,
  arenaWidth: number,
  arenaHeight: number,
  minimap: Rect
): { x: number; y: number } {
  return {
    x: minimap.x + (x / arenaWidth) * minimap.w,
    y: minimap.y + (y / arenaHeight) * minimap.h
  };
}

export function projectRectToMinimap(rect: Rect, arenaWidth: number, arenaHeight: number, minimap: Rect): Rect {
  const point = projectToMinimap(rect.x, rect.y, arenaWidth, arenaHeight, minimap);
  return {
    x: point.x,
    y: point.y,
    w: (rect.w / arenaWidth) * minimap.w,
    h: (rect.h / arenaHeight) * minimap.h
  };
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) {
    return min;
  }
  return Math.max(min, Math.min(max, value));
}

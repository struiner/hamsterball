import { GameState } from '../models/game-state.model';
import { PlayerId, PlayerInputMap, PLAYER_IDS } from '../models/player.model';
import { movePlayerWithCollision, pointInRect } from './collision.system';

const BASE_SPEED = 235;

export function updateMovement(state: GameState, inputs: PlayerInputMap, dtMs: number): void {
  const dt = dtMs / 1000;

  for (const playerId of PLAYER_IDS) {
    const player = state.players[playerId];
    const input = inputs[playerId];

    if (player.respawnTimerMs > 0) {
      player.respawnTimerMs = Math.max(0, player.respawnTimerMs - dtMs);
      player.vx = 0;
      player.vy = 0;
      player.animation.wobble += dtMs * 0.002;
      continue;
    }

    let ax = 0;
    let ay = 0;
    if (input.up) ay -= 1;
    if (input.down) ay += 1;
    if (input.left) ax -= 1;
    if (input.right) ax += 1;

    if (ax !== 0 || ay !== 0) {
      const length = Math.hypot(ax, ay);
      ax /= length;
      ay /= length;
      player.aimX = ax;
      player.aimY = ay;
    }

    const slowScale = player.slowTimerMs > 0 ? 0.56 : 1;
    player.vx = ax * BASE_SPEED * slowScale;
    player.vy = ay * BASE_SPEED * slowScale;
    player.slowTimerMs = Math.max(0, player.slowTimerMs - dtMs);
    player.animation.hitFlashMs = Math.max(0, player.animation.hitFlashMs - dtMs);
    player.animation.wobble += dtMs * (player.vx || player.vy ? 0.007 : 0.002);

    movePlayerWithCollision(
      player,
      player.vx * dt,
      player.vy * dt,
      state.arena.width,
      state.arena.height,
      state.arena.obstacles
    );

    player.hidden = isPlayerHidden(state, playerId);
  }
}

export function isPlayerHidden(state: GameState, playerId: PlayerId): boolean {
  const player = state.players[playerId];
  return state.arena.hidingSpots.some((spot) => pointInRect(player.x, player.y, spot));
}

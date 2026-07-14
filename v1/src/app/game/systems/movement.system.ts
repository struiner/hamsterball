import { GameState } from '../models/game-state.model';
import { PlayerId, PlayerInputMap, PLAYER_IDS } from '../models/player.model';
import { movePlayerWithCollision, pointInRect } from './collision.system';
import { GAME_BALANCE } from '../config/game-balance.config';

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

    const slowScale = player.slowTimerMs > 0 ? GAME_BALANCE.slowMultiplier : 1, boostScale=player.speedBoostTimerMs>0?1.3:1;
    player.vx = ax * GAME_BALANCE.playerSpeed * slowScale*boostScale;
    player.vy = ay * GAME_BALANCE.playerSpeed * slowScale*boostScale;
    player.slowTimerMs = Math.max(0, player.slowTimerMs - dtMs);
    player.animation.hitFlashMs = Math.max(0, player.animation.hitFlashMs - dtMs);
    player.animation.wobble += dtMs * (player.vx || player.vy ? 0.007 : 0.002);

    movePlayerWithCollision(
      player,
      player.vx * dt,
      player.vy * dt,
      state.map.width,
      state.map.height,
      state.map.collisionRects.filter((collision)=>(collision.zLevel ?? 0) === player.zLevel)
    );

    player.hidden = isPlayerHidden(state, playerId);
  }
}

export function isPlayerHidden(state: GameState, playerId: PlayerId): boolean {
  const player = state.players[playerId];
  return state.map.hidingZones.some((spot) => (spot.zLevel ?? 0) === player.zLevel && pointInRect(player.x, player.y, spot));
}

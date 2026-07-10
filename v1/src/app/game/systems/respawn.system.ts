import { GameState } from '../models/game-state.model';
import { PlayerId, PLAYER_IDS, otherPlayerId } from '../models/player.model';

const RESPAWN_MS = 1200;

export function resolveDefeats(state: GameState): void {
  for (const playerId of PLAYER_IDS) {
    const player = state.players[playerId];
    if (player.hp > 0) {
      continue;
    }

    const scorer = state.players[otherPlayerId(playerId)];
    scorer.score += 1;
    respawnPlayer(state, playerId);
  }
}

export function respawnPlayer(state: GameState, playerId: PlayerId): void {
  const player = state.players[playerId];
  const spawn = state.arena.spawns[playerId];
  player.x = spawn.x;
  player.y = spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.hp = player.maxHp;
  player.respawnTimerMs = RESPAWN_MS;
  player.cooldownMs = 0;
  player.slowTimerMs = 0;
  player.hidden = false;
  player.animation.hitFlashMs = 0;
}

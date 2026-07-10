import { GameState } from '../models/game-state.model';
import { PLAYER_IDS } from '../models/player.model';

const PICKUP_RESPAWN_MS = 9000;

export function updatePickups(state: GameState, dtMs: number): void {
  for (const pickup of state.pickups) {
    pickup.bobMs += dtMs;
    if (pickup.taken) {
      pickup.respawnTimerMs = Math.max(0, pickup.respawnTimerMs - dtMs);
      if (pickup.respawnTimerMs === 0) {
        pickup.taken = false;
      }
      continue;
    }

    for (const playerId of PLAYER_IDS) {
      const player = state.players[playerId];
      if (player.respawnTimerMs > 0) {
        continue;
      }

      const distance = Math.hypot(player.x - pickup.x, player.y - pickup.y);
      if (distance < player.radius + pickup.radius) {
        player.weaponId = pickup.weaponId;
        pickup.taken = true;
        pickup.respawnTimerMs = PICKUP_RESPAWN_MS;
        break;
      }
    }
  }
}

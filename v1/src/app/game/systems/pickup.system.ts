import { GameState } from '../models/game-state.model';
import { PLAYER_IDS } from '../models/player.model';
import { BOOSTERS } from '../models/booster.model';
import { addVisualEffect } from './effects.system';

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
      if (player.zLevel !== (pickup.zLevel??0)) continue;
      if (player.respawnTimerMs > 0) {
        continue;
      }

      const distance = Math.hypot(player.x - pickup.x, player.y - pickup.y);
      if (distance < player.radius + pickup.radius) {
        if (pickup.kind === 'booster'&&pickup.boosterId) {
          const booster=BOOSTERS[pickup.boosterId];
          if (booster.healAmount) player.hp=Math.min(player.maxHp,player.hp+booster.healAmount);
          if (pickup.boosterId==='shield')player.invincibleTimerMs=booster.durationMs??0;
          if (pickup.boosterId==='max-heart'){player.maxHp=Math.min(9,player.maxHp+(booster.maxHpIncrease??1));player.hp=player.maxHp;}
          if (pickup.boosterId==='speed')player.speedBoostTimerMs=booster.durationMs??0;
        } else {
          player.weaponId = pickup.weaponId;
        }
        pickup.taken = true;
        addVisualEffect(state.visualEffects,'pickup-sparkle',pickup.x,pickup.y,pickup.kind==='booster'?'#b8ff72':'#7ee7ff',480,1);
        pickup.respawnTimerMs = pickup.boosterId ? BOOSTERS[pickup.boosterId].respawnMs : PICKUP_RESPAWN_MS;
        break;
      }
    }
  }
}

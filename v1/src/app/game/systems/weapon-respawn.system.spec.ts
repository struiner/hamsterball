import { createInitialGameState } from '../services/game-state.service';
import { emptyInputMap } from './input.system';
import { resolveDefeats } from './respawn.system';
import { updateWeapons } from './weapon.system';

describe('weapon and respawn systems', () => {
  it('projectile hit reduces HP', () => {
    const state = createInitialGameState(1234);
    state.map.collisionRects = [];
    state.players.p1.x = 300;
    state.players.p1.y = 300;
    state.players.p1.aimX = 1;
    state.players.p1.aimY = 0;
    state.players.p1.weaponId = 'bubble';
    state.players.p2.x = 390;
    state.players.p2.y = 300;

    const input = emptyInputMap();
    input.p1.fire = true;
    updateWeapons(state, input, 16);
    input.p1.fire = false;

    for (let i = 0; i < 18; i += 1) {
      state.elapsedMs += 16;
      updateWeapons(state, input, 16);
    }

    expect(state.players.p2.hp).toBeLessThan(state.players.p2.maxHp);
  });

  it('zero HP increments opponent score and respawns the defeated player', () => {
    const state = createInitialGameState(1234);
    state.players.p2.hp = 0;

    resolveDefeats(state);

    expect(state.players.p1.score).toBe(1);
    expect(state.players.p2.hp).toBe(state.players.p2.maxHp);
    expect(state.players.p2.respawnTimerMs).toBeGreaterThan(0);
  });
});

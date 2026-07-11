import { createInitialGameState } from '../services/game-state.service';
import { updatePickups } from './pickup.system';

describe('pickup system', () => {
  it('changes the player weapon when collected', () => {
    const state = createInitialGameState(1234);
    const player = state.players.p1;
    state.pickups = [{
      id: 'test-pickup',
      kind: 'weapon',
      x: player.x,
      y: player.y,
      radius: 18,
      weaponId: 'crumb',
      taken: false,
      respawnTimerMs: 0,
      bobMs: 0
    }];

    updatePickups(state, 16);

    expect(player.weaponId).toBe('crumb');
    expect(state.pickups[0].taken).toBeTrue();
  });
});

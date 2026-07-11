import { createInitialGameState } from '../services/game-state.service';
import { movePlayerWithCollision } from './collision.system';

describe('collision system', () => {
  it('prevents a player from entering an obstacle', () => {
    const state = createInitialGameState(1234);
    const player = state.players.p1;
    player.x = 100;
    player.y = 100;
    state.map.collisionRects = [{ id: 'test', x: 126, y: 76, w: 100, h: 80, kind:'solid' }];

    movePlayerWithCollision(player, 34, 0, state.map.width, state.map.height, state.map.collisionRects);

    expect(player.x).toBe(100);
    expect(player.y).toBe(100);
  });
});

import { generateArena, isCircleClear, validateArena } from './arena-generation.system';

describe('arena generation', () => {
  it('does not place player spawns inside obstacles', () => {
    const arena = generateArena(1234);

    expect(isCircleClear(arena.spawns.p1.x, arena.spawns.p1.y, 24, arena.obstacles)).toBeTrue();
    expect(isCircleClear(arena.spawns.p2.x, arena.spawns.p2.y, 24, arena.obstacles)).toBeTrue();
  });

  it('keeps player spawns connected', () => {
    const arena = generateArena(1234);
    const result = validateArena(arena);

    expect(result.errors).toEqual([]);
    expect(result.valid).toBeTrue();
  });
});

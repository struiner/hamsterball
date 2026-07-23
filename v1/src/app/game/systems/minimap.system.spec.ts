import { projectToMinimap } from './minimap.system';

describe('minimap system', () => {
  it('maps world coordinates into minimap coordinates', () => {
    const point = projectToMinimap(1200, 800, 2400, 1600, { x: 10, y: 20, w: 240, h: 160 });

    expect(point.x).toBe(130);
    expect(point.y).toBe(100);
  });
});

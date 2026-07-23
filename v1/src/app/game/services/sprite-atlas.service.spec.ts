import { TestBed } from '@angular/core/testing';
import { SpriteAtlasService } from './sprite-atlas.service';

describe('SpriteAtlasService', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('handles atlas load failure without throwing', async () => {
    spyOn(window, 'fetch').and.returnValue(Promise.reject(new Error('missing asset')));
    const service = TestBed.inject(SpriteAtlasService);

    const loaded = await service.whenReady();

    expect(loaded).toBeFalse();
    expect(service.status).toBe('error');
    expect(service.lastError).toContain('missing asset');
  });
});

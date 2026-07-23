import { ASSET_MANIFEST } from '../config/asset-manifest.config';
import { DEFAULT_MAP_SETTINGS } from '../models/map-settings.model';
import { MapGenerationService } from '../services/map-generation.service';
import { heightBadgeAsset,transitionAsset,VERTICAL_ASSETS } from './vertical-assets.catalog';
describe('vertical asset integration',()=>{
 it('registers the verticality atlas and sprite sheet',()=>{expect(ASSET_MANIFEST.verticality.sheetId).toBe('verticality');expect(ASSET_MANIFEST.verticality.atlasUrl).toContain('verticality_atlas.json');expect(ASSET_MANIFEST.verticality.imageUrl).toContain('verticality_spritesheet.png');});
 it('keeps the catalog entirely sprite backed',()=>{expect(VERTICAL_ASSETS.length).toBeGreaterThan(10);expect(VERTICAL_ASSETS.every(a=>Boolean(a.spriteId))).toBeTrue();});
 it('maps transition kinds and directions deterministically',()=>{expect(transitionAsset({kind:'ramp',direction:'left'})?.spriteId).toBe('vertical.ramp.left');expect(transitionAsset({kind:'bounce',direction:'right'})?.spriteId).toBe('vertical.bounce.pad');expect(transitionAsset({kind:'tunnel'})?.spriteId).toBe('vertical.tunnel.entrance');});
 it('provides a height badge for every level',()=>{for(const level of [-1,0,1,2])expect(heightBadgeAsset(level)?.spriteId).toContain('vertical.badge.');});
 it('adds visual hints to deterministic procedural verticality',()=>{const service=new MapGenerationService(),a=service.generateMap({...DEFAULT_MAP_SETTINGS,seed:1234}),b=service.generateMap({...DEFAULT_MAP_SETTINGS,seed:1234});expect(a).toEqual(b);expect(a.heightRegions?.[0].edgeSpriteIds?.up).toContain('vertical.platform.');expect(a.verticalTransitions?.every(t=>Boolean(t.spriteId))).toBeTrue();});
 it('composes a secondary route on large mixed maps',()=>{const map=new MapGenerationService().generateMap({...DEFAULT_MAP_SETTINGS,seed:17,size:'large',theme:'mixed-home'});expect(map.heightRegions?.length).toBeGreaterThan(1);expect(map.verticalTransitions?.some(t=>t.id==='generated-secondary-tunnel-in')).toBeTrue();});
});

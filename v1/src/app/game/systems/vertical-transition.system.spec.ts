import { DEFAULT_MAP_SETTINGS } from '../models/map-settings.model';
import { MapGenerationService } from '../services/map-generation.service';
import { createStateForMap } from '../services/game-state.service';
import { updateVerticalTransitions } from './vertical-transition.system';

describe('vertical transitions',()=>{
  it('generates a reachable counter level with a dramatic return',()=>{const map=new MapGenerationService().generateMap({...DEFAULT_MAP_SETTINGS,seed:914});expect(map.heightRegions?.some(r=>r.zLevel===1)).toBeTrue();expect(map.verticalTransitions?.some(t=>t.fromLevel===0&&t.toLevel===1)).toBeTrue();expect(map.verticalTransitions?.some(t=>t.fromLevel===1&&t.toLevel===0)).toBeTrue();});
  it('changes level without adding a new control axis',()=>{const map=new MapGenerationService().generateMap({...DEFAULT_MAP_SETTINGS,seed:915});const state=createStateForMap(map),ramp=map.verticalTransitions![0],player=state.players.p1;player.x=ramp.x+ramp.w/2;player.y=ramp.y+ramp.h/2;player.vx=100;updateVerticalTransitions(state,16);expect(player.zLevel).toBe(1);expect(player.x).toBe(ramp.exitX);});
  it('keeps legacy flat maps compatible',()=>{const map=new MapGenerationService().generateMap({...DEFAULT_MAP_SETTINGS,seed:916,enableVerticality:false});const state=createStateForMap(map);updateVerticalTransitions(state,16);expect(state.players.p1.zLevel).toBe(0);expect(map.verticalTransitions).toBeUndefined();});
});

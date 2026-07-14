import { createStateForMap } from '../services/game-state.service';
import { validateMapSchema } from './map-schema.validator';

describe('custom map startup guards',()=>{
 const map:any={id:'custom-test',theme:'mixed-home',width:1000,height:800,tileSize:48,floorLayers:[],objectLayers:[],collisionRects:[],hidingZones:[],pickupSpawns:[],playerSpawns:[],verticalTransitions:[]};
 it('reports missing player spawns instead of dereferencing undefined',()=>{expect(validateMapSchema(map).errors).toContain('map must contain exactly one p1 spawn');expect(validateMapSchema(map).errors).toContain('map must contain exactly one p2 spawn');expect(()=>createStateForMap(map)).toThrowError(/Add both spawn points/);});
 it('rejects incomplete vertical transition geometry',()=>{const complete={...map,playerSpawns:[{id:'p1',x:100,y:100,radius:26},{id:'p2',x:900,y:700,radius:26}],verticalTransitions:[{id:'lift',kind:'elevator',fromLevel:0,toLevel:1,exitX:500,exitY:300}]};expect(validateMapSchema(complete).errors).toContain('invalid transition: lift');});
});

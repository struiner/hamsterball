import { MapGenerationService } from '../../game/services/map-generation.service';
import { createStateForMap } from '../../game/services/game-state.service';
import { DEFAULT_MAP_SETTINGS } from '../../game/models/map-settings.model';
import { AuthoritativeMatchSnapshot,DEFAULT_MULTIPLAYER_DEMO_CONFIG } from '../models/multiplayer-demo.model';
import { MockHostService } from './mock-host.service';
import { parseWebSocketServerMessage } from '../websocket/websocket-protocol.model';
import { allocateMultiplayerSpawns } from './multiplayer-spawn.system';
import { SnapshotInterpolationBuffer } from '../interpolation/snapshot-interpolation-buffer';
import { clampMultiplayerDemoConfig } from '../models/multiplayer-demo.model';

describe('mock authoritative multiplayer host',()=>{
  const selection={sourceType:'procedural' as const,procedural:{seed:44,settings:{...DEFAULT_MAP_SETTINGS,seed:44}}};
  it('accepts input and emits verticality-complete snapshots',()=>{
    const service=new MockHostService(),state=createStateForMap(new MapGenerationService().generateMap({...DEFAULT_MAP_SETTINGS,seed:44}));
    const snapshots:AuthoritativeMatchSnapshot[]=[];service.snapshots$.subscribe(x=>snapshots.push(x));
    const session=service.start(state,{...DEFAULT_MULTIPLAYER_DEMO_CONFIG,selection,artificialLatencyMs:0,jitterMs:0,snapshotRateHz:60});
    service.sendClientInput({sequence:1,input:{up:false,down:false,left:false,right:true,fire:false}});
    for(let i=0;i<4;i++)service.advance(17);
    const snapshot=snapshots.at(-1)!;
    expect(session.transportKind).toBe('in-memory-mock');expect(snapshot.sequence).toBeGreaterThan(0);expect(snapshot.mapHash).toBe(session.mapHash);
    expect(snapshot.players.length).toBeGreaterThan(1);expect(snapshot.players[0].zLevel).toBeDefined();expect(snapshot.players[0].airborne).toBeDefined();
    expect(snapshot.state.projectiles).toBeDefined();expect(snapshot.state.pickups).toBeDefined();
    service.disconnect();expect(service.connected).toBeFalse();
  });
  it('validates the future WebSocket snapshot envelope',()=>{
    const service=new MockHostService(),state=createStateForMap(new MapGenerationService().generateMap({...DEFAULT_MAP_SETTINGS,seed:46}));let snapshot:AuthoritativeMatchSnapshot|undefined;service.snapshots$.subscribe(x=>snapshot=x);service.start(state,{...DEFAULT_MULTIPLAYER_DEMO_CONFIG,selection,artificialLatencyMs:0,jitterMs:0,snapshotRateHz:60});service.advance(20);
    service.advance(20);expect(parseWebSocketServerMessage(JSON.stringify({type:'snapshot',snapshot}))?.type).toBe('snapshot');
    expect(parseWebSocketServerMessage('{"type":"snapshot","snapshot":{}}')).toBeNull();
    expect(parseWebSocketServerMessage('{"type":"joined","sessionId":"x","assignedPlayerId":"n","players":[{}]}')).toBeNull();
    expect(parseWebSocketServerMessage('{bad')).toBeNull();
  });
  it('spawns eight stable, safe multiplayer identities',()=>{const map=new MapGenerationService().generateMap({...DEFAULT_MAP_SETTINGS,seed:47}),ids=['nibbles','pickles','crumb','waffle','miso','button','sprout','pebble'],a=allocateMultiplayerSpawns(map,ids),b=allocateMultiplayerSpawns(map,ids);expect(a).toEqual(b);expect(new Set(a.map(x=>x.id)).size).toBe(8);for(const spawn of a)expect(map.collisionRects.some(r=>spawn.x>r.x&&spawn.x<r.x+r.w&&spawn.y>r.y&&spawn.y<r.y+r.h)).toBeFalse();});
  it('emits all configured remote players',()=>{const service=new MockHostService(),state=createStateForMap(new MapGenerationService().generateMap({...DEFAULT_MAP_SETTINGS,seed:48}));let snapshot:AuthoritativeMatchSnapshot|undefined;service.snapshots$.subscribe(x=>snapshot=x);service.start(state,{...DEFAULT_MULTIPLAYER_DEMO_CONFIG,selection,remotePlayerCount:7,artificialLatencyMs:0,jitterMs:0,snapshotRateHz:30});service.advance(40);expect(snapshot?.players.length).toBe(8);expect(new Set(snapshot?.players.map(p=>p.id)).size).toBe(8);});
  it('interpolates remote movement and rejects out-of-order snapshots',()=>{const service=new MockHostService(),state=createStateForMap(new MapGenerationService().generateMap({...DEFAULT_MAP_SETTINGS,seed:49})),shots:AuthoritativeMatchSnapshot[]=[];service.snapshots$.subscribe(x=>shots.push(x));service.start(state,{...DEFAULT_MULTIPLAYER_DEMO_CONFIG,selection,artificialLatencyMs:0,jitterMs:0,snapshotRateHz:30});service.advance(40);service.advance(40);const buffer=new SnapshotInterpolationBuffer();expect(buffer.push(shots[0])).toBeTrue();expect(buffer.push(shots[1])).toBeTrue();expect(buffer.push(shots[0])).toBeFalse();const sampled=buffer.sample((shots[0].serverTimeMs+shots[1].serverTimeMs)/2)!;expect(sampled.players.length).toBe(shots[1].players.length);expect(buffer.outOfOrder).toBe(1);});
  it('clamps hostile demo settings',()=>{const config=clampMultiplayerDemoConfig({...DEFAULT_MULTIPLAYER_DEMO_CONFIG,selection,remotePlayerCount:99,mockHostTickRateHz:41,snapshotRateHz:27,artificialLatencyMs:999,jitterMs:-2,packetLossPercent:80,interpolationDelayMs:500});expect(config.remotePlayerCount).toBe(7);expect(config.mockHostTickRateHz).toBe(60);expect(config.snapshotRateHz).toBe(30);expect(config.packetLossPercent).toBe(20);expect(config.interpolationDelayMs).toBe(200);});
});

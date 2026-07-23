import { parseWebSocketServerMessage } from './websocket-protocol.model';
describe('WebSocket gameplay protocol',()=>{
  it('accepts room responses and rejects malformed players',()=>{
    const player={id:'p3',displayName:'Nib',hamsterId:'nibbles',x:1,y:2,vx:0,vy:0,zLevel:1,airborne:false,zOffset:0,action:'idle',health:5,maxHealth:5,score:0,shieldActive:false,speedBoostActive:false};
    const snapshot={sequence:1,serverTimeMs:2,mapHash:'abc',matchPhase:'playing',players:[player],projectiles:[],pickups:[],effects:[],scores:{p3:0}};
    expect(parseWebSocketServerMessage(JSON.stringify({type:'room-created',requestId:'r',roomCode:'HBB-1234',assignedPlayerId:'p3',mapHash:'abc',snapshot}))?.type).toBe('room-created');
    expect(parseWebSocketServerMessage(JSON.stringify({type:'player-joined',player:{id:'bad'}}))).toBeNull();
  });
});

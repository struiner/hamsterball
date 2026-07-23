import { AuthoritativeMatchSnapshot,ClientInputEnvelope,DemoPlayerSnapshot } from '../models/multiplayer-demo.model';
export interface GameplayMapSelection{sourceType:'procedural'|'premade';seed?:number;mapId?:string}
export type WebSocketClientMessage=
 |{type:'create-room';requestId:string;displayName:string;hamsterId:string;mapSelection:GameplayMapSelection}
 |{type:'join-room';requestId:string;roomCode:string;displayName:string;hamsterId:string}
 |{type:'input';sequence:number;roomCode:string;playerId:string;input:ClientInputEnvelope}
 |{type:'action';sequence:number;roomCode:string;playerId:string;action:{kind:'fire';aimX:number;aimY:number}}
 |{type:'ping';clientTimeMs:number}
 |{type:'leave-room';roomCode:string;playerId:string};
export type WebSocketServerMessage=
 |{type:'room-created';requestId:string;roomCode:string;assignedPlayerId:string;mapHash:string;snapshot:AuthoritativeMatchSnapshot}
 |{type:'joined';requestId:string;roomCode:string;assignedPlayerId:string;players:DemoPlayerSnapshot[];mapHash:string;snapshot:AuthoritativeMatchSnapshot}
 |{type:'snapshot';snapshot:AuthoritativeMatchSnapshot}
 |{type:'player-joined';player:DemoPlayerSnapshot}
 |{type:'player-left';playerId:string;reason?:string}
 |{type:'pong';clientTimeMs:number;serverTimeMs:number}
 |{type:'error';code:string;message:string;requestId?:string};
export function parseWebSocketServerMessage(text:string):WebSocketServerMessage|null{try{const v=JSON.parse(text) as Record<string,unknown>;if(!record(v)||typeof v['type']!=='string')return null;if((v['type']==='room-created'||v['type']==='joined')&&typeof v['requestId']==='string'&&typeof v['roomCode']==='string'&&typeof v['assignedPlayerId']==='string'&&typeof v['mapHash']==='string'&&validSnapshot(v['snapshot'])&&(v['type']!=='joined'||validPlayers(v['players'])))return v as unknown as WebSocketServerMessage;if(v['type']==='snapshot'&&validSnapshot(v['snapshot']))return v as unknown as WebSocketServerMessage;if(v['type']==='player-joined'&&validPlayer(v['player']))return v as unknown as WebSocketServerMessage;if(v['type']==='player-left'&&typeof v['playerId']==='string')return v as unknown as WebSocketServerMessage;if(v['type']==='pong'&&Number.isFinite(v['clientTimeMs'])&&Number.isFinite(v['serverTimeMs']))return v as unknown as WebSocketServerMessage;if(v['type']==='error'&&typeof v['code']==='string'&&typeof v['message']==='string')return v as unknown as WebSocketServerMessage;return null;}catch{return null;}}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const validSnapshot=(v:unknown):v is AuthoritativeMatchSnapshot=>record(v)&&Number.isFinite(v['sequence'])&&Number.isFinite(v['serverTimeMs'])&&typeof v['mapHash']==='string'&&validPlayers(v['players']);
const validPlayers=(v:unknown):v is DemoPlayerSnapshot[]=>Array.isArray(v)&&v.length<=16&&v.every(validPlayer);
const validPlayer=(v:unknown):v is DemoPlayerSnapshot=>record(v)&&typeof v['id']==='string'&&typeof v['displayName']==='string'&&typeof v['hamsterId']==='string'&&['x','y','vx','vy','zLevel','zOffset','health','maxHealth','score'].every(k=>Number.isFinite(v[k]))&&typeof v['airborne']==='boolean'&&typeof v['shieldActive']==='boolean'&&typeof v['speedBoostActive']==='boolean'&&typeof v['action']==='string';

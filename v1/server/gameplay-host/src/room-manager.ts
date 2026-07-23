import { createHash,randomInt } from 'node:crypto';
import { WebSocket } from 'ws';
import { GameplayRoom } from './gameplay-room.js';
import { GameplayMapSelection } from './websocket-protocol.js';
export interface GameplayRoomSummary{roomCode:string;mapHash:string;playerCount:number;maxPlayers:number;createdAt:number;lastActivityAt:number}
export interface RoomManagerOptions{maxRooms:number;maxPlayersPerRoom:number;roomIdleTimeoutMs:number;hostTickRateHz:number;snapshotRateHz:number}
export class RoomManager{
 readonly rooms=new Map<string,GameplayRoom>();private nextPlayer=1;
 constructor(private readonly options:RoomManagerOptions){}
 create(socket:WebSocket,displayName:string,hamsterId:string,selection:GameplayMapSelection){if(this.rooms.size>=this.options.maxRooms)throw new Error('server-full');const code=this.uniqueCode(),mapHash=createHash('sha256').update(JSON.stringify(selection)).digest('hex').slice(0,8),room=new GameplayRoom(code,mapHash,this.options.maxPlayersPerRoom,this.options.hostTickRateHz,this.options.snapshotRateHz);this.rooms.set(code,room);const playerId=`p${this.nextPlayer++}`,player=room.add(socket,playerId,displayName,hamsterId);return{room,playerId,player};}
 join(socket:WebSocket,code:string,displayName:string,hamsterId:string){const room=this.rooms.get(code);if(!room)throw new Error('room-not-found');const playerId=`p${this.nextPlayer++}`,player=room.add(socket,playerId,displayName,hamsterId);return{room,playerId,player};}
 leave(socket:WebSocket,reason?:string){for(const room of this.rooms.values())if(room.players.has(socket)){room.remove(socket,reason);break;}}
 cleanup(now=Date.now()){for(const [code,room] of this.rooms)if(room.players.size===0&&now-room.lastActivityAt>=this.options.roomIdleTimeoutMs){room.close();this.rooms.delete(code);}}
 summaries():GameplayRoomSummary[]{return[...this.rooms.values()].map(r=>({roomCode:r.roomCode,mapHash:r.mapHash,playerCount:r.players.size,maxPlayers:r.maxPlayers,createdAt:r.createdAt,lastActivityAt:r.lastActivityAt}));}
 close(){for(const room of this.rooms.values())room.close();this.rooms.clear();}
 private uniqueCode(){for(let i=0;i<100;i++){const code=`HBB-${randomInt(0,36**4).toString(36).toUpperCase().padStart(4,'0')}`;if(!this.rooms.has(code))return code;}throw new Error('room-code-exhausted');}
}

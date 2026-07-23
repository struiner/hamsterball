import { WebSocket } from 'ws';
import { GameplaySimulation } from './gameplay-simulation.js';
import { allocateSpawn } from './spawn-allocator.js';
import { GameplayServerMessage } from './websocket-protocol.js';
export interface RoomPlayer{playerId:string;socket:WebSocket}
export class GameplayRoom{
 readonly simulation:GameplaySimulation;readonly players=new Map<WebSocket,RoomPlayer>();readonly createdAt:number;lastActivityAt:number;private timer?:NodeJS.Timeout;private snapshotAccumulator=0;
 constructor(readonly roomCode:string,readonly mapHash:string,readonly maxPlayers:number,private readonly tickRate:number,private readonly snapshotRate:number,now=Date.now()){this.createdAt=this.lastActivityAt=now;this.simulation=new GameplaySimulation(mapHash);}
 get full(){return this.players.size>=this.maxPlayers;}
 add(socket:WebSocket,playerId:string,displayName:string,hamsterId:string){if(this.full)throw new Error('room-full');const player=this.simulation.addPlayer(playerId,displayName,hamsterId,allocateSpawn(this.players.size));this.players.set(socket,{socket,playerId});this.touch();if(!this.timer)this.start();return player;}
 remove(socket:WebSocket,reason='disconnected'){const member=this.players.get(socket);if(!member)return;this.players.delete(socket);this.simulation.removePlayer(member.playerId);this.broadcast({type:'player-left',playerId:member.playerId,reason});this.touch();}
 accepts(socket:WebSocket,playerId:string){return this.players.get(socket)?.playerId===playerId;}
 broadcast(message:GameplayServerMessage,except?:WebSocket){const encoded=JSON.stringify(message);for(const socket of this.players.keys())if(socket!==except&&socket.readyState===WebSocket.OPEN)socket.send(encoded);}
 touch(now=Date.now()){this.lastActivityAt=now;}
 close(){if(this.timer)clearInterval(this.timer);this.timer=undefined;for(const socket of this.players.keys())socket.close(1001,'Room closed');this.players.clear();}
 private start(){const dt=1000/this.tickRate;this.timer=setInterval(()=>{this.simulation.step(dt);this.snapshotAccumulator+=dt;if(this.snapshotAccumulator>=1000/this.snapshotRate){this.snapshotAccumulator%=1000/this.snapshotRate;this.broadcast({type:'snapshot',snapshot:this.simulation.snapshot()});}},dt);this.timer.unref();}
}

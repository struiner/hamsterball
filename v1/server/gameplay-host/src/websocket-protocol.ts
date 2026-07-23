export interface GameplayMapSelection { sourceType:'procedural'|'premade'; seed?:number; mapId?:string }
export interface InputFlags { up:boolean;down:boolean;left:boolean;right:boolean;fire:boolean }
export interface ClientInputEnvelope { sequence:number;input:InputFlags }
export interface ClientActionEnvelope { kind:'fire';aimX:number;aimY:number }
export interface NetworkPlayerSnapshot { id:string;displayName:string;hamsterId:string;x:number;y:number;vx:number;vy:number;zLevel:number;airborne:boolean;zOffset:number;action:'idle'|'moving'|'firing'|'hit'|'pickup'|'ko'|'transitioning';health:number;maxHealth:number;score:number;shieldActive:boolean;speedBoostActive:boolean }
export interface ProjectileSnapshot { id:string;ownerId:string;x:number;y:number;vx:number;vy:number;zLevel:number;ttlMs:number }
export interface AuthoritativeMatchSnapshot { sequence:number;serverTimeMs:number;mapHash:string;matchPhase:'playing';players:NetworkPlayerSnapshot[];projectiles:ProjectileSnapshot[];pickups:unknown[];effects:unknown[];scores:Record<string,number> }
export type GameplayClientMessage =
 | {type:'create-room';requestId:string;displayName:string;hamsterId:string;mapSelection:GameplayMapSelection}
 | {type:'join-room';requestId:string;roomCode:string;displayName:string;hamsterId:string}
 | {type:'input';sequence:number;roomCode:string;playerId:string;input:ClientInputEnvelope}
 | {type:'action';sequence:number;roomCode:string;playerId:string;action:ClientActionEnvelope}
 | {type:'ping';clientTimeMs:number}
 | {type:'leave-room';roomCode:string;playerId:string};
export type GameplayServerMessage =
 | {type:'room-created';requestId:string;roomCode:string;assignedPlayerId:string;mapHash:string;snapshot:AuthoritativeMatchSnapshot}
 | {type:'joined';requestId:string;roomCode:string;assignedPlayerId:string;players:NetworkPlayerSnapshot[];mapHash:string;snapshot:AuthoritativeMatchSnapshot}
 | {type:'player-joined';player:NetworkPlayerSnapshot}
 | {type:'player-left';playerId:string;reason?:string}
 | {type:'snapshot';snapshot:AuthoritativeMatchSnapshot}
 | {type:'pong';clientTimeMs:number;serverTimeMs:number}
 | {type:'error';code:string;message:string;requestId?:string};

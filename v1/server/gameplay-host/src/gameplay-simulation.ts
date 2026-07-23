import { AuthoritativeMatchSnapshot,ClientActionEnvelope,ClientInputEnvelope,NetworkPlayerSnapshot,ProjectileSnapshot } from './websocket-protocol.js';
import { Spawn } from './spawn-allocator.js';
interface Player extends NetworkPlayerSnapshot{input:ClientInputEnvelope;lastInputSequence:number;fireCooldownMs:number}
const EMPTY={sequence:0,input:{up:false,down:false,left:false,right:false,fire:false}};
const WALLS=[{x:520,y:350,w:120,h:500},{x:960,y:350,w:120,h:500}];
export class GameplaySimulation{
 readonly players=new Map<string,Player>();readonly projectiles:ProjectileSnapshot[]=[];private sequence=0;private elapsed=0;private projectileId=0;
 constructor(readonly mapHash:string){}
 addPlayer(id:string,displayName:string,hamsterId:string,spawn:Spawn){const player:Player={id,displayName,hamsterId,...spawn,vx:0,vy:0,airborne:false,zOffset:0,action:'idle',health:5,maxHealth:5,score:0,shieldActive:false,speedBoostActive:false,input:structuredClone(EMPTY),lastInputSequence:-1,fireCooldownMs:0};this.players.set(id,player);return this.publicPlayer(player);}
 removePlayer(id:string){this.players.delete(id);}
 setInput(id:string,envelope:ClientInputEnvelope){const p=this.players.get(id);if(p&&envelope.sequence>p.lastInputSequence){p.input=envelope;p.lastInputSequence=envelope.sequence;}}
 action(id:string,action:ClientActionEnvelope){if(action.kind==='fire')this.fire(this.players.get(id),action.aimX,action.aimY);}
 step(dtMs:number){this.elapsed+=dtMs;for(const p of this.players.values()){const i=p.input.input,x=(i.right?1:0)-(i.left?1:0),y=(i.down?1:0)-(i.up?1:0),length=Math.hypot(x,y)||1,speed=220;p.vx=x/length*speed;p.vy=y/length*speed;const nx=Math.max(28,Math.min(1572,p.x+p.vx*dtMs/1000)),ny=Math.max(28,Math.min(1172,p.y+p.vy*dtMs/1000));if(!this.blocked(nx,p.y))p.x=nx;if(!this.blocked(p.x,ny))p.y=ny;p.zLevel=p.x>680&&p.x<920&&p.y>430&&p.y<770?1:0;p.action=x||y?'moving':'idle';p.fireCooldownMs=Math.max(0,p.fireCooldownMs-dtMs);if(i.fire&&p.fireCooldownMs===0)this.fire(p,p.vx||1,p.vy);p.airborne=false;p.zOffset=0;}for(let n=this.projectiles.length-1;n>=0;n--){const p=this.projectiles[n]!;p.x+=p.vx*dtMs/1000;p.y+=p.vy*dtMs/1000;p.ttlMs-=dtMs;if(p.ttlMs<=0||p.x<0||p.y<0||p.x>1600||p.y>1200)this.projectiles.splice(n,1);}}
 snapshot(now=Date.now()):AuthoritativeMatchSnapshot{return{sequence:++this.sequence,serverTimeMs:now,mapHash:this.mapHash,matchPhase:'playing',players:[...this.players.values()].map(p=>this.publicPlayer(p)),projectiles:this.projectiles.map(p=>({...p})),pickups:[],effects:[],scores:Object.fromEntries([...this.players].map(([id,p])=>[id,p.score]))};}
 private blocked(x:number,y:number){return WALLS.some(w=>x+24>w.x&&x-24<w.x+w.w&&y+24>w.y&&y-24<w.y+w.h);}
 private fire(p:Player|undefined,aimX:number,aimY:number){if(!p||p.fireCooldownMs>0)return;const l=Math.hypot(aimX,aimY)||1;p.fireCooldownMs=350;p.action='firing';this.projectiles.push({id:`b${++this.projectileId}`,ownerId:p.id,x:p.x,y:p.y,vx:aimX/l*520,vy:aimY/l*520,zLevel:p.zLevel,ttlMs:1800});}
 private publicPlayer({input,lastInputSequence,fireCooldownMs,...player}:Player):NetworkPlayerSnapshot{void input;void lastInputSequence;void fireCooldownMs;return{...player};}
}

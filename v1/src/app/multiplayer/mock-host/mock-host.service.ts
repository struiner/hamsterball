import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { GameState } from '../../game/models/game-state.model';
import { EMPTY_INPUT,PlayerInput } from '../../game/models/player.model';
import { updateMovement } from '../../game/systems/movement.system';
import { updateVerticalTransitions } from '../../game/systems/vertical-transition.system';
import { updatePickups } from '../../game/systems/pickup.system';
import { updateWeapons } from '../../game/systems/weapon.system';
import { resolveDefeats } from '../../game/systems/respawn.system';
import { updateVisualEffects } from '../../game/systems/effects.system';
import { toSnapshot } from '../../game/network/network-match.service';
import { hashGeneratedMap } from '../../game/network/map-hash';
import { AuthoritativeMatchSnapshot,clampMultiplayerDemoConfig,ClientInputEnvelope,MultiplayerConnectionEvent,MultiplayerDemoConfig,MultiplayerSessionDescriptor } from '../models/multiplayer-demo.model';
import { MultiplayerClientTransport } from '../transport/multiplayer-client-transport';
import { mockRemoteInput } from './mock-host-ai.system';
import { HostPlayerState,MOCK_REMOTE_HAMSTERS } from './mock-host.models';
import { allocateMultiplayerSpawns } from './multiplayer-spawn.system';

@Injectable({providedIn:'root'})
export class MockHostService implements MultiplayerClientTransport {
  readonly kind='in-memory-mock' as const;
  readonly snapshots$=new Subject<AuthoritativeMatchSnapshot>();
  readonly events$=new Subject<MultiplayerConnectionEvent>();
  connected=false;
  private hostState?:GameState;private players:HostPlayerState[]=[];private config?:MultiplayerDemoConfig;private session?:MultiplayerSessionDescriptor;
  private input:PlayerInput={...EMPTY_INPUT};private sequence=0;private inputSequence=-1;private snapshotAccumulator=0;private hostAccumulator=0;
  private queued:Array<{at:number;snapshot:AuthoritativeMatchSnapshot}>=[];private clock=0;private randomState=1;

  start(state:GameState,config:MultiplayerDemoConfig):MultiplayerSessionDescriptor {
    this.hostState=structuredClone(state);this.config=clampMultiplayerDemoConfig(config);this.sequence=0;this.inputSequence=-1;this.input={...EMPTY_INPUT};this.snapshotAccumulator=0;this.hostAccumulator=0;this.clock=0;this.queued=[];
    this.randomState=(state.map.seed>>>0)||1;
    const identities=[{id:'nibbles',displayName:'Nibbles',hamsterId:'nibbles'},...MOCK_REMOTE_HAMSTERS.slice(0,this.config.remotePlayerCount)],spawns=allocateMultiplayerSpawns(state.map,identities.map(x=>x.id));
    this.players=identities.map((identity,index)=>{const spawn=spawns[index];return{id:identity.id,displayName:identity.displayName,hamsterId:identity.hamsterId,x:spawn.x,y:spawn.y,vx:0,vy:0,zLevel:spawn.zLevel,airborne:false,zOffset:0,facing:index%2?'west':'east',action:'idle',health:5,maxHealth:5,score:0,shieldActive:false,speedBoostActive:false,isLocalClientControlled:index===0,aiState:index?'wander':undefined,aimX:index%2?-1:1,aimY:0};});
    this.syncBridgeToCore();
    const session={sessionId:`mock-${state.map.seed}`,mode:'mock-host-demo' as const,mapId:state.map.id,mapHash:hashGeneratedMap(state.map),localPlayerId:'nibbles',maxPlayers:this.players.length,transportKind:this.kind};
    this.connect(session);return session;
  }
  connect(session:MultiplayerSessionDescriptor):void{this.session=session;this.connected=true;this.events$.next({type:'connected',session});}
  disconnect():void{if(!this.connected)return;this.connected=false;this.queued=[];this.events$.next({type:'disconnected'});}
  sendClientInput(envelope:ClientInputEnvelope):void{if(envelope.sequence<=this.inputSequence)return;this.inputSequence=envelope.sequence;this.input={...envelope.input};}
  advance(dtMs:number):void {
    if(!this.connected||!this.hostState||!this.config||!this.session)return;
    this.clock+=dtMs;this.hostAccumulator+=dtMs;const tickMs=1000/this.config.mockHostTickRateHz;while(this.hostAccumulator>=tickMs){this.hostAccumulator-=tickMs;this.simulateTick(tickMs);}
    while(this.queued.length&&this.queued[0].at<=this.clock)this.snapshots$.next(this.queued.shift()!.snapshot);
  }
  get diagnostics(){return{transport:this.kind,hostTickHz:this.config?.mockHostTickRateHz??0,snapshotRateHz:this.config?.snapshotRateHz??0,latencyMs:this.config?.artificialLatencyMs??0,jitterMs:this.config?.jitterMs??0,packetLossPercent:this.config?.packetLossPercent??0,interpolationEnabled:this.config?.interpolationEnabled??false,interpolationDelayMs:this.config?.interpolationDelayMs??0,sequence:this.sequence,mapHash:this.session?.mapHash??'—',players:this.players.length};}
  private createSnapshot():AuthoritativeMatchSnapshot{const state=this.hostState!;return{sequence:++this.sequence,serverTimeMs:this.clock,mapHash:this.session!.mapHash,matchPhase:'playing',state:toSnapshot(state),players:this.players.map(p=>({id:p.id,displayName:p.displayName,hamsterId:p.hamsterId,x:p.x,y:p.y,vx:p.vx,vy:p.vy,zLevel:p.zLevel,airborne:p.airborne,zOffset:p.zOffset,action:p.action,activeTransitionId:p.activeTransitionId,lastTransitionId:p.lastTransitionId,health:p.health,maxHealth:p.maxHealth,score:p.score,shieldActive:p.shieldActive,speedBoostActive:p.speedBoostActive}))};}
  private simulateTick(dtMs:number){const state=this.hostState!,config=this.config!;for(const player of Object.values(state.players)){player.invincibleTimerMs=Math.max(0,player.invincibleTimerMs-dtMs);player.speedBoostTimerMs=Math.max(0,player.speedBoostTimerMs-dtMs);}this.syncBridgeToCore();const botInput=mockRemoteInput(state);updateMovement(state,{p1:this.input,p2:botInput},dtMs);updateVerticalTransitions(state,dtMs);updatePickups(state,dtMs);updateWeapons(state,{p1:this.input,p2:botInput},dtMs);resolveDefeats(state);updateVisualEffects(state.visualEffects,dtMs);state.elapsedMs+=dtMs;state.tick++;this.syncCoreToBridge();for(let i=2;i<this.players.length;i++)this.updateAdditionalRemote(this.players[i],dtMs);this.snapshotAccumulator+=dtMs;const interval=1000/config.snapshotRateHz;if(this.snapshotAccumulator>=interval){this.snapshotAccumulator%=interval;if(this.nextRandom()*100>=config.packetLossPercent){const snapshot=this.createSnapshot(),delay=Math.max(0,config.artificialLatencyMs+(this.nextRandom()*2-1)*config.jitterMs);this.queued.push({at:this.clock+delay,snapshot});}}}
  private syncBridgeToCore(){if(!this.hostState||this.players.length<2)return;for(const [index,id] of [0,1].entries()){const source=this.players[index],target=this.hostState.players[id===0?'p1':'p2'];target.x=source.x;target.y=source.y;target.vx=source.vx;target.vy=source.vy;target.zLevel=source.zLevel;target.zOffset=source.zOffset;target.hp=source.health;target.maxHp=source.maxHealth;target.score=source.score;target.aimX=source.aimX;target.aimY=source.aimY;}}
  private syncCoreToBridge(){if(!this.hostState)return;for(const [index,id] of [0,1].entries()){const source=this.hostState.players[id===0?'p1':'p2'],target=this.players[index];target.x=source.x;target.y=source.y;target.vx=source.vx;target.vy=source.vy;target.zLevel=source.zLevel;target.zOffset=source.zOffset;target.airborne=source.zOffset>0;target.health=source.hp;target.maxHealth=source.maxHp;target.score=source.score;target.shieldActive=source.invincibleTimerMs>0;target.speedBoostActive=source.speedBoostTimerMs>0;target.lastTransitionId=source.lastTransitionId;target.activeTransitionId=source.suppressedTransitionId;target.action=source.respawnTimerMs>0?'ko':source.transitionCooldownMs>0?'transitioning':Math.hypot(source.vx,source.vy)>1?'moving':'idle';}}
  private updateAdditionalRemote(player:HostPlayerState,dtMs:number){const map=this.hostState!.map,target=this.players[0],dx=target.x-player.x,dy=target.y-player.y,d=Math.hypot(dx,dy)||1,phase=(this.hostState!.tick+this.players.indexOf(player)*97)%480;const pursue=phase<300;let ax=pursue?dx/d:Math.cos(phase*.025),ay=pursue?dy/d:Math.sin(phase*.025);if(d<130){ax=-dx/d;ay=-dy/d;player.aiState='evade';}else player.aiState=pursue?'pursue':'wander';const speed=180;player.vx=ax*speed;player.vy=ay*speed;const nx=player.x+player.vx*dtMs/1000,ny=player.y+player.vy*dtMs/1000;if(!map.collisionRects.some(r=>nx+24>r.x&&nx-24<r.x+r.w&&player.y+24>r.y&&player.y-24<r.y+r.h))player.x=Math.max(24,Math.min(map.width-24,nx));if(!map.collisionRects.some(r=>player.x+24>r.x&&player.x-24<r.x+r.w&&ny+24>r.y&&ny-24<r.y+r.h))player.y=Math.max(24,Math.min(map.height-24,ny));const region=map.heightRegions?.find(r=>player.x>=r.x&&player.x<=r.x+r.w&&player.y>=r.y&&player.y<=r.y+r.h);player.zLevel=region?.zLevel??0;player.aimX=ax;player.aimY=ay;player.facing=Math.abs(ax)>Math.abs(ay)?ax>=0?'east':'west':ay>=0?'south':'north';player.action=d<520&&player.zLevel===target.zLevel&&phase%90<8?'firing':'moving';}
  private nextRandom(){this.randomState=(Math.imul(this.randomState,1664525)+1013904223)>>>0;return this.randomState/4294967296;}
}

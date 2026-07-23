import { Injectable } from '@angular/core';
import { GameState, SerializableGameState } from '../models/game-state.model';
import { PlayerState } from '../models/player.model';
import { PlayerInputMap } from '../models/player.model';
import { WeaponId } from '../models/weapon.model';
import { pickupsFromGeneratedMap } from '../systems/arena-generation.system';
import { MapGenerationService } from './map-generation.service';
import { GeneratedMap } from '../models/map.model';
import { updateMovement } from '../systems/movement.system';
import { updatePickups } from '../systems/pickup.system';
import { resolveDefeats } from '../systems/respawn.system';
import { updateWeapons } from '../systems/weapon.system';
import { SettingsStorageService } from './settings-storage.service';
import { MapGenerationSettings } from '../models/map-settings.model';
import { GAME_BALANCE } from '../config/game-balance.config';
import { updateVisualEffects } from '../systems/effects.system';import { AudioService } from '../audio/audio.service';
import { updateVerticalTransitions } from '../systems/vertical-transition.system';

@Injectable({ providedIn: 'root' })
export class GameStateService {
  private currentState = createInitialGameState();
  constructor(private readonly settingsStorage: SettingsStorageService,private readonly audio:AudioService) {this.applyLocalSettings();}

  get state(): GameState {
    return this.currentState;
  }

  reset(seed?: number): GameState {
    const settings=this.settingsStorage.load().map;
    this.currentState = createInitialGameState(seed===undefined?settings:{...settings,seed});
    this.applyLocalSettings();
    return this.currentState;
  }
  startGeneratedMap(map:GeneratedMap):GameState { this.currentState=createStateForMap(map);this.applyLocalSettings();return this.currentState; }
  startState(state:GameState):GameState{this.currentState=state;return state;}

  step(inputs: PlayerInputMap, dtMs: number): GameState {
    const projectileCount=this.currentState.projectiles.length,hp1=this.currentState.players.p1.hp,hp2=this.currentState.players.p2.hp,score1=this.currentState.players.p1.score,score2=this.currentState.players.p2.score,respawn1=this.currentState.players.p1.respawnTimerMs,respawn2=this.currentState.players.p2.respawnTimerMs,taken=new Set(this.currentState.pickups.filter(p=>p.taken).map(p=>p.id));
    this.currentState.elapsedMs += dtMs;
    for (const player of Object.values(this.currentState.players)) {player.invincibleTimerMs=Math.max(0,player.invincibleTimerMs-dtMs);player.speedBoostTimerMs=Math.max(0,player.speedBoostTimerMs-dtMs);}
    updateMovement(this.currentState, inputs, dtMs);
    updateVerticalTransitions(this.currentState,dtMs);
    updatePickups(this.currentState, dtMs);
    updateWeapons(this.currentState, inputs, dtMs);
    resolveDefeats(this.currentState);
    updateVisualEffects(this.currentState.visualEffects,dtMs);
    if(this.currentState.projectiles.length>projectileCount){const w=this.currentState.projectiles.at(-1)?.weaponId;if(w)this.audio.play(w==='bubble'?'weapon.bubble.fire':w==='jam'?'weapon.jam.fire':'weapon.crumb.place');}
    if(this.currentState.players.p1.hp<hp1||this.currentState.players.p2.hp<hp2)this.audio.play('weapon.hit');
    if((respawn1===0&&this.currentState.players.p1.respawnTimerMs>0)||(respawn2===0&&this.currentState.players.p2.respawnTimerMs>0))this.audio.play('player.down');
    if(this.currentState.players.p1.score>score1||this.currentState.players.p2.score>score2)this.audio.play('player.score');
    if((respawn1>0&&this.currentState.players.p1.respawnTimerMs===0)||(respawn2>0&&this.currentState.players.p2.respawnTimerMs===0))this.audio.play('player.respawn');
    for(const p of this.currentState.pickups)if(p.taken&&!taken.has(p.id)){if(p.kind==='weapon')this.audio.play(p.weaponId==='bubble'?'pickup.weapon.bubble':p.weaponId==='jam'?'pickup.weapon.jam':'pickup.weapon.crumb');else this.audio.play(p.boosterId==='shield'?'pickup.booster.shield':p.boosterId==='speed'?'pickup.booster.turbo':'pickup.booster');}
    this.currentState.tick += 1;
    return this.currentState;
  }

  serializableSnapshot(): SerializableGameState {
    const players = {
      p1: pickSerializablePlayer(this.currentState.players.p1),
      p2: pickSerializablePlayer(this.currentState.players.p2)
    };

    return {
      tick: this.currentState.tick,
      elapsedMs: this.currentState.elapsedMs,
      players,
      pickups: this.currentState.pickups,
      projectiles: this.currentState.projectiles,
      splats: this.currentState.splats
    };
  }
  private applyLocalSettings(){this.currentState.verticalEffects={...this.settingsStorage.load().verticalEffects};}
}

export function createStateForMap(map:GeneratedMap):GameState{const p1=map.playerSpawns.find(s=>s.id==='p1'),p2=map.playerSpawns.find(s=>s.id==='p2');if(!p1||!p2)throw new Error('Map requires exactly one Player 1 spawn and one Player 2 spawn. Add both spawn points in the map editor.');const state={tick:0,elapsedMs:0,map,players:{p1:createPlayer('p1','Nibbles','blue',p1.x,p1.y,'bubble',1),p2:createPlayer('p2','Pickles','pink',p2.x,p2.y,'jam',-1)},pickups:pickupsFromGeneratedMap(map),projectiles:[],splats:[],impacts:[],visualEffects:[]};state.players.p1.zLevel=p1.zLevel??0;state.players.p2.zLevel=p2.zLevel??0;return state;}

export function createInitialGameState(input: number|MapGenerationSettings = 20260709): GameState {
  const map=new MapGenerationService().generateMap(typeof input==='number'?{seed:input}:input);return createStateForMap(map);
}

function createPlayer(
  id: PlayerState['id'],
  name: string,
  color: PlayerState['color'],
  x: number,
  y: number,
  weaponId: WeaponId,
  aimX: number
): PlayerState {
  return {
    id,
    name,
    color,
    x,
    y,
    zLevel: 0,
    zOffset: 0,
    verticalVelocity: 0,
    transitionCooldownMs: 0,
    vx: 0,
    vy: 0,
    radius: 24,
    aimX,
    aimY: 0,
    hp: GAME_BALANCE.defaultPlayerHp,
    maxHp: GAME_BALANCE.defaultPlayerHp,
    score: 0,
    weaponId,
    hidden: false,
    respawnTimerMs: 0,
    cooldownMs: 0,
    slowTimerMs: 0,
    invincibleTimerMs: 0,
    speedBoostTimerMs: 0,
    animation: {
      wobble: 0,
      hitFlashMs: 0
    }
  };
}

function pickSerializablePlayer(player: PlayerState): SerializableGameState['players']['p1'] {
  return {
    x: player.x,
    y: player.y,
    zLevel: player.zLevel,
    zOffset: player.zOffset,
    vx: player.vx,
    vy: player.vy,
    hp: player.hp,
    score: player.score,
    weaponId: player.weaponId,
    hidden: player.hidden,
    respawnTimerMs: player.respawnTimerMs
  };
}

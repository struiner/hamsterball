import { GameState } from '../models/game-state.model';
import { HeightLevel,HeightRegion,VerticalTransition } from '../models/map.model';
import { PlayerState,PLAYER_IDS } from '../models/player.model';
import { circleRectOverlap,pointInRect } from './collision.system';
import { addVisualEffect } from './effects.system';
import { createVerticalPlaytestStats } from '../models/vertical-playtest-stats.model';

export interface LedgeDropCandidate{fromRegionId:string;fromLevel:number;toLevel:number;exitX:number;exitY:number;landingX:number;landingY:number;exitDirection:'up'|'down'|'left'|'right';safe:boolean;}

/** Applies authored height changes and ordinary exposed-edge falls in 2.5D. */
export function updateVerticalTransitions(state:GameState,dtMs:number):void{
 state.verticalStats??=createVerticalPlaytestStats();for(const player of Object.values(state.players))state.verticalStats.timeSpentByLevelMs[player.zLevel]=(state.verticalStats.timeSpentByLevelMs[player.zLevel]??0)+dtMs;
 for(const visual of state.elevatorVisuals??[]){visual.progress=Math.max(0,visual.progress-dtMs/700);visual.active=visual.progress>0;}
 for(const id of PLAYER_IDS){const player=state.players[id],previousX=player.x-player.vx*dtMs/1000,previousY=player.y-player.vy*dtMs/1000;
  player.transitionCooldownMs=Math.max(0,player.transitionCooldownMs-dtMs);updateArc(player,dtMs);
  if(player.suppressedTransitionId){const suppressed=state.map.verticalTransitions?.find(t=>t.id===player.suppressedTransitionId);if(!suppressed||!pointInRect(player.x,player.y,suppressed))player.suppressedTransitionId=undefined;}
  const transition=player.transitionCooldownMs<=0?state.map.verticalTransitions?.find(t=>t.fromLevel===player.zLevel&&pointInRect(player.x,player.y,t)&&t.id!==player.suppressedTransitionId&&isValidRampApproach(t,player,previousX,previousY)):undefined;
  if(transition&&(transition.minSpeed??0)>Math.hypot(player.vx,player.vy)){state.verticalStats.failedSpeedGateAttempts++;continue;}if(transition){state.verticalStats.transitionUsesByKind[transition.kind]++;if(transition.kind==='bounce')state.verticalStats.bounceUses++;if(transition.kind==='elevator')state.verticalStats.elevatorUses++;if(transition.kind==='tunnel')state.verticalStats.tunnelUses++;activateTransition(state,player,transition);continue;}
  const previousRegion=state.map.heightRegions?.find(r=>r.zLevel===player.zLevel&&pointInRect(previousX,previousY,r)),currentRegion=state.map.heightRegions?.find(r=>r.zLevel===player.zLevel&&pointInRect(player.x,player.y,r));
  if(player.zLevel>0&&previousRegion&&!currentRegion){const drop=findNaturalLedgeDrop(player,previousRegion,state);if(drop.safe){player.zLevel=drop.toLevel;player.zOffset=42;player.verticalVelocity=-35;player.transitionCooldownMs=420;player.lastZChangeAt=state.elapsedMs;player.lastTransitionId=`ledge:${drop.fromRegionId}`;addVisualEffect(state.visualEffects,'pickup-sparkle',drop.landingX,drop.landingY,'#e8d7b0',420,1);addVisualEffect(state.visualEffects,'screen-shake',drop.landingX,drop.landingY,'#fff0c0',140,.45);}else clampToRegion(player,previousRegion);}
 }
}

export function isValidRampApproach(t:VerticalTransition,player:PlayerState,previousX:number,previousY:number):boolean{if(t.kind!=='ramp')return true;const side=t.entrySide??'both';if(side==='upper')return false;if(side==='lower'&&player.zLevel!==t.fromLevel)return false;const direction=t.direction??'any';if(direction==='any')return true;const dx=player.x-previousX,dy=player.y-previousY;return direction==='right'?dx>0:direction==='left'?dx<0:direction==='down'?dy>0:dy<0;}

export function findNaturalLedgeDrop(player:PlayerState,region:HeightRegion,state:GameState):LedgeDropCandidate{const distances={left:Math.abs(player.x-region.x),right:Math.abs(player.x-(region.x+region.w)),up:Math.abs(player.y-region.y),down:Math.abs(player.y-(region.y+region.h))},exitDirection=Object.entries(distances).sort((a,b)=>a[1]-b[1])[0][0] as LedgeDropCandidate['exitDirection'],landingX=player.x,landingY=player.y,safe=!state.map.collisionRects.some(c=>(c.zLevel??0)===0&&circleRectOverlap(landingX,landingY,player.radius,c));if(safe&&state.verticalStats)state.verticalStats.naturalFalls++;return{fromRegionId:region.id,fromLevel:player.zLevel,toLevel:0,exitX:player.x,exitY:player.y,landingX,landingY,exitDirection,safe};}

function activateTransition(state:GameState,player:PlayerState,t:VerticalTransition){player.zLevel=t.toLevel as HeightLevel;player.x=t.exitX;player.y=t.exitY;player.transitionCooldownMs=t.cooldownMs??500;player.suppressedTransitionId=t.id;player.lastTransitionId=t.id;player.lastZChangeAt=state.elapsedMs;if(t.preservesMomentum===false){player.vx=0;player.vy=0;}if(t.kind==='bounce'||t.kind==='drop'){player.zOffset=t.launchHeight??48;player.verticalVelocity=t.launchVelocity??(t.kind==='bounce'?360:-40);addVisualEffect(state.visualEffects,'screen-shake',player.x,player.y,'#fff0a8',180,t.kind==='bounce'?.8:.4);}addVisualEffect(state.visualEffects,'pickup-sparkle',player.x,player.y,'#fff0a8',420,1);if(t.kind==='elevator'){state.elevatorVisuals??=[];let visual=state.elevatorVisuals.find(v=>v.transitionId===t.id);if(!visual){visual={transitionId:t.id,active:true,progress:1,lastActivatedAt:state.elapsedMs};state.elevatorVisuals.push(visual);}else{visual.active=true;visual.progress=1;visual.lastActivatedAt=state.elapsedMs;}}}
function updateArc(player:PlayerState,dtMs:number){if(player.zOffset===0&&player.verticalVelocity===0)return;player.zOffset+=player.verticalVelocity*dtMs/1000;player.verticalVelocity-=900*dtMs/1000;if(player.zOffset<=0){player.zOffset=0;player.verticalVelocity=0;}}
function clampToRegion(player:PlayerState,r:HeightRegion){player.x=Math.max(r.x+player.radius,Math.min(player.x,r.x+r.w-player.radius));player.y=Math.max(r.y+player.radius,Math.min(player.y,r.y+r.h-player.radius));player.vx=0;player.vy=0;}

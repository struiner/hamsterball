import { GeneratedMap, VerticalTransition } from './map.model';
import { PlayerState } from './player.model';
import { HeightBadgeSettings, VerticalEffectLevel } from './vertical-readability.model';
import { VerticalPlaytestStats } from './vertical-playtest-stats.model';

export type TransitionHintState='ready'|'speed'|'cooldown'|'wrong-side';
export function heightBadgeOpacity(player:PlayerState,elapsedMs:number,settings:HeightBadgeSettings):number{if(settings.mode==='off'||player.zLevel===0)return 0;if(settings.mode==='always'||player.zOffset>0)return 1;const age=player.lastZChangeAt===undefined?0:elapsedMs-player.lastZChangeAt;return age<=settings.fadeDelayMs?Math.max(0,1-age/settings.fadeDelayMs):0;}
export function transitionHintState(t:VerticalTransition,p:PlayerState):TransitionHintState{if(p.transitionCooldownMs>0)return'cooldown';if((t.minSpeed??0)>Math.hypot(p.vx,p.vy))return'speed';if(t.kind==='ramp'&&t.entrySide==='upper')return'wrong-side';return'ready';}
export function effectScale(level:VerticalEffectLevel):number{return level==='normal'?1:level==='reduced'?.45:0;}
export function mapHasVerticality(map:GeneratedMap):boolean{return !!map.heightRegions?.some(r=>r.zLevel!==0)||!!map.verticalTransitions?.length;}
export interface VerticalStatsSummary{naturalFalls:number;bounceUses:number;elevatorUses:number;tunnelUses:number;heightMismatchNearMisses:number;levelPercentages:Array<{level:number;percent:number}>}
export function summarizeVerticalStats(stats:VerticalPlaytestStats):VerticalStatsSummary{const entries=Object.entries(stats.timeSpentByLevelMs).map(([level,time])=>({level:Number(level),time})),total=entries.reduce((n,x)=>n+x.time,0);return{naturalFalls:stats.naturalFalls,bounceUses:stats.bounceUses,elevatorUses:stats.elevatorUses,tunnelUses:stats.tunnelUses,heightMismatchNearMisses:stats.heightMismatchNearMisses,levelPercentages:entries.map(x=>({level:x.level,percent:total?Math.round(x.time*100/total):0})).sort((a,b)=>a.level-b.level)};}

import { createVerticalPlaytestStats } from './vertical-playtest-stats.model';
import { effectScale,heightBadgeOpacity,mapHasVerticality,summarizeVerticalStats,transitionHintState } from './vertical-readability.helpers';

describe('vertical readability helpers',()=>{
  const player:any={zLevel:1,zOffset:0,lastZChangeAt:100,vx:0,vy:0,transitionCooldownMs:0};
  it('fades on-change height badges and honors off',()=>{expect(heightBadgeOpacity(player,100,{mode:'on-change',fadeDelayMs:1800,pulseOnChange:true})).toBe(1);expect(heightBadgeOpacity(player,2000,{mode:'on-change',fadeDelayMs:1800,pulseOnChange:true})).toBe(0);expect(heightBadgeOpacity(player,100,{mode:'off',fadeDelayMs:1800,pulseOnChange:true})).toBe(0);});
  it('reports transition blockers',()=>{const transition:any={kind:'bounce',minSpeed:200};expect(transitionHintState(transition,player)).toBe('speed');player.transitionCooldownMs=20;expect(transitionHintState(transition,player)).toBe('cooldown');});
  it('scales low effects deterministically',()=>{expect(effectScale('normal')).toBe(1);expect(effectScale('reduced')).toBe(.45);expect(effectScale('off')).toBe(0);});
  it('detects vertical maps and summarizes local stats',()=>{expect(mapHasVerticality({heightRegions:[{zLevel:1}]} as any)).toBeTrue();const stats=createVerticalPlaytestStats();stats.timeSpentByLevelMs={0:750,1:250};stats.bounceUses=2;expect(summarizeVerticalStats(stats).levelPercentages).toEqual([{level:0,percent:75},{level:1,percent:25}]);expect(summarizeVerticalStats(stats).bounceUses).toBe(2);});
});

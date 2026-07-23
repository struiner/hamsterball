export type MockHamsterAiState='wander'|'seek-pickup'|'pursue'|'evade'|'use-transition'|'recover';
export interface HostPlayerState {
  id:string;displayName:string;hamsterId:string;x:number;y:number;vx:number;vy:number;zLevel:number;airborne:boolean;zOffset:number;
  facing:'north'|'south'|'east'|'west';action:'idle'|'moving'|'firing'|'hit'|'pickup'|'ko'|'transitioning';
  health:number;maxHealth:number;score:number;shieldActive:boolean;speedBoostActive:boolean;activeTransitionId?:string;lastTransitionId?:string;
  isLocalClientControlled:boolean;aiState?:MockHamsterAiState;aimX:number;aimY:number;
}
export const MOCK_REMOTE_HAMSTERS=[
  {id:'pickles',displayName:'Pickles',hamsterId:'pickles'},{id:'crumb',displayName:'Crumb',hamsterId:'nibbles_alt'},
  {id:'waffle',displayName:'Waffle',hamsterId:'pickles_alt'},{id:'miso',displayName:'Miso',hamsterId:'nibbles_alt'},
  {id:'button',displayName:'Button',hamsterId:'pickles_alt'},{id:'sprout',displayName:'Sprout',hamsterId:'nibbles_alt'},
  {id:'pebble',displayName:'Pebble',hamsterId:'pickles_alt'}] as const;

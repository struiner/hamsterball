export type EditorTool='select'|'pan'|'paint-floor'|'place-object'|'place-pickup'|'place-spawn'|'place-hiding-zone'|'paint-height-region'|'place-ramp'|'place-tunnel'|'place-elevator'|'place-drop'|'place-bounce'|'edit-collision'|'delete'|'validate';
export type EditorLayer='floor'|'objects'|'collision'|'hiding'|'pickups'|'spawns'|'height-regions'|'transitions';
export type HeightLevelId='underground'|'main'|'counter'|'upper';
export type HeightVisibilityMode='current-only'|'current-with-ghosts'|'all';
export const EDITOR_HEIGHT_LEVELS=[{id:'underground',zLevel:-1,label:'Underground / Crawlspace',badge:'U'},{id:'main',zLevel:0,label:'Main Floor',badge:'0'},{id:'counter',zLevel:1,label:'Counters & Tables',badge:'+1'},{id:'upper',zLevel:2,label:'Upper Level',badge:'+2'}] as const;

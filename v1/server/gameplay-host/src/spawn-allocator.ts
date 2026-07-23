export interface Spawn {x:number;y:number;zLevel:number}
const SPAWNS:Spawn[]=[{x:180,y:180,zLevel:0},{x:1420,y:1020,zLevel:0},{x:1420,y:180,zLevel:0},{x:180,y:1020,zLevel:0},{x:800,y:180,zLevel:0},{x:800,y:1020,zLevel:0},{x:180,y:600,zLevel:0},{x:1420,y:600,zLevel:0}];
export const allocateSpawn=(used:number):Spawn=>({...SPAWNS[used%SPAWNS.length]!});

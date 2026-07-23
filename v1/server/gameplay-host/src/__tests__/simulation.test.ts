import { describe,expect,it } from 'vitest';
import { GameplaySimulation } from '../gameplay-simulation.js';
const input=(right=false)=>({sequence:1,input:{up:false,down:false,left:false,right,fire:false}});
describe('gameplay simulation',()=>{
 it('moves authoritatively and increments snapshots',()=>{const s=new GameplaySimulation('abc');s.addPlayer('p1','Nibbles','nibbles',{x:100,y:100,zLevel:0});s.setInput('p1',input(true));s.step(100);expect(s.snapshot(1).players[0]!.x).toBeGreaterThan(100);expect(s.snapshot(2).sequence).toBe(2);});
 it('blocks walls and includes zLevel',()=>{const s=new GameplaySimulation('abc');s.addPlayer('p1','Nibbles','nibbles',{x:490,y:500,zLevel:0});s.setInput('p1',input(true));s.step(100);expect(s.snapshot().players[0]!.x).toBe(490);expect(s.snapshot().players[0]!.zLevel).toBe(0);});
 it('updates ramp level and projectiles',()=>{const s=new GameplaySimulation('abc');s.addPlayer('p1','Nibbles','nibbles',{x:700,y:500,zLevel:0});s.step(16);s.action('p1',{kind:'fire',aimX:1,aimY:0});const snap=s.snapshot();expect(snap.players[0]!.zLevel).toBe(1);expect(snap.projectiles).toHaveLength(1);});
});

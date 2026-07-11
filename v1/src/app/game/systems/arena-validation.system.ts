import { GeneratedMap } from '../models/map.model';
import { circleRectOverlap } from './collision.system';
export interface MapValidationResult { valid: boolean; errors: string[]; warnings: string[]; }
export function validateGeneratedMap(map: GeneratedMap): MapValidationResult {
  const errors: string[] = [], warnings: string[] = [];
  const clear = (x:number,y:number,r:number) => !map.collisionRects.some(c => c.kind !== 'boundary' && circleRectOverlap(x,y,r,c));
  for (const s of map.playerSpawns) {
    if (s.x < s.radius || s.y < s.radius || s.x > map.width-s.radius || s.y > map.height-s.radius) errors.push(`${s.id} is outside map bounds`);
    if (!clear(s.x,s.y,s.radius+24)) errors.push(`${s.id} spawn overlaps collision`);
  }
  for (const p of map.pickupSpawns) if (!clear(p.x,p.y,18)) errors.push(`${p.id} overlaps collision`);
  if (map.pickupSpawns.length < 3) errors.push('fewer than three pickups');
  if (map.objectLayers.some(o => !o.spriteId)) errors.push('object has missing sprite id');
  if (map.collisionRects.some(c => c.w <= 0 || c.h <= 0)) errors.push('collision has invalid dimensions');
  if (map.playerSpawns.length === 2 && !hasPathBetween(map, map.playerSpawns[0], map.playerSpawns[1])) errors.push('player spawns are not connected');
  if (map.objectLayers.length < 8) warnings.push('map has little furniture');
  return { valid: errors.length === 0, errors, warnings };
}
function hasPathBetween(map: GeneratedMap, from:{x:number;y:number}, to:{x:number;y:number}): boolean {
  const cell=64, cols=Math.ceil(map.width/cell), rows=Math.ceil(map.height/cell);
  const at=(p:{x:number;y:number})=>({x:Math.floor(p.x/cell),y:Math.floor(p.y/cell)}), start=at(from), goal=at(to), q=[start], seen=new Set([`${start.x}:${start.y}`]);
  while(q.length){ const p=q.shift()!; if(p.x===goal.x&&p.y===goal.y)return true; for(const n of [{x:p.x+1,y:p.y},{x:p.x-1,y:p.y},{x:p.x,y:p.y+1},{x:p.x,y:p.y-1}]){ const k=`${n.x}:${n.y}`; if(n.x<0||n.y<0||n.x>=cols||n.y>=rows||seen.has(k))continue; const x=n.x*cell+cell/2,y=n.y*cell+cell/2; if(map.collisionRects.some(r=>r.kind!=='boundary'&&circleRectOverlap(x,y,28,r)))continue; seen.add(k);q.push(n); }} return false;
}

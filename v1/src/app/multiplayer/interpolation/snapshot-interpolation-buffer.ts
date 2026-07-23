import { AuthoritativeMatchSnapshot,DemoPlayerSnapshot } from '../models/multiplayer-demo.model';
export class SnapshotInterpolationBuffer {
  private snapshots:AuthoritativeMatchSnapshot[]=[];dropped=0;outOfOrder=0;averageIntervalMs=0;
  constructor(private readonly teleportThreshold=260){}
  push(snapshot:AuthoritativeMatchSnapshot):boolean{const last=this.snapshots.at(-1);if(last&&snapshot.sequence<=last.sequence){this.outOfOrder++;return false;}if(last){const interval=snapshot.serverTimeMs-last.serverTimeMs;this.averageIntervalMs=this.averageIntervalMs?this.averageIntervalMs*.8+interval*.2:interval;if(snapshot.sequence>last.sequence+1)this.dropped+=snapshot.sequence-last.sequence-1;}this.snapshots.push(snapshot);if(this.snapshots.length>32)this.snapshots.shift();return true;}
  sample(renderTimeMs:number):AuthoritativeMatchSnapshot|null{if(!this.snapshots.length)return null;const newer=this.snapshots.find(s=>s.serverTimeMs>=renderTimeMs);if(!newer)return this.snapshots.at(-1)!;const index=this.snapshots.indexOf(newer),older=this.snapshots[Math.max(0,index-1)];if(older===newer)return newer;const span=Math.max(1,newer.serverTimeMs-older.serverTimeMs),t=Math.max(0,Math.min(1,(renderTimeMs-older.serverTimeMs)/span));const oldById=new Map(older.players.map(p=>[p.id,p]));return{...newer,players:newer.players.map(p=>interpolate(oldById.get(p.id),p,t,this.teleportThreshold))};}
  clear(){this.snapshots=[];this.dropped=0;this.outOfOrder=0;this.averageIntervalMs=0;}
  get size(){return this.snapshots.length;}
  get latestServerTime(){return this.snapshots.at(-1)?.serverTimeMs??0;}
}
function interpolate(a:DemoPlayerSnapshot|undefined,b:DemoPlayerSnapshot,t:number,threshold:number):DemoPlayerSnapshot{if(!a||Math.hypot(b.x-a.x,b.y-a.y)>threshold)return b;const lerp=(x:number,y:number)=>x+(y-x)*t;return{...b,x:lerp(a.x,b.x),y:lerp(a.y,b.y),vx:lerp(a.vx,b.vx),vy:lerp(a.vy,b.vy),zOffset:lerp(a.zOffset,b.zOffset)};}

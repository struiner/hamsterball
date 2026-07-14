import { SpriteAtlasService } from '../../game/services/sprite-atlas.service';
import { EditableMapDocument } from '../models/editable-map-document.model';
import { EditorSelection } from '../models/editor-selection.model';
import { EditorTool } from '../models/editor-tool.model';
import { WorldAssetDefinition } from '../../game/models/world-asset.model';
import { drawEditorGrid } from './editor-grid-renderer';import { drawEditorSelection } from './editor-selection-renderer';
import { PlacementCheck } from '../systems/editor-placement-validation.system';
import { transitionAsset } from '../../game/catalogs/vertical-assets.catalog';
export interface EditorPreview{tool:EditorTool;asset?:WorldAssetDefinition;check:PlacementCheck;}

export class EditorCanvasRenderer{
 constructor(private atlas:SpriteAtlasService){}
 draw(c:CanvasRenderingContext2D,d:EditableMapDocument,s:EditorSelection|null,w:number,h:number,preview?:EditorPreview){
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.fillStyle='#101820';c.fillRect(0,0,w,h);c.save();c.translate(-d.editorMetadata.cameraX*d.editorMetadata.zoom,-d.editorMetadata.cameraY*d.editorMetadata.zoom);c.scale(d.editorMetadata.zoom,d.editorMetadata.zoom);c.fillStyle='#263541';c.fillRect(0,0,d.width,d.height);
  const current=d.editorMetadata.selectedZLevel??0,mode=d.editorMetadata.heightVisibility??'current-with-ghosts',levels=mode==='current-only'?[current]:mode==='current-with-ghosts'?[-1,0,1,2].filter(z=>z!==current).concat(current):[-1,0,1,2];
  for(const z of levels){const active=z===current,alpha=mode==='current-with-ghosts'&&!active?.18:1;c.save();c.globalAlpha=alpha;this.tint(c,d,z);
   for(const f of d.floorLayers.filter(x=>(x.zLevel??0)===z))this.atlas.draw(c,f.spriteId,f.x,f.y,{width:f.w,height:f.h});
   for(const r of (d.heightRegions??[]).filter(x=>x.zLevel===z)){c.fillStyle=z<0?'rgba(79,87,148,.28)':z>0?'rgba(255,216,115,.18)':'rgba(99,201,164,.12)';c.strokeStyle=z<0?'#8b91da':z>0?'#f4cf70':'#61cba5';c.setLineDash(z<0?[12,8]:[]);c.lineWidth=s?.layer==='height-regions'&&s.id===r.id?6:3;c.fillRect(r.x,r.y,r.w,r.h);c.strokeRect(r.x,r.y,r.w,r.h);this.badge(c,r.x+8,r.y+8,z);}
   for(const o of [...d.objectLayers].filter(x=>(x.zLevel??0)===z).sort((a,b)=>a.zIndex-b.zIndex||a.y-b.y)){this.atlas.draw(c,o.spriteId,o.x,o.y,{width:o.w,height:o.h});if(mode==='all')this.badge(c,o.x+4,o.y+4,z);}
   if(d.editorMetadata.showHiding)for(const q of d.hidingZones.filter(x=>(x.zLevel??0)===z)){c.fillStyle='rgba(62,210,153,.22)';c.strokeStyle='#48d8a1';c.beginPath();c.arc(q.x+q.w/2,q.y+q.h/2,q.radius,0,Math.PI*2);c.fill();c.stroke();}
   if(d.editorMetadata.showCollision)for(const r of d.collisionRects.filter(x=>(x.zLevel??0)===z)){c.fillStyle='rgba(255,80,80,.25)';c.strokeStyle='#ff6868';c.fillRect(r.x,r.y,r.w,r.h);c.strokeRect(r.x,r.y,r.w,r.h);}
   for(const p of d.pickupSpawns.filter(x=>(x.zLevel??0)===z)){c.fillStyle=p.kind==='weapon'?'#65d8ff':'#ff7aa9';c.beginPath();c.arc(p.x,p.y,p.radius,0,Math.PI*2);c.fill();}
   if(d.editorMetadata.showSpawns)for(const p of d.playerSpawns.filter(x=>(x.zLevel??0)===z)){c.fillStyle=p.id==='p1'?'#55b7ff88':'#ff73b788';c.beginPath();c.arc(p.x,p.y,p.radius,0,Math.PI*2);c.fill();}
   for(const t of (d.verticalTransitions??[]).filter(x=>x.fromLevel===z)){const invalid=t.fromLevel===t.toLevel,asset=transitionAsset(t);if(asset)this.atlas.draw(c,t.editorIconSpriteId??asset.editorIconSpriteId??asset.spriteId,t.x,t.y,{width:t.w,height:t.h});else{c.fillStyle=t.kind==='bounce'?'#ff73b766':'#62dfff55';c.fillRect(t.x,t.y,t.w,t.h);}c.strokeStyle=invalid?'#ff5f6d':s?.layer==='transitions'&&s.id===t.id?'#fff3a6':'#62dfff';c.lineWidth=s?.layer==='transitions'&&s.id===t.id?6:3;c.strokeRect(t.x,t.y,t.w,t.h);if(invalid)this.atlas.draw(c,'editor.marker.invalid',t.x+t.w-28,t.y,{width:28,height:28});c.fillStyle='#fff';c.font='bold 16px sans-serif';c.fillText(`${icon(t.kind)} ${badge(t.fromLevel)}→${badge(t.toLevel)}`,t.x+7,t.y+22);}
   c.restore();
  }
  if(d.editorMetadata.gridVisible)drawEditorGrid(c,d.width,d.height,d.tileSize);drawEditorSelection(c,s);if(preview)this.drawPreview(c,preview);c.strokeStyle='#ffe28a';c.lineWidth=4;c.strokeRect(0,0,d.width,d.height);c.restore();
 }
 private tint(c:CanvasRenderingContext2D,d:EditableMapDocument,z:number){if(z===0)return;c.fillStyle=z<0?'rgba(29,24,65,.12)':'rgba(255,223,142,.06)';c.fillRect(0,0,d.width,d.height);}
 private badge(c:CanvasRenderingContext2D,x:number,y:number,z:number){c.fillStyle='#101820dd';c.fillRect(x,y,28,20);c.fillStyle='#fff';c.font='bold 12px sans-serif';c.fillText(badge(z),x+6,y+14);}
 private drawPreview(c:CanvasRenderingContext2D,p:EditorPreview){const q=p.check;c.save();c.globalAlpha=.55;if(p.tool==='place-object'&&p.asset)this.atlas.draw(c,p.asset.spriteId,q.x,q.y,{width:q.w,height:q.h});else if(p.tool.startsWith('place-')){const kind=p.tool.slice(6) as import('../../game/models/map.model').VerticalTransitionKind,asset=transitionAsset({kind,direction:'any'});if(asset)this.atlas.draw(c,asset.editorIconSpriteId??asset.spriteId,q.x,q.y,{width:q.w,height:q.h});}else{c.fillStyle=q.valid?'#5ee6a8':'#ff6262';c.fillRect(q.x,q.y,q.w,q.h);}c.globalAlpha=1;c.strokeStyle=q.valid?'#5ee6a8':'#ff6262';c.lineWidth=4;c.strokeRect(q.x,q.y,q.w,q.h);if(!q.valid)this.atlas.draw(c,'editor.marker.invalid',q.x+q.w-30,q.y,{width:30,height:30});c.restore();}
}
function badge(z:number){return z<0?'U':z===0?'0':`+${z}`;}function icon(kind:string){return kind==='ramp'?'↗':kind==='tunnel'?'◌':kind==='elevator'?'↕':kind==='drop'?'↓':'⤴';}

import { Injectable } from '@angular/core';
import { GeneratedMap } from '../../game/models/map.model';
import { EditableMapDocument } from '../models/editable-map-document.model';
import { EditorLayer } from '../models/editor-tool.model';

const minimap={backgroundColor:'#101820',obstacleColor:'#bb9768',hidingColor:'#6db79e',p1Color:'#55b7ff',p2Color:'#ff73b7'};
@Injectable({providedIn:'root'}) export class MapEditorSerializerService{
  editableToGenerated(d:EditableMapDocument):GeneratedMap{return clone({id:d.id,seed:0,theme:d.theme,width:d.width,height:d.height,tileSize:d.tileSize,floorLayers:d.floorLayers,objectLayers:d.objectLayers,collisionRects:d.collisionRects,hidingZones:d.hidingZones,playerSpawns:d.playerSpawns,pickupSpawns:d.pickupSpawns,minimap:d.minimap??minimap,zones:d.zones??[],heightRegions:d.heightRegions??[],verticalTransitions:d.verticalTransitions??[]});}
  generatedToEditable(m:GeneratedMap,metadata:Partial<Pick<EditableMapDocument,'name'|'description'|'author'|'version'|'createdAt'|'updatedAt'|'size'>>={}):EditableMapDocument{const now=new Date().toISOString(),normal=normalize(m);return clone({...normal,name:metadata.name??m.id,description:metadata.description,author:metadata.author,version:metadata.version??1,createdAt:metadata.createdAt??now,updatedAt:metadata.updatedAt??now,size:metadata.size??sizeFor(m.width),minimap:m.minimap??minimap,zones:m.zones??[],editorMetadata:{gridVisible:true,snapToGrid:true,selectedLayer:'objects' as EditorLayer,cameraX:0,cameraY:0,zoom:.7,showCollision:false,showHiding:true,showSpawns:true,selectedZLevel:0,heightVisibility:'current-with-ghosts'}});}
}
function normalize(m:GeneratedMap):GeneratedMap{const z=<T extends object>(v:T)=>({...v,zLevel:(v as {zLevel?:number}).zLevel??0});return{...m,floorLayers:m.floorLayers.map(z),objectLayers:m.objectLayers.map(o=>({...z(o),collision:o.collision.map(z)})),collisionRects:m.collisionRects.map(z),hidingZones:m.hidingZones.map(z),pickupSpawns:m.pickupSpawns.map(z),playerSpawns:m.playerSpawns.map(z),heightRegions:m.heightRegions??[],verticalTransitions:m.verticalTransitions??[]};}
function clone<T>(v:T):T{return JSON.parse(JSON.stringify(v)) as T;}
function sizeFor(width:number):EditableMapDocument['size']{return width<=1800?'compact':width<=2800?'medium':'large';}

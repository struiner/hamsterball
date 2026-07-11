import { Injectable } from '@angular/core';
import { Observable, from, map, switchMap } from 'rxjs';
import { EditableMapDocument, PremadeMapDefinition, PremadeMapSummary } from '../models/map-selection.model';
import { GeneratedMap } from '../models/map.model';
import { validateGeneratedMap } from '../systems/arena-validation.system';
import { MAP_LIBRARY_CONFIG } from '../config/map-library.config';
const CUSTOM_KEY=MAP_LIBRARY_CONFIG.customMapStorageKey;
@Injectable({providedIn:'root'}) export class MapLibraryService {
 loadPremadeMapIndex():Observable<PremadeMapSummary[]>{return from(fetch(MAP_LIBRARY_CONFIG.premadeIndexUrl)).pipe(switchMap(r=>{if(!r.ok)throw new Error(`Map index failed (${r.status})`);return from(r.json() as Promise<{maps:PremadeMapSummary[]}>);}),map(x=>x.maps));}
 loadPremadeMap(mapId:string):Observable<PremadeMapDefinition>{return this.loadPremadeMapIndex().pipe(map(items=>items.find(x=>x.id===mapId)??(()=>{throw new Error(`Unknown premade map: ${mapId}`)})()),switchMap(summary=>from(fetch(summary.path))),switchMap(r=>{if(!r.ok)throw new Error(`Map failed to load (${r.status})`);return from(r.json() as Promise<PremadeMapDefinition>);}),map(def=>{this.assertValid(def.map);return def;}));}
 loadCustomMaps():EditableMapDocument[]{try{return JSON.parse(localStorage.getItem(CUSTOM_KEY)??'[]') as EditableMapDocument[];}catch{return[];}}
 loadCustomMap(id:string):GeneratedMap{const d=this.loadCustomMaps().find(x=>x.id===id);if(!d)throw new Error(`Custom map not found: ${id}`);const map:GeneratedMap={...d,id:d.id,seed:0,collisionRects:d.objectLayers.flatMap(o=>o.collision),hidingZones:[],theme:d.theme,minimap:{backgroundColor:'#101820',obstacleColor:'#bb9768',hidingColor:'#6db79e',p1Color:'#55b7ff',p2Color:'#ff73b7'},zones:[]};this.assertValid(map);return map;}
 saveCustomMap(doc:EditableMapDocument):void{const docs=this.loadCustomMaps().filter(x=>x.id!==doc.id);docs.push(doc);localStorage.setItem(CUSTOM_KEY,JSON.stringify(docs));}
 deleteCustomMap(id:string):void{localStorage.setItem(CUSTOM_KEY,JSON.stringify(this.loadCustomMaps().filter(x=>x.id!==id)));}
 private assertValid(map:GeneratedMap):void{const result=validateGeneratedMap(map);if(!result.valid)throw new Error(`Invalid map: ${result.errors.join(', ')}`);}
}

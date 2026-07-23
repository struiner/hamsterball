import { Injectable } from '@angular/core';
import { MAP_LIBRARY_CONFIG } from '../../game/config/map-library.config';
import { CustomMapSummary,EditableMapDocument } from '../models/editable-map-document.model';

@Injectable({providedIn:'root'}) export class MapEditorStorageService{
  listMaps():CustomMapSummary[]{return this.read().map(({id,name,description,theme,size,updatedAt})=>({id,name,description,theme,size,updatedAt})).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));}
  loadMap(id:string):EditableMapDocument|null{return this.read().find(d=>d.id===id)??null;}
  saveMap(document:EditableMapDocument):void{const docs=this.read().filter(d=>d.id!==document.id);docs.push(document);localStorage.setItem(MAP_LIBRARY_CONFIG.customMapStorageKey,JSON.stringify(docs));}
  deleteMap(id:string):void{localStorage.setItem(MAP_LIBRARY_CONFIG.customMapStorageKey,JSON.stringify(this.read().filter(d=>d.id!==id)));}
  private read():EditableMapDocument[]{try{const value=JSON.parse(localStorage.getItem(MAP_LIBRARY_CONFIG.customMapStorageKey)??'[]') as unknown;return Array.isArray(value)?value.filter(isDocument):[];}catch{return[];}}
}
function isDocument(v:unknown):v is EditableMapDocument{return!!v&&typeof v==='object'&&typeof (v as EditableMapDocument).id==='string'&&Array.isArray((v as EditableMapDocument).objectLayers);}


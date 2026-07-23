import { GeneratedMap, MapTheme } from './map.model';
import { MapGenerationSettings, MapSize } from './map-settings.model';
export type MapSourceType='procedural'|'premade'|'custom';
export interface MapSelection { sourceType:MapSourceType; procedural?:{seed:number;settings:MapGenerationSettings}; premade?:{mapId:string}; custom?:{mapId:string;storageKey?:string}; }
export interface PremadeMapDefinition { id:string;name:string;description:string;author:string;version:number;difficulty:'easy'|'normal'|'tricky'|'chaotic';size:MapSize;theme:MapTheme;previewSpriteId?:string;tags:string[];map:GeneratedMap; }
export type PremadeMapSummary=Omit<PremadeMapDefinition,'map'|'author'|'version'|'tags'>&{path:string};

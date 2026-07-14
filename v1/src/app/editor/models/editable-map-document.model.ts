import { FloorTilePlacement,GeneratedMap,MapTheme } from '../../game/models/map.model';
import { MapSize } from '../../game/models/map-settings.model';
import { EditorLayer } from './editor-tool.model';

export interface EditableMapDocument extends Omit<GeneratedMap,'seed'> {
  name:string;description?:string;author?:string;version:number;createdAt:string;updatedAt:string;size:MapSize;
  editorMetadata:{gridVisible:boolean;snapToGrid:boolean;selectedLayer:EditorLayer;cameraX:number;cameraY:number;zoom:number;showCollision:boolean;showHiding:boolean;showSpawns:boolean;selectedZLevel?:number;heightVisibility?:import('./editor-tool.model').HeightVisibilityMode};
}
export interface CustomMapSummary{id:string;name:string;description?:string;theme:MapTheme;size:MapSize;updatedAt:string;}
export type EditableItem=FloorTilePlacement|GeneratedMap['objectLayers'][number]|GeneratedMap['collisionRects'][number]|GeneratedMap['pickupSpawns'][number]|GeneratedMap['playerSpawns'][number]|GeneratedMap['hidingZones'][number]|NonNullable<GeneratedMap['heightRegions']>[number]|NonNullable<GeneratedMap['verticalTransitions']>[number];

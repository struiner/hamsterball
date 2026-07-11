import { Rect } from './arena.model';
import { WeaponId } from './weapon.model';

export type MapTheme = 'living-room' | 'kitchen' | 'mixed-home';
export type WorldAssetType = 'sofa' | 'chair' | 'table' | 'cabinet' | 'plant' | 'rug' | 'toy' | 'snack' | 'clutter' | 'decoration';
export interface CollisionRect extends Rect { id: string; sourceObjectId?: string; kind: 'solid' | 'cover' | 'boundary'; }
export interface WorldObjectPlacement extends Rect { id: string; spriteId: string; spriteSheet: string; assetType: WorldAssetType; blocksMovement: boolean; blocksProjectiles: boolean; providesCover: boolean; canHideBehind: boolean; zIndex: number; tags: string[]; collision: CollisionRect[]; }
export interface FloorTilePlacement extends Rect { id: string; spriteId: string; spriteSheet: string; layer: 'floor' | 'rug'; tags: string[]; }
export interface PlayerSpawn { id: 'p1' | 'p2'; x: number; y: number; radius: number; facingX: number; facingY: number; }
export type PickupKind='weapon'|'booster';
export type BoosterPickupType='health'|'shield'|'max-heart'|'speed';
export interface PickupSpawn { id: string; kind:PickupKind; x: number; y: number; radius:number; weaponType?: WeaponId; boosterType?:BoosterPickupType; respawnMs: number; tags:string[]; }
export interface MinimapMetadata{backgroundColor:string;obstacleColor:string;hidingColor:string;p1Color:string;p2Color:string;}
export type RoomZoneKind='living-room'|'kitchen'|'play-corner'|'hallway'|'storage-corner'|'transition';
export interface RoomZone{id:string;kind:RoomZoneKind;x:number;y:number;width:number;height:number;floorSpritePool:string[];preferredAssetTags:string[];}
export interface GeneratedMap { id: string; seed: number; theme: MapTheme; width: number; height: number; tileSize: number; floorLayers: FloorTilePlacement[]; objectLayers: WorldObjectPlacement[]; collisionRects: CollisionRect[]; hidingZones: Array<Rect & { id: string; radius: number; concealment: number; tags: string[] }>; playerSpawns: PlayerSpawn[]; pickupSpawns: PickupSpawn[]; minimap:MinimapMetadata; zones:RoomZone[]; }
export interface GenerateMapOptions { seed: number; width: number; height: number; tileSize: number; theme: MapTheme; playerRadius: number; targetObstacleCount?: number; targetClutterCount?: number; }

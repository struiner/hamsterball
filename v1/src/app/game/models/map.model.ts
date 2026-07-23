import { Rect } from './arena.model';
import { WeaponId } from './weapon.model';

export type MapTheme = 'living-room' | 'kitchen' | 'mixed-home';
export type HeightLevel = -1 | 0 | 1 | 2;
export type VerticalTransitionKind = 'ramp' | 'elevator' | 'tunnel' | 'drop' | 'bounce';
export type HeightRegionKind='floor'|'crawlspace'|'countertop'|'tabletop'|'platform'|'tunnel';
export interface HeightRegion extends Rect { id:string; zLevel:HeightLevel; label:string; kind?:HeightRegionKind; tags?:string[]; surfaceSpriteId?:string; edgeSpriteIds?:{up?:string;down?:string;left?:string;right?:string}; }
export type TransitionDirection='up'|'down'|'left'|'right'|'any';
export type TransitionEntrySide='lower'|'upper'|'both';
export interface VerticalTransition extends Rect { id:string; kind:VerticalTransitionKind; spriteId?:string; editorIconSpriteId?:string; entrySide?:TransitionEntrySide; fromLevel:HeightLevel; toLevel:HeightLevel; exitX:number; exitY:number; minSpeed?:number; launchHeight?:number; bidirectional?:boolean; direction?:TransitionDirection; requiresSpeed?:boolean; cooldownMs?:number; launchVelocity?:number; preservesMomentum?:boolean; sourceRegionId?:string; destinationRegionId?:string; tags?:string[]; }
export type WorldAssetType = 'sofa' | 'chair' | 'table' | 'cabinet' | 'plant' | 'rug' | 'toy' | 'snack' | 'clutter' | 'decoration';
export interface CollisionRect extends Rect { id: string; sourceObjectId?: string; kind: 'solid' | 'soft' | 'cover' | 'boundary'; generated?: boolean; zLevel?:HeightLevel; }
export interface WorldObjectPlacement extends Rect { id: string; spriteId: string; spriteSheet: string; assetType: WorldAssetType; blocksMovement: boolean; blocksProjectiles: boolean; providesCover: boolean; canHideBehind: boolean; zIndex: number; zLevel?:HeightLevel; rotation?: 0|90|180|270; tags: string[]; collision: CollisionRect[]; }
export interface FloorTilePlacement extends Rect { id: string; spriteId: string; spriteSheet: string; layer: 'floor' | 'rug'; zLevel?:HeightLevel; tags: string[]; }
export interface PlayerSpawn { id: 'p1' | 'p2'; x: number; y: number; radius: number; facingX: number; facingY: number; zLevel?:HeightLevel; }
export type PickupKind='weapon'|'booster';
export type BoosterPickupType='health'|'shield'|'max-heart'|'speed';
export interface PickupSpawn { id: string; kind:PickupKind; x: number; y: number; radius:number; weaponType?: WeaponId; boosterType?:BoosterPickupType; respawnMs: number; zLevel?:HeightLevel; tags:string[]; }
export interface MinimapMetadata{backgroundColor:string;obstacleColor:string;hidingColor:string;p1Color:string;p2Color:string;}
export type RoomZoneKind='living-room'|'kitchen'|'play-corner'|'hallway'|'storage-corner'|'transition';
export interface RoomZone{id:string;kind:RoomZoneKind;x:number;y:number;width:number;height:number;floorSpritePool:string[];preferredAssetTags:string[];}
export interface GeneratedMap { id: string; seed: number; theme: MapTheme; width: number; height: number; tileSize: number; floorLayers: FloorTilePlacement[]; objectLayers: WorldObjectPlacement[]; collisionRects: CollisionRect[]; hidingZones: Array<Rect & { id: string; radius: number; concealment: number; zLevel?:HeightLevel; tags: string[] }>; playerSpawns: PlayerSpawn[]; pickupSpawns: PickupSpawn[]; minimap:MinimapMetadata; zones:RoomZone[]; heightRegions?:HeightRegion[]; verticalTransitions?:VerticalTransition[]; }
export interface GenerateMapOptions { seed: number; width: number; height: number; tileSize: number; theme: MapTheme; playerRadius: number; targetObstacleCount?: number; targetClutterCount?: number; }

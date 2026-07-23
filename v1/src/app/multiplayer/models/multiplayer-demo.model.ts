import { MapSelection } from '../../game/models/map-selection.model';
import { SerializableRuntimeState } from '../../game/network/snapshot.model';

export type MultiplayerTransportKind = 'in-memory-mock' | 'webrtc' | 'websocket';
export type CameraMode = 'split-screen' | 'single-local-player' | 'spectator';

export interface MultiplayerDemoConfig {
  selection: MapSelection;
  remotePlayerCount: number;
  mockHostTickRateHz: number;
  snapshotRateHz: number;
  artificialLatencyMs: number;
  jitterMs: number;
  packetLossPercent: number;
  interpolationEnabled: boolean;
  interpolationDelayMs: number;
}

export interface MultiplayerSessionDescriptor {
  sessionId: string;
  mode: 'mock-host-demo' | 'webrtc-online' | 'websocket-hosted';
  mapId: string;
  mapHash: string;
  localPlayerId: string;
  maxPlayers: number;
  transportKind: MultiplayerTransportKind;
}

export type NetworkPlayerAction = 'idle'|'moving'|'firing'|'hit'|'pickup'|'ko'|'transitioning';
export interface DemoPlayerSnapshot {
  id: string; displayName: string; x: number; y: number; vx: number; vy: number;
  zLevel: number; airborne: boolean; zOffset: number; action: NetworkPlayerAction;
  activeTransitionId?: string; lastTransitionId?: string; health: number; maxHealth: number;
  score:number; hamsterId:string; shieldActive: boolean; speedBoostActive: boolean;
}

export interface AuthoritativeMatchSnapshot {
  sequence: number;
  serverTimeMs: number;
  mapHash: string;
  matchPhase: 'playing';
  players: DemoPlayerSnapshot[];
  state: SerializableRuntimeState;
  projectiles?: Array<{id:string;ownerId:string;x:number;y:number;vx:number;vy:number;zLevel:number;ttlMs:number}>;
  pickups?: unknown[];
  effects?: unknown[];
  scores?: Record<string,number>;
}

export interface WebSocketHostedConfig {
  url:string;
  displayName:string;
  hamsterId:string;
  operation:'create'|'join';
  roomCode:string;
  selection:MapSelection;
  interpolationDelayMs:number;
}

export interface ClientInputEnvelope {
  sequence: number;
  input: {up:boolean;down:boolean;left:boolean;right:boolean;fire:boolean};
}

export type MultiplayerConnectionEvent =
  | {type:'connected';session:MultiplayerSessionDescriptor}
  | {type:'disconnected'}
  | {type:'error';message:string};

export const DEFAULT_MULTIPLAYER_DEMO_CONFIG: Omit<MultiplayerDemoConfig,'selection'> = {
  remotePlayerCount: 3,
  mockHostTickRateHz: 60,
  snapshotRateHz: 15,
  artificialLatencyMs: 80,
  jitterMs: 20,
  packetLossPercent: 0,
  interpolationEnabled:true,
  interpolationDelayMs:100
};

export function clampMultiplayerDemoConfig(config:MultiplayerDemoConfig):MultiplayerDemoConfig{return{...config,remotePlayerCount:Math.round(clamp(config.remotePlayerCount,1,7)),mockHostTickRateHz:config.mockHostTickRateHz<=30?30:60,snapshotRateHz:nearest(config.snapshotRateHz,[10,15,20,30]),artificialLatencyMs:clamp(config.artificialLatencyMs,0,300),jitterMs:clamp(config.jitterMs,0,100),packetLossPercent:clamp(config.packetLossPercent,0,20),interpolationDelayMs:clamp(config.interpolationDelayMs,50,200)};}
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,Number.isFinite(value)?value:min));
const nearest=(value:number,choices:number[])=>choices.reduce((best,x)=>Math.abs(x-value)<Math.abs(best-value)?x:best,choices[0]);

export const MULTIPLAYER_CAPACITY = {maxPlayersRendered:16,maxProjectilesRendered:128,maxEffectsRendered:256} as const;

import { NetworkRole } from '../network/multiplayer-protocol.model';
export type MatchPhase='menu'|'map-select'|'lobby'|'loading-map'|'waiting-for-peer'|'ready-check'|'countdown'|'playing'|'paused'|'round-over'|'match-over'|'error';
export interface MatchLifecycleState{phase:MatchPhase;mode:NetworkRole;winnerId?:'p1'|'p2';winningScore:number;countdownMs?:number;errorMessage?:string;bothPlayersReady:boolean;}

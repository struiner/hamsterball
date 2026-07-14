export type SignalingStatus='idle'|'connecting'|'creating-room'|'waiting-for-peer'|'joining-room'|'negotiating'|'connected'|'peer-left'|'failed'|'closed';
export interface SignalingState{status:SignalingStatus;roomCode:string|null;role:'host'|'guest'|null;error:string|null;}
export const INITIAL_SIGNALING_STATE:SignalingState={status:'idle',roomCode:null,role:null,error:null};

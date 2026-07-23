export interface SignalingConfig{enabled:boolean;serverUrl:string;roomTtlMs:number;reconnectAttempts:number;reconnectDelayMs:number;trickleIce:boolean;}
export interface IceServerConfig{urls:string|string[];username?:string;credential?:string;}
export interface NetworkConfig{protocolVersion:number;dataChannelName:string;iceGatheringTimeoutMs:number;iceServers:IceServerConfig[];signaling:SignalingConfig;}
declare global{var __HBB_NETWORK_CONFIG__:Partial<NetworkConfig>|undefined;}
const supplied=globalThis.__HBB_NETWORK_CONFIG__,defaultIce:IceServerConfig[]=[{urls:'stun:stun.l.google.com:19302'}];
export function validIceServer(value:unknown):value is IceServerConfig{if(!value||typeof value!=='object')return false;const v=value as Partial<IceServerConfig>,urls=typeof v.urls==='string'?[v.urls]:v.urls;return Array.isArray(urls)&&urls.length>0&&urls.every(url=>typeof url==='string'&&/^(stun|turn|turns):/i.test(url))&&(!urls.some(url=>/^turns?:/i.test(url))||(typeof v.username==='string'&&typeof v.credential==='string'));}
const iceServers=Array.isArray(supplied?.iceServers)?supplied.iceServers.filter(validIceServer):defaultIce;
export const NETWORK_CONFIG:NetworkConfig={protocolVersion:1,dataChannelName:'hamsterball',iceGatheringTimeoutMs:1500,...supplied,iceServers:iceServers.length?iceServers:defaultIce,signaling:{enabled:true,serverUrl:'ws://localhost:8787',roomTtlMs:30*60*1000,reconnectAttempts:2,reconnectDelayMs:1000,trickleIce:false,...supplied?.signaling}};

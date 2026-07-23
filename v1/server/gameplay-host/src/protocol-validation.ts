import { GameplayClientMessage,GameplayMapSelection,InputFlags } from './websocket-protocol.js';
export type ValidationResult={ok:true;message:GameplayClientMessage}|{ok:false;code:string;message:string;requestId?:string};
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const text=(v:unknown,min=1,max=80)=>typeof v==='string'&&v.length>=min&&v.length<=max;
const room=(v:unknown)=>typeof v==='string'&&/^HBB-[A-Z0-9]{4}$/.test(v);
const seq=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0;
const input=(v:unknown):v is InputFlags=>record(v)&&['up','down','left','right','fire'].every(k=>typeof v[k]==='boolean');
const envelope=(v:unknown)=>record(v)&&seq(v['sequence'])&&input(v['input']);
const mapSelection=(v:unknown):v is GameplayMapSelection=>record(v)&&((v['sourceType']==='procedural'&&(v['seed']===undefined||Number.isSafeInteger(v['seed'])))||(v['sourceType']==='premade'&&text(v['mapId'],1,64)));
export function sanitizeDisplayName(value:unknown):string{if(typeof value!=='string')return'Hamster';const clean=value.replace(/[^A-Za-z0-9 _-]/g,'').trim().slice(0,24);return clean||'Hamster';}
export function parseClientMessage(data:string,maxBytes=16_384):ValidationResult{
 if(Buffer.byteLength(data)>maxBytes)return{ok:false,code:'message-too-large',message:'Message exceeds size limit.'};
 let value:unknown;try{value=JSON.parse(data);}catch{return{ok:false,code:'invalid-json',message:'Message must be valid JSON.'};}
 if(!record(value)||typeof value['type']!=='string')return{ok:false,code:'invalid-message',message:'Message type is required.'};
 const requestId=text(value['requestId'],1,80)?String(value['requestId']):undefined;
 switch(value['type']){
  case'create-room':if(!requestId||!text(value['hamsterId'],1,32)||!mapSelection(value['mapSelection']))break;return{ok:true,message:{type:'create-room',requestId,displayName:sanitizeDisplayName(value['displayName']),hamsterId:String(value['hamsterId']),mapSelection:value['mapSelection']}};
  case'join-room':if(!requestId||!room(value['roomCode'])||!text(value['hamsterId'],1,32))break;return{ok:true,message:{type:'join-room',requestId,roomCode:String(value['roomCode']),displayName:sanitizeDisplayName(value['displayName']),hamsterId:String(value['hamsterId'])}};
  case'input':if(!seq(value['sequence'])||!room(value['roomCode'])||!text(value['playerId'],1,32)||!envelope(value['input']))break;return{ok:true,message:value as unknown as GameplayClientMessage};
  case'action':if(!seq(value['sequence'])||!room(value['roomCode'])||!text(value['playerId'],1,32)||!record(value['action'])||value['action']['kind']!=='fire'||!Number.isFinite(value['action']['aimX'])||!Number.isFinite(value['action']['aimY']))break;return{ok:true,message:value as unknown as GameplayClientMessage};
  case'ping':if(Number.isFinite(value['clientTimeMs']))return{ok:true,message:value as unknown as GameplayClientMessage};break;
  case'leave-room':if(room(value['roomCode'])&&text(value['playerId'],1,32))return{ok:true,message:value as unknown as GameplayClientMessage};break;
  default:return{ok:false,code:'unknown-message-type',message:'Unknown message type.',requestId};
 }
 return{ok:false,code:'invalid-message',message:'Message payload is malformed.',requestId};
}

import { SoundId } from './audio.model';
export interface AudioAssetManifest{sounds:Array<{id:SoundId;url?:string;fallback:'oscillator'|'silent';volume?:number}>;}
export const AUDIO_ASSET_MANIFEST:AudioAssetManifest={sounds:[
 {id:'ui.click',fallback:'oscillator'},{id:'ui.back',fallback:'oscillator'},{id:'ui.error',fallback:'oscillator'},
 {id:'match.countdown.tick',fallback:'oscillator'},{id:'match.countdown.start',fallback:'oscillator'},{id:'match.pause',fallback:'oscillator'},{id:'match.resume',fallback:'oscillator'},{id:'match.victory',fallback:'oscillator'},
 {id:'weapon.bubble.fire',fallback:'oscillator'},{id:'weapon.jam.fire',fallback:'oscillator'},{id:'weapon.crumb.place',fallback:'oscillator'},{id:'weapon.hit',fallback:'oscillator'},
 {id:'pickup.weapon',fallback:'oscillator'},{id:'pickup.booster',fallback:'oscillator'},{id:'player.damage',fallback:'oscillator'},{id:'player.respawn',fallback:'oscillator'}]};

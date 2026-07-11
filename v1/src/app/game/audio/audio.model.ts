export type SoundId='ui.click'|'ui.back'|'ui.error'|'match.countdown.tick'|'match.countdown.start'|'match.pause'|'match.resume'|'match.victory'|'weapon.bubble.fire'|'weapon.jam.fire'|'weapon.crumb.place'|'weapon.hit'|'pickup.weapon'|'pickup.booster'|'player.damage'|'player.respawn';
export interface SoundDefinition{frequency:number;durationMs:number;gain:number;wave:OscillatorType;}

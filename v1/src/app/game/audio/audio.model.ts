export type SoundId =
  | 'ui.click' | 'ui.back' | 'ui.error'
  | 'match.countdown.tick' | 'match.countdown.start' | 'match.countdown.end' | 'match.pause' | 'match.resume' | 'match.victory'
  | 'weapon.bubble.fire' | 'weapon.jam.fire' | 'weapon.crumb.place' | 'weapon.hit'
  | 'pickup.weapon' | 'pickup.weapon.bubble' | 'pickup.weapon.jam' | 'pickup.weapon.crumb'
  | 'pickup.booster' | 'pickup.booster.shield' | 'pickup.booster.turbo'
  | 'player.damage' | 'player.down' | 'player.score' | 'player.respawn';
export interface SoundDefinition{frequency:number;durationMs:number;gain:number;wave:OscillatorType;}

import { SoundId } from './audio.model';

export interface AudioAssetVariant {
  url: string;
  volume?: number;
  loop?: number;
  chance?: number;
}

export interface AudioAssetDefinition {
  id: SoundId;
  variants?: AudioAssetVariant[];
  fallback: 'oscillator' | 'silent';
}

export interface AudioAssetManifest { sounds: AudioAssetDefinition[]; }

const sound = (file: string, options: Omit<AudioAssetVariant, 'url'> = {}): AudioAssetVariant => ({
  url: `/assets/sounds/${encodeURIComponent(file)}`,
  ...options
});

export const AUDIO_ASSET_MANIFEST: AudioAssetManifest = { sounds: [
  {id:'ui.click',fallback:'oscillator',variants:[sound('Sharp__distinct_clic__3-1784651644290.mp3')]},
  {id:'ui.back',fallback:'oscillator',variants:[sound('Sharp__distinct_clic__2-1784651634360.mp3')]},
  {id:'ui.error',fallback:'oscillator',variants:[sound('boooooing.__1-1784649508484.mp3')]},
  {id:'match.countdown.tick',fallback:'oscillator',variants:[sound('Gameshow_host_goes_S__3-1784649656211.mp3')]},
  {id:'match.countdown.start',fallback:'oscillator',variants:[sound('Gameshow_host_goes_T__2-1784649621144.mp3')]},
  {id:'match.countdown.end',fallback:'oscillator',variants:[
    sound('Announcer_declaring___1-1784651782449.mp3'),
    sound('Circus_director_thea__2-1784650118058.mp3')
  ]},
  {id:'match.pause',fallback:'oscillator',variants:[sound('a_single_tick_on_a_s__4-1784648971804.mp3')]},
  {id:'match.resume',fallback:'oscillator',variants:[sound('Clear__resonant_bell__3-1784651561602.mp3')]},
  {id:'match.victory',fallback:'oscillator',variants:[
    sound('Uplifting_synth_melo__1-1784649336858.mp3'),sound('Uplifting_synth_melo__2-1784649320372.mp3'),
    sound('Uplifting_synth_melo__3-1784649325167.mp3'),sound('Uplifting_synth_melo__4-1784649330407.mp3')
  ]},
  {id:'weapon.bubble.fire',fallback:'oscillator',variants:[sound('a_bubble_cannon_firi__2-1784648826962.mp3')]},
  {id:'weapon.jam.fire',fallback:'oscillator',variants:[
    sound('a_slime_cannon_firin__2-1784648874316.mp3'),sound('a_slime_cannon_firin__3-1784648869184.mp3')
  ]},
  {id:'weapon.crumb.place',fallback:'oscillator',variants:[
    sound('deploy_machine_drill__3-1784649367281.mp3'),sound('deploy_machine_drill__4-1784649367282.mp3')
  ]},
  {id:'weapon.hit',fallback:'oscillator',variants:[
    sound('Booming_male_announc__1-1784651753275.mp3'),sound('Booming_male_announc__3-1784651747059.mp3'),
    sound('boooooing.__1-1784649508484.mp3')
  ]},
  {id:'pickup.weapon',fallback:'oscillator'},
  {id:'pickup.weapon.bubble',fallback:'oscillator',variants:[
    sound('Bariton_gameshow_hos__2-1784649800878.mp3'),sound('Bariton_gameshow_hos__3-1784649805580.mp3'),
    sound('Hooligans_chanting_B__1-1784651670009.mp3'),sound('Hooligans_chanting_B__4-1784651664192.mp3')
  ]},
  {id:'pickup.weapon.jam',fallback:'oscillator',variants:[
    sound('Bariton_gameshow_hos__1-1784649858447.mp3'),sound('Bariton_gameshow_hos__2-1784649838056.mp3')
  ]},
  {id:'pickup.weapon.crumb',fallback:'oscillator',variants:[sound('Bariton_gameshow_hos__2-1784649779427.mp3')]},
  {id:'pickup.booster',fallback:'oscillator'},
  {id:'pickup.booster.shield',fallback:'oscillator',variants:[sound('Bariton_gameshow_hos__4-1784649733877.mp3')]},
  {id:'pickup.booster.turbo',fallback:'oscillator',variants:[sound('Bariton_gameshow_hos__4-1784649887487.mp3')]},
  {id:'player.damage',fallback:'oscillator',variants:[sound('Hamster_yelling_Ah____3-1784650579530.mp3')]},
  {id:'player.down',fallback:'oscillator',variants:[
    sound('crowd_goes_aaah__1-1784649557475.mp3',{chance:.2}),sound('crowd_goes_aaah__3-1784649561803.mp3',{chance:.1}),
    sound('crowd_goes_aaah__4-1784649565904.mp3',{chance:.1}),sound('crowd_goes_oooh__1-1784649527075.mp3',{chance:.1}),
    sound('crowd_goes_oooh__2-1784649531984.mp3',{chance:.1}),sound('crowd_goes_oooh__4-1784649537787.mp3',{chance:.1})
  ]},
  {id:'player.score',fallback:'silent',variants:[
    sound('hamster_pushing_a_bu__1-1784648740649.mp3',{chance:.6}),
    sound('Gameshow_host_yells___3-1784649685084.mp3',{chance:.1}),
    sound('Gameshow_host_yells___4-1784649689424.mp3',{chance:.1}),
    sound('Girl_yelling_Victory__1-1784651826405.mp3',{chance:.1})
  ]},
  {id:'player.respawn',fallback:'oscillator'}
]};

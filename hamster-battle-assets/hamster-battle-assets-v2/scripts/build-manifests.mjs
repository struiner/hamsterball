import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const cell = 64;

const sheets = {
  hamsters: [
    'hamster.nibbles.roll.north.01','hamster.nibbles.roll.north.02','hamster.nibbles.roll.east.01','hamster.nibbles.roll.east.02','hamster.nibbles.roll.south.01','hamster.nibbles.roll.south.02','hamster.nibbles.roll.west.01','hamster.nibbles.roll.west.02',
    'hamster.nibbles.idle','hamster.nibbles.brake','hamster.nibbles.boost','hamster.nibbles.hurt','hamster.nibbles.stunned','hamster.nibbles.shielded','hamster.nibbles.victory','hamster.nibbles.defeated',
    'hamster.pickles.roll.north.01','hamster.pickles.roll.north.02','hamster.pickles.roll.east.01','hamster.pickles.roll.east.02','hamster.pickles.roll.south.01','hamster.pickles.roll.south.02','hamster.pickles.roll.west.01','hamster.pickles.roll.west.02',
    'hamster.pickles.idle','hamster.pickles.brake','hamster.pickles.boost','hamster.pickles.hurt','hamster.pickles.stunned','hamster.pickles.shielded','hamster.pickles.victory','hamster.pickles.defeated'
  ],
  'weapons-pickups': [
    'weapon.bubble.pickup','weapon.bubble.held.north','weapon.bubble.held.east','weapon.bubble.held.south','weapon.bubble.held.west','projectile.bubble','effect.bubble.impact','ammo.bubble',
    'weapon.crumb.pickup','weapon.crumb.held.north','weapon.crumb.held.east','weapon.crumb.held.south','weapon.crumb.held.west','projectile.crumb','effect.crumb.impact','ammo.crumb',
    'weapon.jam.pickup','weapon.jam.held.north','weapon.jam.held.east','weapon.jam.held.south','weapon.jam.held.west','projectile.jam','effect.jam.impact','ammo.jam',
    'pickup.health','pickup.shield','pickup.max_heart','pickup.speed','pickup.mine','pickup.invincibility','pickup.repair','pickup.random_weapon'
  ],
  effects: [
    ...Array.from({length:4},(_,i)=>`effect.dust.${String(i+1).padStart(2,'0')}`),
    ...Array.from({length:4},(_,i)=>`effect.brake.${String(i+1).padStart(2,'0')}`),
    ...Array.from({length:4},(_,i)=>`effect.speed.${String(i+1).padStart(2,'0')}`),
    ...Array.from({length:4},(_,i)=>`effect.collision.${String(i+1).padStart(2,'0')}`),
    ...Array.from({length:4},(_,i)=>`effect.shield.${String(i+1).padStart(2,'0')}`),
    ...Array.from({length:4},(_,i)=>`effect.damage.${String(i+1).padStart(2,'0')}`),
    ...Array.from({length:4},(_,i)=>`effect.pickup.${String(i+1).padStart(2,'0')}`),
    ...Array.from({length:4},(_,i)=>`effect.respawn.${String(i+1).padStart(2,'0')}`)
  ]
};

fs.mkdirSync(path.join(root, 'atlases'), { recursive: true });
for (const [name, ids] of Object.entries(sheets)) {
  const frames = Object.fromEntries(ids.map((id, index) => [id, {
    frame: { x: (index % 8) * cell, y: Math.floor(index / 8) * cell, w: cell, h: cell },
    pivot: { x: 0.5, y: name === 'effects' ? 0.5 : 0.82 },
    sourceSize: { w: cell, h: cell }
  }]));
  const atlas = { version: 1, image: `../sheets/${name}.png`, meta: { width: 512, height: 256, cellWidth: cell, cellHeight: cell, scale: 1, format: 'RGBA8888' }, frames };
  fs.writeFileSync(path.join(root, 'atlases', `${name}.atlas.json`), JSON.stringify(atlas, null, 2) + '\n');
}

const sequence = (prefix, count=4) => Array.from({length:count},(_,i)=>`${prefix}.${String(i+1).padStart(2,'0')}`);
const animations = { version: 1, animations: {} };
for (const hamster of ['nibbles','pickles']) for (const direction of ['north','east','south','west']) {
  animations.animations[`hamster.${hamster}.roll.${direction}`] = { frames: [`hamster.${hamster}.roll.${direction}.01`,`hamster.${hamster}.roll.${direction}.02`], frameDurationMs: 110, loop: true };
}
for (const key of ['dust','brake','speed','collision','shield','damage','pickup','respawn']) {
  animations.animations[`effect.${key}`] = { frames: sequence(`effect.${key}`), frameDurationMs: key === 'shield' ? 90 : 70, loop: key === 'shield' };
}
fs.writeFileSync(path.join(root, 'animations.json'), JSON.stringify(animations, null, 2) + '\n');


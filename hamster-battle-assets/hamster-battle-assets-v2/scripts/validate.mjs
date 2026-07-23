import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const atlasFiles = [
  ...fs.readdirSync(path.join(root,'atlases')).filter(x=>x.endsWith('.json')).map(x=>path.join(root,'atlases',x)),
  ...fs.readdirSync(path.join(root,'environment','atlases')).filter(x=>x.endsWith('.json')).map(x=>path.join(root,'environment','atlases',x))
];
const ids = new Set();
for (const file of atlasFiles) {
  const atlas = JSON.parse(fs.readFileSync(file));
  for (const [id,{frame}] of Object.entries(atlas.frames)) {
    if (ids.has(id)) throw new Error(`Duplicate id: ${id}`);
    ids.add(id);
    if (frame.w <= 0 || frame.h <= 0 || frame.x < 0 || frame.y < 0 || frame.x + frame.w > atlas.meta.width || frame.y + frame.h > atlas.meta.height) throw new Error(`Invalid frame: ${id}`);
  }
}
const manifest = JSON.parse(fs.readFileSync(path.join(root,'animations.json')));
for (const [id,animation] of Object.entries(manifest.animations)) for (const frame of animation.frames) if (!ids.has(frame)) throw new Error(`${id} references missing ${frame}`);
console.log(`Validated ${atlasFiles.length} atlases, ${ids.size} unique frames, ${Object.keys(manifest.animations).length} animations.`);


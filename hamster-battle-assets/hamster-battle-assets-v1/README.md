# Hamster Ball Battle Asset Pack v1

Production-oriented combat-core sprites for Nibbles and Pickles.

## Runtime contract

- Perspective: top-down three-quarter
- Runtime sheets: 512×256 PNG with alpha
- Grid: 8 columns × 4 rows
- Cell: 64×64 pixels
- Actor pivot: normalized `(0.5, 0.82)`
- Effect pivot: normalized `(0.5, 0.5)`
- Rendering: integer scale and nearest-neighbour sampling
- Runtime authority: JSON atlas IDs, never hard-coded crop coordinates

## Files

- `sheets/hamsters.png`: two characters, directions and combat states
- `sheets/weapons-pickups.png`: three weapons, projectiles, impacts and boosters
- `sheets/effects.png`: eight four-frame combat-effect sequences
- `atlases/*.atlas.json`: exact frame rectangles and pivots
- `animations.json`: ordered runtime animation sequences
- `source/`: untrimmed generated source sheets retained for art iteration

Run `node scripts/validate.mjs` after any atlas or manifest change.

## Known art constraint

The generated effect source arrived at 1536×1024 rather than the requested 2:1 ratio. It was normalized into the deterministic runtime grid. Critical circular character assets came from 2:1 sources and retain their geometry.

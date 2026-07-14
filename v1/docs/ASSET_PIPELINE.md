# Asset and audio replacement hooks

Preferred production locations are `public/assets/audio/`, `public/assets/sprites/`, `public/assets/atlases/`, and `public/assets/maps/`.

Add authored sound files under `public/assets/audio/`, then set the matching `url` in `audio-asset-manifest.ts`. Supported browser-safe formats should include `.ogg` and/or `.mp3`. Playback prefers the file and falls back to the configured oscillator or silence if loading fails. Gameplay systems continue referencing stable sound IDs.

Sprite code references atlas IDs rather than coordinates. Add or replace spritesheets and update their atlas/asset manifest entries deterministically. Run the complete build and test suite after any atlas change.

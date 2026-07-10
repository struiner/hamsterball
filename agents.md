# AGENTS.md — Hamster Ball Battle

## Mission
Turn the single-file HTML prototype and the generated UI spritesheet/atlas into a full Angular game called **Hamster Ball Battle**: a polished, richly animated, top-down split-screen / online multiplayer arena game with a start menu, lobby flow, sprite-based UI, generated household arenas, cute hamsterball characters, silly weapons, and WebRTC multiplayer.

The game should feel like a small production-ready indie browser game, not a throwaway demo.

## Core References
Use these existing materials as the source of truth:

- The prototype HTML: movement, generated arena, split-screen layout, minimap, three weapons, simple WebRTC handshake.
- The UI spritesheet: logo, HUD, dialog panels, buttons, icons, portraits, number fonts, decorative UI pieces.
- The JSON atlas: IDs, short descriptions, coordinates, width/height metrics for slicing sprites from the spritesheet.
- The scaled 1024×768 atlas, if the scaled spritesheet is used.

Do not invent incompatible asset dimensions. If the spritesheet resolution changes, scale atlas coordinates deterministically and document the scale factor.

## Product Pillars
1. **Readable top-down action**  
   Hamsters, balls, projectiles, obstacles, hiding spots, pickups, and minimap markers must be instantly readable.

2. **Cute, not childish**  
   Keep the tone funny, polished, and slightly stylish. Avoid toddler-toy aesthetics. Think cozy household battleground, arcade tension, harmless chaos.

3. **Sprite-first UI**  
   Use the provided spritesheet and atlas for menus, HUD, buttons, icons, portraits, and dialog frames wherever practical.

4. **Multiplayer-first architecture**  
   Support local testing, split-screen play, and WebRTC multiplayer. Keep network state small, deterministic where possible, and easy to debug.

5. **Modular Angular code**  
   The game should be cleanly split into services, components, models, renderers, and systems. Avoid dumping game logic into one component.

## Recommended Angular Structure

```txt
src/app/
  app.routes.ts
  core/
    game-loop/
      game-loop.service.ts
      fixed-timestep.ts
    input/
      input.service.ts
      keyboard-bindings.ts
    net/
      webrtc.service.ts
      signaling.service.ts
      net-messages.ts
    sprites/
      sprite-atlas.service.ts
      sprite.types.ts
      atlas-loader.ts
    storage/
      settings-storage.service.ts
  game/
    models/
      arena.model.ts
      player.model.ts
      projectile.model.ts
      pickup.model.ts
      weapon.model.ts
      match-state.model.ts
    systems/
      movement.system.ts
      collision.system.ts
      weapon.system.ts
      pickup.system.ts
      respawn.system.ts
      minimap.system.ts
      animation.system.ts
      net-sync.system.ts
      arena-generation.system.ts
    render/
      game-renderer.service.ts
      sprite-renderer.service.ts
      camera.service.ts
      viewport.service.ts
    components/
      game-screen/
      game-canvas/
      game-hud/
      minimap/
      pause-menu/
  menu/
    components/
      start-menu/
      mode-select/
      lobby/
      join-room/
      settings-menu/
      controls-menu/
  shared/
    ui/
      sprite-button/
      sprite-panel/
      sprite-icon/
      dialog/
      number-font/
  assets/
    hamster-ui.atlas.json
    hamster-ui-1024.atlas.json
```

Use standalone Angular components unless there is a strong project reason not to.

## Rendering Approach
Prefer one of these two approaches:

### Option A: Canvas 2D, recommended first
Use Angular for shell, menus, HUD state, and lifecycle. Use a canvas renderer for the actual game scene. This is closest to the prototype and easiest to ship.

### Option B: PixiJS, optional upgrade
Use PixiJS only after the Canvas version is stable. PixiJS is useful for batching sprites, particles, transforms, and animation, but do not introduce it before the architecture is clean.

Do not render hundreds of moving gameplay objects as Angular DOM nodes.

## Game Modes
Implement in this order:

1. **Local Debug Mode**
   - One browser controls both players.
   - Player 1: WASD + Space.
   - Player 2: Arrow keys + Enter.
   - Used for quick testing.

2. **Local Split-Screen Mode**
   - Same machine, two players.
   - Uses the same match systems as online mode.

3. **Online WebRTC Mode**
   - Host creates room.
   - Guest joins room.
   - Host owns authoritative match state.
   - Guest sends input intents.
   - Host broadcasts state snapshots.

## Start Menu Requirements
Create a polished sprite-based start menu with:

- Hamster Ball Battle logo from the spritesheet.
- Primary actions:
  - Play Local
  - Host Online Game
  - Join Online Game
  - Settings
  - Credits
- Animated background: slow panning household arena, floating bubbles, small hamster idle animation.
- Button hover/focus/pressed states.
- Keyboard and pointer support.
- Clear selected/focused button state using the glowing frame or selector sprite.

## Lobby Requirements
The lobby should include:

- Player name input.
- Player color/team selection: blue or pink.
- Character portrait preview.
- Ready button.
- Copy/share room code or signaling payload.
- Connection status: offline, connecting, connected, failed, reconnecting.
- Basic manual signaling fallback for development.
- Later: replace manual copy/paste with a small signaling server.

## WebRTC Requirements
Use WebRTC data channels for online gameplay.

### Development fallback
Keep manual copy/paste signaling available behind a debug flag until automated signaling works.

### Production target
Use a lightweight signaling server over WebSocket:

```txt
Client A -> Signaling Server -> Client B
Client A <-> WebRTC DataChannel <-> Client B
```

### Network model
Use host-authoritative simulation:

- Host simulates arena, pickups, projectiles, collisions, health, score, respawns.
- Guest sends input commands only.
- Host sends compact snapshots at a fixed interval.
- Guest predicts local movement if practical, then reconciles with host snapshots.

### Message types
Define typed messages:

```ts
export type NetMessage =
  | { type: 'hello'; protocol: number; playerName: string }
  | { type: 'input'; seq: number; keys: InputFlags; aimX: number; aimY: number; fire: boolean }
  | { type: 'snapshot'; tick: number; players: PlayerSnapshot[]; projectiles: ProjectileSnapshot[]; pickups: PickupSnapshot[] }
  | { type: 'event'; tick: number; event: MatchEvent }
  | { type: 'ping'; t: number }
  | { type: 'pong'; t: number };
```

Validate inbound messages. Ignore malformed or unknown messages.

## Game Loop Requirements
Use a fixed timestep for simulation.

- Target simulation: 60 ticks per second.
- Rendering may run at display refresh rate.
- Clamp large frame deltas.
- Keep simulation pure where possible.
- Avoid time-dependent randomness during networked play unless seeded and host-controlled.

Recommended flow:

```txt
read input -> simulate fixed ticks -> render interpolated scene
```

## Arena Generation Requirements
Generate a large arena bigger than either viewport.

Theme: giant living room / kitchen. Use household objects as maze elements:

- sofas
- rugs
- table legs
- books
- cereal boxes
- mugs
- kitchen counters
- cupboards
- fruit bowls
- utensils
- toys
- snack boxes
- crumbs
- plants

Rules:

- Spawns must never overlap obstacles.
- There must be at least two safe spawn zones.
- Players must have multiple possible routes to each other.
- No isolated unreachable regions unless intentionally marked as blocked.
- Hiding spots must be visually distinct from solid obstacles.
- Weapon pickups should spawn in contestable but reachable areas.

After generating an arena, run validation:

1. Check spawn clearance.
2. Check path connectivity between player spawns.
3. Check pickup reachability.
4. Check minimap bounds.

If validation fails, regenerate or repair the arena.

## Player Requirements
Each player is a hamster in a transparent rolling ball.

Player state:

```ts
interface PlayerState {
  id: 'p1' | 'p2';
  name: string;
  color: 'blue' | 'pink';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  aimX: number;
  aimY: number;
  hp: number;
  score: number;
  weaponId: WeaponId;
  hidden: boolean;
  respawnTimerMs: number;
  animation: PlayerAnimationState;
}
```

Animations:

- idle wobble
- rolling movement
- fast roll / speed boost
- fire recoil
- hit bounce
- respawn pop-in
- hidden shimmer
- victory bounce

## Weapons
Keep all weapons harmless and silly.

Implement three baseline weapons:

1. **Bubble Popper**
   - Fast light projectile.
   - Can ricochet once or twice.
   - Low impact, high readability.

2. **Jam Splat**
   - Slower projectile.
   - Leaves temporary sticky splat.
   - Splat may slow players briefly.

3. **Crumb Mine**
   - Dropped behind the player.
   - Arms after a short delay.
   - Pops into crumbs/bubbles when triggered.

Every weapon needs:

- pickup icon
- equipped HUD icon
- projectile sprite or geometric fallback
- impact animation
- sound hook placeholder
- cooldown data
- network event representation

## Minimap Requirements
The minimap is central to the game identity.

It must show:

- full arena layout
- player positions
- current viewport rectangles
- pickups
- hiding zones, optionally simplified
- ping/alert markers for recent events

The minimap must make it obvious that the arena is larger than the visible split-screen viewports.

Use simplified shapes, not full-detail sprites.

## Sprite Atlas Requirements
Load atlas JSON at startup through `SpriteAtlasService`.

Expected sprite entry shape:

```ts
interface SpriteAtlasEntry {
  id: string;
  description?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
```

The service should provide:

```ts
get(id: string): SpriteAtlasEntry;
has(id: string): boolean;
draw(ctx: CanvasRenderingContext2D, id: string, dx: number, dy: number, options?: DrawSpriteOptions): void;
```

Support:

- source scaling
- destination scaling
- opacity
- horizontal flip
- nine-slice drawing for panels
- fallback colored rectangles when a sprite ID is missing

Never hardcode sprite coordinates throughout the app. Only atlas IDs may be referenced by game/UI code.

## UI Implementation Requirements
Use sprite-based shared UI components where possible:

- `<app-sprite-button>`
- `<app-sprite-panel>`
- `<app-sprite-icon>`
- `<app-dialog>`
- `<app-number-font>`

Buttons must support:

- default
- hover
- focus
- pressed
- disabled
- selected

All menus must be usable with mouse and keyboard.

## Animation Requirements
Add animation in layers:

1. UI hover/focus pulses.
2. Hamster idle/roll/fire/hit animations.
3. Projectile trails and impacts.
4. Pickup bobbing and sparkle effects.
5. Minimap pings.
6. Menu background motion.
7. Victory/round-end animation.

Keep animations data-driven where practical:

```ts
interface AnimationClip {
  id: string;
  frames: string[];
  fps: number;
  loop: boolean;
}
```

Use sprite IDs, not raw coordinates, for animation frames.

## Audio Hooks
Do not block gameplay work on final audio assets. Add an `AudioService` with named hooks:

- ui_click
- ui_back
- pickup
- fire_bubble
- fire_jam
- drop_crumb
- splat
- bump
- score
- round_start
- round_end

Use silent no-op fallback until actual sounds are added.

## Settings
Implement settings storage in localStorage:

- master volume
- music volume
- effects volume
- fullscreen preference
- screen shake on/off
- reduced motion on/off
- player name
- preferred color
- input bindings

Respect reduced motion in UI and game effects.

## Testing Requirements
Add tests for pure systems first.

Minimum tests:

- arena generation does not spawn players inside obstacles
- spawn zones are connected
- pickups are reachable
- collision prevents passing through obstacles
- weapon cooldowns work
- projectiles expire correctly
- jam splat applies slow effect
- crumb mine arms after delay
- atlas lookup returns expected coordinates
- missing sprite IDs use fallback behavior
- WebRTC message validation rejects malformed messages

Use Playwright or Cypress for end-to-end smoke tests:

- start menu loads
- local game starts
- both players can move
- minimap renders
- pickup changes weapon
- pause menu opens and closes

## Performance Requirements
Target smooth gameplay on mid-range laptops.

- Avoid Angular change detection inside the render loop.
- Run the game loop outside Angular zone if needed.
- Batch draw calls where practical.
- Cache static arena layers to an offscreen canvas.
- Avoid per-frame allocation in hot paths.
- Keep network snapshots compact.

## Accessibility Requirements
Even though this is a game, basic accessibility matters.

- Menus must be keyboard navigable.
- Focus states must be visible.
- Avoid relying only on color; use icon shapes too.
- Provide reduced motion mode.
- Provide readable text contrast.
- Allow remapping controls eventually.

## Coding Standards
- Use strict TypeScript.
- Prefer small pure functions for systems.
- Use explicit interfaces for all game state.
- Avoid `any` unless there is a documented reason.
- Keep rendering separate from simulation.
- Keep networking separate from simulation.
- Avoid hidden global mutable state except inside controlled services.
- Document coordinate systems and units.

## Definition of Done for First Playable
A first playable version is complete when:

- Angular app builds cleanly.
- Start menu works.
- Local split-screen match starts.
- Generated arena is valid and larger than either viewport.
- Two hamsterball players can move, hide, collect weapons, fire, score, and respawn.
- Center minimap shows arena, players, and viewport rectangles.
- HUD uses spritesheet/atlas assets.
- At least three weapons are implemented.
- Basic animations exist for movement, firing, pickups, and impacts.
- Manual WebRTC connection can sync a two-player match in two browser windows.

## Definition of Done for Multiplayer Beta
A multiplayer beta is complete when:

- Host/join flow exists from the start menu.
- Signaling server replaces manual copy/paste for normal use.
- Host-authoritative state is implemented.
- Guest input is sent as commands, not full state mutation.
- Snapshots are compact and typed.
- Reconnection failure is handled gracefully.
- Lobby ready state works.
- Round start/end is synchronized.
- Basic latency indicator is visible.

## Implementation Order
Follow this order unless the user explicitly changes priorities:

1. Scaffold Angular project structure.
2. Add asset loading and `SpriteAtlasService`.
3. Recreate start menu with sprite UI.
4. Port prototype game state into typed models and systems.
5. Implement canvas renderer and split-screen camera.
6. Implement arena generation with validation.
7. Implement players, collision, weapons, pickups, scoring.
8. Implement HUD and center minimap using sprites.
9. Add animation system and effects.
10. Add local mode polish.
11. Add WebRTC service with manual signaling.
12. Add lobby and automated signaling server.
13. Add tests, performance pass, accessibility pass.
14. Add final juice: particles, sound hooks, transitions, victory flow.

## Non-Goals for the First Pass
Do not spend early time on:

- account systems
- ranked matchmaking
- cosmetics shop
- mobile controls
- complex AI opponents
- procedural story mode
- full asset pipeline tooling
- online persistence

These can come later after the core game loop is fun.

## Important Gotchas
- The original prototype had a spawn-inside-obstacle bug. Always validate spawns.
- Do not trust generated terrain until connectivity checks pass.
- Do not hardcode sprite coordinates in components.
- Do not let the guest client authoritatively decide hits or score.
- Do not tie simulation correctness to rendering frame rate.
- Do not make the minimap decorative; it is core gameplay.
- Do not overcomplicate networking before local gameplay feels good.

## Tone and Feel
The game should feel like:

> Two tiny fluffy chaos-goblins in hamsterballs are stalking each other through a giant human home, armed with bubbles, jam, and crumbs, while a surprisingly slick arcade UI pretends this is a serious esport.

That is the target. Build toward that.
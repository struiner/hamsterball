# Local WebSocket Gameplay Host

This development-only vertical slice runs authoritative room simulation outside
Angular. It stays separate from WebRTC signaling and does not replace WebRTC or
Mock Host Demo.

## Start

From `v1`:

```bash
npm run start:gameplay-host
npm start
```

The endpoint defaults to `ws://localhost:8788/gameplay`. Configuration uses the
`GAMEPLAY_PORT`, `GAMEPLAY_TICK_RATE_HZ`, `GAMEPLAY_SNAPSHOT_RATE_HZ`,
`GAMEPLAY_MAX_ROOMS`, `GAMEPLAY_MAX_PLAYERS_PER_ROOM`,
`GAMEPLAY_ROOM_IDLE_TIMEOUT_MS`, `GAMEPLAY_INPUT_RATE_LIMIT`, and
`GAMEPLAY_MAX_MESSAGE_BYTES` environment variables.

## Two-tab test

1. Open the game in two browser tabs.
2. In tab one choose **WebSocket Hosted Demo**, then **Create Room**.
3. Press F3 and copy the `HBB-XXXX` room code.
4. In tab two choose **WebSocket Hosted Demo**, select **Join Room**, enter the
   code, and join.
5. Move with WASD and fire with Space. Both tabs receive the same authoritative
   roster and positions.

For verticality, roll into the central elevated rectangle in the hosted arena.
F3 shows the local `zLevel`; snapshots change from level 0 to 1.

## Current vertical-slice limits

- The server uses a deterministic collision/ramp layout while the client draws
  its local generated household map. Shared map serialization is the next step
  needed for exact visual/server collision parity.
- Movement, collision, z-level ramps, basic projectiles, room lifecycle,
  validation, rate limiting, and snapshots are authoritative.
- Pickups, damage, score resolution, natural falls, reconciliation, and
  reconnect are reserved in the protocol but not yet simulated.
- Rooms are in-memory in one local process; there is no persistence.

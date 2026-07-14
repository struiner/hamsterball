# Hamster Ball Battle signaling server

The server only creates rooms and relays WebRTC negotiation. It never receives gameplay snapshots or maps.

## Local use

```bash
npm install
npm run signaling
```

Defaults to `ws://localhost:8787` and permits Angular development origins. Run `npm run test:signaling` for its integration smoke suite.

## Configuration

| Variable | Default |
| --- | --- |
| `PORT` | `8787` |
| `ALLOWED_ORIGINS` | `http://localhost:4200,http://127.0.0.1:4200` |
| `ROOM_TTL_MS` | `1800000` |
| `EMPTY_ROOM_TTL_MS` | `60000` |
| `MAX_ROOMS` | `1000` |
| `MAX_ROOMS_PER_IP` | `10` |
| `MAX_MESSAGE_BYTES` | `262144` |
| `MAX_MESSAGES_PER_MINUTE` | `120` |
| `ROOM_CODE_LENGTH` | `4` |

Set `ALLOWED_ORIGINS` to the exact HTTPS application origins in production. `*` is supported for temporary diagnostics but is not recommended.

The logs contain room codes, socket IDs, IP addresses, and event types. SDP and ICE payload contents are deliberately excluded.

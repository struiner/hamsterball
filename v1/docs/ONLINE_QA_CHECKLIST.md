# Online two-browser QA checklist

Record browser versions, network type, room code, diagnostics report, and outcome. Do not record SDP.

## Localhost

- Host creates a room; guest joins using its code.
- Map hash verifies and both players become ready.
- Match starts; guest movement reaches host and host snapshots reach guest.
- Pickups, combat, score, pause/resume, victory, and rematch synchronize.
- Closing either tab pauses the remaining match and shows connection lost.
- Retry and manual fallback remain reachable from the lobby.

## LAN

- Test two physical devices on the same network.
- Verify room creation/join, match start, latency display, and disconnect handling.
- Confirm host firewall does not expose the internal signaling port directly.

## Production HTTPS/WSS

- App loads without mixed-content errors over HTTPS.
- Signaling connects over WSS and rejects an unapproved Origin.
- Room creation/join and WebRTC connection complete.
- Test a restrictive network and verify a `relay` candidate using TURN where possible.
- Killing signaling after the data channel opens does not interrupt gameplay.
- Closing a peer triggers the connection-lost state.

## Browser combinations

- Chrome ↔ Chrome
- Chrome ↔ Edge
- Chrome ↔ Firefox
- Normal window ↔ incognito window

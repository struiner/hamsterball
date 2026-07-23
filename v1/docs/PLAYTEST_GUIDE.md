# Public playtest guide

## Local match

Start a procedural, premade, and custom map. Verify both players move/fire, pickups change weapons, hiding works, the minimap tracks viewports, scoring/respawn works, and pause/rematch/return behave sensibly. Toggle F3 and record FPS during busy combat.

## Online match

Follow `ONLINE_QA_CHECKLIST.md`. Verify room-code and manual flows, ready/map hash status, host authority, latency, pause/rematch, and connection-loss handling. Copy diagnostics when reporting networking issues; never submit SDP or TURN credentials.

## Editor

Create a map, paint floors, place/rotate/move furniture, edit collision, add both spawns and all three weapon pickups, undo/redo, validate, save/load, export/import, and test play. Confirm returning from test play restores the editor.

## Feedback to collect

- Was the menu and first-run guide understandable?
- Were players, projectiles, hiding, pickups, and minimap readable?
- Did movement and weapons feel responsive and fair?
- What FPS and latency did F3/diagnostics show?
- Which map or seed was used?
- Browser, OS, input method, and reproducible steps.

Bug reports should include expected versus actual behavior, reproduction steps, screenshots/video where useful, and the safe copied diagnostics report.

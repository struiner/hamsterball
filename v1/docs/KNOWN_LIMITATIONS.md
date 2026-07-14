# Known limitations

- Interrupted matches are not restored after refresh or full peer reconnection.
- WebRTC currently uses non-trickle ICE.
- Signaling rooms are in-memory and do not span multiple server instances.
- TURN is required on some restrictive networks and must be deployed separately.
- Current audio and portions of the art are generated/placeholders awaiting final production and licensing review.
- There are no mobile/touch gameplay controls.
- There is no matchmaking, account system, ranked play, or persistence service.
- Manual SDP signaling is intended as a development/failure fallback.
- The editor has a single-corner collision resize handle and no collaborative editing.

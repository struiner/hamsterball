# Online deployment

Production requires an HTTPS game page and WSS signaling endpoint. WebRTC remains peer-to-peer after negotiation.

## Signaling service

Install production dependencies and run the server under a process supervisor:

```bash
ALLOWED_ORIGINS=https://game.example PORT=8787 npm run signaling
```

Only the reverse proxy needs public ingress. Keep port 8787 firewalled to localhost or the proxy network. Restrict `ALLOWED_ORIGINS`; configure conservative room/message limits from the server README.

Example Nginx configuration:

```nginx
location /signaling/ {
  proxy_pass http://127.0.0.1:8787/;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header Host $host;
  proxy_set_header Origin $http_origin;
  proxy_read_timeout 65s;
}
```

Terminate TLS using a trusted certificate, then configure the Angular build with `wss://game.example/signaling/`. Never put TURN credentials or SDP in public logs.

## STUN and TURN

STUN alone cannot cross every corporate or carrier-grade NAT. Deploy a TURN service such as coturn for reliable public playtests. Runtime deployments can set `globalThis.__HBB_NETWORK_CONFIG__` before Angular starts:

```html
<script>
globalThis.__HBB_NETWORK_CONFIG__ = {
  signaling: { serverUrl: 'wss://game.example/signaling/' },
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: ['turn:turn.example:3478', 'turns:turn.example:5349'], username: 'short-lived-user', credential: 'short-lived-secret' }
  ]
};
</script>
```

Use short-lived TURN credentials issued by trusted infrastructure. Invalid ICE entries are ignored safely. The current connection path intentionally uses non-trickle ICE; signaling candidate relay is reserved and validated for a later opt-in.

## Failure fallback

If signaling is unavailable, players can select Advanced / Manual and exchange the SDP offer and answer out-of-band. This does not remove the need for working STUN/TURN connectivity.

# Hamster Ball Battle

A polished top-down browser arena game about two hamsters rolling through a giant home with bubbles, jam, and crumbs. It supports local split-screen, host-authoritative peer-to-peer online play, generated and authored maps, and an in-browser map editor.

## Run locally

```bash
npm install
npm start
```

For room-code online play, run this in another terminal:

```bash
npm run signaling
```

Open `http://localhost:4200`. Local controls are WASD + Space for Nibbles and Arrow keys + Enter for Pickles. Online hosts select a map and create a room code; guests enter that code. Manual SDP remains under Advanced.

Choose **Map Editor** to create, validate, save, import/export, and test custom maps. Help & Controls contains the complete editor shortcut reference.

## Verification

```bash
npm run build
npx tsc -p tsconfig.spec.json --noEmit
npm test -- --watch=false --browsers=ChromeHeadless
npm run test:signaling
```

See [Playtest Guide](docs/PLAYTEST_GUIDE.md), [Known Limitations](docs/KNOWN_LIMITATIONS.md), and [Online Deployment](docs/ONLINE_DEPLOYMENT.md).

# Coin Forge (portal edition)

> **Click. Compound. Transcend.**

An incremental clicker with five reset layers, rebirth challenges and achievements.
This branch is a static, client-only build for game portals: no accounts, no server and
no external requests. The account-based version lives on `main`.

## Develop

```bash
cd clicker/frontend
npm install
npm start      # development server on http://localhost:4200
npm test
npm run build  # static output in dist/my-angular-app/browser
```

Any static file server can host the build, under any path:

```bash
npx serve dist/my-angular-app/browser
```

## Saves

Progress is stored in `localStorage` under `coinforge.save.v1` as
`{ schemaVersion, updatedAt, payload }`. It is saved every 10 seconds and when the page is
hidden or closed. Offline earnings are paid on load, capped at 24 hours. An unreadable save
is copied to `coinforge.save.corrupt` and the game starts fresh.

The settings button (top right) exports and imports the save, mutes sound, reduces motion
and performs a hard reset.

## Known issues

See [docs/issues/big-numbers.md](docs/issues/big-numbers.md).

The `clicker/backend` folder belongs to the account-based version and is not used here.

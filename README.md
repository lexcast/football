# Football cards

![CI DEPLOY](https://github.com/lexcast/football/workflows/CI%20DEPLOY/badge.svg)

See in action [here](https://lexcast.github.io/football/).

![example](https://user-images.githubusercontent.com/10590799/82995582-65992680-9fc9-11ea-9cd4-93e6533eb6f1.png)

**NOTE: I DO NOT OWN ANY IMAGE ON THIS REPOSITORY**

## Stack

React 19, Vite, Tailwind CSS 4, Vitest + Testing Library. Requires Node 22+.

## Scripts

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm install`     | Install dependencies                          |
| `npm run dev`     | Dev server at http://localhost:5173/football/ |
| `npm run build`   | Production build into `dist/`                 |
| `npm run preview` | Serve the production build                    |
| `npm test`        | Tests in watch mode (`npm run test:run` once) |
| `npm run lint`    | ESLint                                        |
| `npm run format`  | Prettier                                      |

## Adding a player

1. Add the player to `src/data/players.json` (and any new club to `src/data/clubs.json`).
2. Add one photo per team in `public/images/players/<id>/<team>.png`, plus `retired.png`
   if retired, and the signature in `public/images/signatures/<id>.png`
   (or set `"signature": false`).
3. Run `npm run test:run`: the data tests list any missing team, logo, photo or signature.

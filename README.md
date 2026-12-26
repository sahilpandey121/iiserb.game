# Campus Drive · Bhouri

Free, public, zero-backend browser edition of **Campus Drive • IISER Bhopal (Bhouri 2.8.0)**.

Anyone can open the site and play directly — no player key, no login, no server, no database, and no saved state. Every visit or page reload starts a brand-new game in memory (80 credits, fresh dog trust, fresh records, and default settings).

## Play locally

Requires Node.js 24 LTS and a browser with WebGL 2.

```powershell
npm ci --include=dev --ignore-scripts
npm run build:secure
npm run dev
```

Open **http://127.0.0.1:4173** and play immediately. Press `Ctrl+C` to stop the local server.

## Deploy for free

This project compiles to a self-contained static `dist/` folder with relative asset paths, so it works on both root domains and subpath URLs.

### GitHub Pages (recommended)
1. Push this repository to GitHub (branch `main`).
2. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The included workflow (`.github/workflows/pages.yml`) automatically builds, checks, and deploys `dist/` on every push to `main`.

### Vercel (static)
Import the repository into Vercel with no environment variables required. `vercel.json` builds and serves `dist/` as a static site.

## Controls

- Drive: `W/A/S/D` or arrow keys, `Shift` boost, `Space` handbrake/drift, `Q` gear
- Exit / enter / climb: `F` (press `FLYOVERME` on foot to toggle flight)
- Camera / map / lighting: `C`, `V`, `G`, `M`, `B`, `L`, `U`, `J`, `H`
- Radio: `[` previous, `]` next, `\` pause/resume (or tap `♫` in play)
- Campus Life: `E` interact, `X` whistle, `Z` end activity, `Space` shoot during practice
- Pause / recover: `Esc` / hold `R`

## Scripts

| Command | Description |
| --- | --- |
| `npm run build` | Build and verify the static `dist/` bundle |
| `npm run build:secure` | Build `dist/` and run asset checks + unit tests |
| `npm test` | Run `check.mjs` and `tests/client.test.mjs` |
| `npm run dev` | Build and serve `dist/` locally on `http://127.0.0.1:4173` |
| `npm run browser` | Run the headless Chrome smoke test against `dist/` |
| `npm run repo:check` | Verify staged files contain no secrets or unwanted folders |

## Credits

- Made by Sahil Pandey · 4th year EECS
- Special thanks to Sankul Rahate and Akshay Murmu
- Map data © OpenStreetMap contributors · ODbL 1.0

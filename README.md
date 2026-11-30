# CougarCalc.com

Marketing site + free-tool host for **CougarCalc**.

- **Domain:** `cougarcalc.com` (acquired; DNS later)
- **Stack:** Vite + React + TypeScript → Cloudflare Workers (same pattern as MemoryMap)
- **Status:** Scaffold / design-pack landed. Real homepage + calc port not started.

## Quick start

```bash
npm install
npm run dev
```

Build / deploy:

```bash
npm run build
npm run deploy   # requires Cloudflare auth + wrangler
```

## Design pack (from Grokbot)

| Path | Role |
| --- | --- |
| [docs/CURSOR-KICKOFF.md](docs/CURSOR-KICKOFF.md) | Build brief |
| [docs/TOKENS.md](docs/TOKENS.md) | Token source |
| [src/styles/tokens.css](src/styles/tokens.css) | Applied tokens |
| [docs/BRIEF-home-2026-09-09.md](docs/BRIEF-home-2026-09-09.md) | Home brief |
| [docs/preview/](docs/preview/) | HTML mock reference |
| [public/apps/](public/apps/) | App screenshots |

## Routes

- `/` PodParlor (coming soon) and a link to the free tools
- `/apps`, `/apps/the-strip`, `/apps/the-decks`, `/apps/the-cut`, `/apps/the-roof`
- `/tools`, `/audio-live-sound/*`, `/guitar-building/*`
- `/guitar-building/visualizer` — free in-browser 3D electric guitar spike (Three.js)
- `/about`, `/buy` (waitlist only)

## PodParlor

Coming soon. Native macOS 14+ apps for Apple Silicon that run locally on your Mac. The Lounge is the hub. The rooms are TheStrip, TheDecks, TheCut, and TheRoof. TheValet is the Lounge’s project file list.

Nothing on these pages is for sale. Join the list with `mailto:hello@cougarcalc.com` (subject `PodParlor waitlist`). `src/lib/paddle.ts` is unchanged and is not called from these pages.

## Free tools

See [docs/FREE-TOOLS.md](docs/FREE-TOOLS.md). Needs Grokbot Calc pack handoff before real calculators land.

## Next build pass

1. PodParlor stays coming soon until it is actually for sale.
2. Do not add prices or checkout to the PodParlor pages.
3. Connect free-tools pack under locked path prefixes.
4. Staging deploy, then DNS when green-lit.

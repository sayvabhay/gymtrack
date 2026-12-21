# GymTrack

Offline-first workout and fat-loss tracker (PWA). Vite + React + TypeScript, data in IndexedDB (Dexie). No backend, no login.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview   # production build with service worker
```

`npm run icons` regenerates the PNG icons from `public/icon.svg` (needs Playwright).

## Deploy to GitHub Pages

1. Push this repo to GitHub on the `main` branch.
2. The workflow publishes the built app to the `gh-pages` branch; GitHub enables Pages for it automatically.
3. Every push to `main` rebuilds and republishes.
   The site is at `https://<your-username>.github.io/<repo-name>/`.

## Install on your phone

- **iPhone:** open the URL in **Safari** → Share → **Add to Home Screen**.
- **Android:** open in **Chrome** → ⋮ → **Install app**.

Open it once with internet; after that it works fully offline.

## Credits

Exercise photos and step-by-step instructions come from [free-exercise-db](https://github.com/yuhonas/free-exercise-db), which is in the public domain (Unlicense). The "Watch form videos" button opens a YouTube search, so it needs internet. Everything else works offline.

## Backups

All data lives only on the phone. Use **Plan → Export backup** regularly and keep the JSON in Drive/iCloud.
**Import backup** replaces everything on the device with the file's contents.

## Layout

```
src/
  db.ts            Dexie schema + types (routines, sessions, weights, steps, food, settings)
  seed.ts          default routines, 4/5-day schedules, settings, quick foods, sample day
  content/         exercise library (cues, steps) and Indian meal plan
  lib/workout.ts   prefill from last session, progression hint, volume
  lib/weight.ts    7-day average, goal line, weekly check-in rules
  lib/backup.ts    JSON export/import
  screens/         Today, Workouts (+ editor), Session (workout mode), Progress, Food, Plan
  components/      TabBar, SVG LineChart, UI bits
```

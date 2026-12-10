# LiftLog

A workout tracker that installs to your phone's home screen. It's a static web app: `index.html` loads the bundled `app.js`, and `sw.js` keeps it working offline.

## Editing the app

The readable source is in `src/`. `app.js` is a build output, so don't edit it by hand. Change `src/`, then rebuild:

```sh
npm install      # first time only
npm run build    # writes app.js
```

Commit `app.js` along with your `src/` changes, since the site serves `app.js` directly.

`npm run watch` rebuilds on every save. `npm run format` tidies the source with Prettier.

## Where things live

| Path | What's there |
| --- | --- |
| `src/main.jsx` | Entry point: storage shim and render |
| `src/App.jsx` | App shell: users, sync, navigation |
| `src/screens/` | One folder per tab (`exercises`, `medals`, `today`, `log`, `me`), plus `settings` (opened from Me) and the `exercise` and `day` pages |
| `src/lib/router.js` | Page addresses (`#/exercises`, `#/settings/routines`, `#/exercise/leg-press`, `#/routine/push`, `#/log/2026-12-08`) |
| `src/components/` | Shared pieces (weight badge, chips, inputs, error boundary) |
| `src/logic/` | Training logic: progression, deloads, medals, achievements, runs, fatigue, state loading |
| `src/sync/` | GitHub sync and merging |
| `src/data/` | Exercise library, achievements list, seed log, app icons, body map paths |
| `src/styles/` | CSS and color palettes |
| `src/ui/` | Small chart and icon components |
| `src/constants.js` | App version, storage keys, muscle list, medal tiers |

The source was recovered from the compiled `app.js` (v0.72). Top-level names, props and file layout are readable. Local variables inside functions still have short names in places, and get renamed as code is worked on.

# Deployment guide

How to get the Voltis Conjoint Simulator in front of 40–50 students for class.

## Architecture recap

The app is a **static single-page React app** — no backend, no database, no
server-side session state. Every student's session is isolated in their own
browser. That means 50 students is indistinguishable from 1 student to the
hosting layer.

## One-time setup (day before class)

### Option A: Vercel (recommended)

1. Push this repo to GitHub (a private repo is fine).
2. Go to [vercel.com/new](https://vercel.com/new), import the repo.
3. Configure project:
   - **Root directory**: `teaching/conjoint_simulation/voltedge-simulator`
   - **Framework preset**: Vite (auto-detected)
   - **Build command**: `npm run build` (default)
   - **Output directory**: `dist` (default)
4. Deploy. You'll get a URL like `https://voltis-simulator.vercel.app`.
5. Click **Promote to Production** on the deployment you intend to use in class.
6. Share the URL with students (email, Slack, class page).

### Option B: Cloudflare Pages

1. Push to GitHub as above.
2. [pages.cloudflare.com](https://pages.cloudflare.com) → Create project → Connect to GitHub.
3. Set build settings:
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `teaching/conjoint_simulation/voltedge-simulator`
4. Deploy. Share the `*.pages.dev` URL.

### Option C: Netlify

Same pattern — point at the `voltedge-simulator` subdirectory, build command
`npm run build`, output `dist`.

## Pre-class checklist

Run through this the evening before class:

```bash
# 1. Regenerate the dataset if you've tweaked anything
python3 scripts/generate_dataset.py

# 2. Verify the three Goal 1 optima are still distinct
node scripts/verify_optima.mjs

# 3. Re-run the engine smoke (expected numbers in the teaching note)
node scripts/smoke_engine.mjs

# 4. Clean build
cd voltedge-simulator
npm run build
```

Then in a fresh incognito browser tab at the production URL:

1. Open the deployed URL. Task Guide loads.
2. **Goal 1**: drag sliders, segment bars update, save 3 candidates.
3. **Goal 2**: compare candidates, pick one.
4. **Goal 3**: incumbent shown, new product editable, cannibalization + incremental profit update live.
5. **Goal 4**: banner shows, charging toggle appears, dataset switches (Partworths tab shows an extra "Ultra-fast charging" option).
6. Reload the page — saved candidates and chosen strategy persist.
7. Click "Reset exercise" in Task Guide — everything clears.
8. Test on at least one other viewport (1280×720 minimum).

## Class-day tips

- If the deployment URL has changed (re-deploys can issue new previews), **Promote to Production** in Vercel or pin the URL before class starts.
- If you need last-minute data changes, re-run the generator and redeploy; the instructor answer keys in `teaching_note.md` may need a refresh — see `CLAUDE.md` for the sync contract.
- Students' saved candidates live in their own browser's localStorage. If a student accidentally clears their browser, they can just save new candidates and continue.
- There is no "instructor view" — the instructor uses `teaching_note.md` plus the same simulator students use.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| "Saved candidates disappear on reload" for one student | Browser has localStorage disabled or in private mode | App falls back to in-memory; works within session but won't survive reload. Student can continue normally. |
| Build fails in Vercel | Wrong root directory | Set root to `teaching/conjoint_simulation/voltedge-simulator`, not the repo root |
| Fonts look generic | DM Sans failed to load from Google Fonts | App degrades gracefully to system-ui; no action needed |
| A tab is blank with a red error box | Bug in that view | The ErrorBoundary isolated the crash; other tabs still work. Click "Retry" or switch tabs. Report the error text. |

## Bundle + performance

- Current production bundle: ~185 KB gzipped.
- First paint: < 1 second on a typical laptop over campus Wi-Fi.
- No external API calls at runtime. The 100-consumer dataset is embedded in
  the JS bundle.

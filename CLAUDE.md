# Voltis Conjoint Simulation — project-level instructions

This file is loaded automatically whenever Claude Code runs in this directory
or any subdirectory. It encodes durable rules for this project.

## Punctuation: no em-dashes or en-dashes

Do not use em-dashes (Unicode U+2014) or en-dashes (U+2013) anywhere in text
written for this project. This applies to teaching notes, code comments, UI
strings, commit messages, PR descriptions, and any other prose. Use regular
ASCII hyphens, commas, parentheses, colons, or separate sentences instead.
If a user phrase uses an em-dash or en-dash, convert it when incorporating.

## Code to teaching-note sync (critical)

The instructor relies on `teaching_note.md` in this folder for classroom
answer keys. Students see only the app. If the code and the note drift, class
discussion breaks.

**Any change to the simulator's behavior, dataset, or classroom framing MUST
be accompanied by a matching update to `teaching_note.md` in the same change.**

### What triggers a teaching-note update

Update `teaching_note.md` if a change touches any of the following:

1. **Dataset** — segment definitions, segment counts, mean partworths,
   noise, price sensitivity, competitor specs, incumbent Voltis One spec,
   manufacturing costs, market size, charging partworths.
2. **Engine** — how utility is computed, how shares are computed, how
   profit / cannibalization / incremental profit are computed, or how
   datasets are switched.
3. **Goals** — the 4-goal structure, what each goal unlocks/hides, the
   suggested instructor framing, the saved-candidate flow.
4. **UI elements the note explicitly references** — the goal dropdown on
   Task Guide, the "Save as candidate" flow, the Goal 3 KPIs
   (company share, company profit, cannibalization, incremental profit),
   the Goal 4 banner and charging toggle.
5. **Scripts** — the generator (`scripts/generate_dataset.py`), the
   verifier (`scripts/verify_optima.mjs`), the smoke test
   (`scripts/smoke_engine.mjs`), or the Goal 1 scenario workbook generator
   (`scripts/generate_goal1_scenarios.py`).

### Goal 1 answer-key workbook

The file `goal1_scenarios.xlsx` in this folder is a pre-computed table of
every Goal 1 design (3 speeds x 3 batteries x 3 weights x 29 prices = 783
rows) with market share, profit, units, and segment-level shares. The
three optima (max share, max profit, max Core share) are color-highlighted.
The instructor uses it as a hand-verifiable answer key. It MUST be
regenerated whenever anything that affects Goal 1 numbers changes: segment
counts, partworths, competitor specs or prices, manufacturing costs, or
the logit scale parameter. Regenerate with:

```
python3 scripts/generate_goal1_scenarios.py
```

### How to update the note

1. Read `teaching_note.md`. Find the sections affected by the code change.
   The structural map is:
   - **"The company story" → segments, products, manufacturing costs** —
     mirrors `scripts/generate_dataset.py` (SEGMENTS, SEGMENT_MEANS,
     COMPETITORS, INCUMBENT_VOLTIS, MANUFACTURING_COSTS) and
     `voltedge-simulator/src/data/constants.js` (SEGMENT_NAMES).
   - **"Goal 1 — Recommended answer keys"** — numeric values come from
     `scripts/smoke_engine.mjs`. Re-run it after any dataset change and
     update the table.
   - **"Goal 3 — Recommended scenarios"** — table of profit and
     cannibalization numbers also from `smoke_engine.mjs`.
   - **"Goal 4 — Charging partworths" and "Recommended scenarios"** —
     charging partworths come from `CHARGING_ULTRA_MEANS` in the generator;
     profit numbers from `smoke_engine.mjs` Goal-4 section.
   - **"How it appears in the simulator" (each goal)** — mirrors the per-goal
     UI in `voltedge-simulator/src/components/simulator/SimulatorScreen.jsx`
     and the `GOALS` array in `voltedge-simulator/src/data/constants.js`.
2. Re-run the generator, verifier, and both workbook exporters after any
   dataset, partworth, competitor, cost, or logit-scale change:
   ```
   python3 scripts/generate_dataset.py
   node scripts/verify_optima.mjs
   node scripts/smoke_engine.mjs
   python3 scripts/generate_goal1_scenarios.py
   python3 scripts/export_conjoint_data_xlsx.py
   ```
   - `goal1_scenarios.xlsx` is the Goal 1 answer-key workbook (all 783
     designs with the three optima color-highlighted). Instructor-only.
   - `conjoint_data_escooters.xlsx` is the student-facing workbook with
     both raw survey datasets (500 respondents each), segment means,
     products in market, manufacturing costs, attribute levels, and a
     methodology page. Used in class to walk students through the raw
     conjoint data before revealing the simulator.

   Both files MUST stay in sync with the shipped dataset; rerun the
   scripts any time the numbers might have moved.
3. Paste the new numbers into the note. Update any surrounding prose that
   reasons about the numbers (e.g., "a 5% cannibalization rate" must match
   the regenerated data).
4. In the final summary/PR description, state explicitly either:
   - "Updated teaching_note.md sections: X, Y, Z" — with specifics, or
   - "No teaching-note update required because: [reason]" — e.g.,
     "only cosmetic / internal refactor; nothing the note references changed."

### Always recompile the PDF

Whenever `teaching_note.md` is updated, **also recompile `teaching_note.pdf`**
in the same change. The instructor reads the note as a PDF in class; a stale
PDF defeats the point of keeping the Markdown in sync.

Compile with:

```
cd /Users/ilyamorozov/Desktop/claude/claudetest/teaching/conjoint_simulation
pandoc teaching_note.md -o teaching_note.pdf \
  --pdf-engine=xelatex \
  -V geometry:margin=1in \
  -V mainfont="Arial" \
  -V fontsize=11pt \
  --toc --toc-depth=2
```

Use `Arial` (not `Helvetica`) — macOS Helvetica Bold lacks the Unicode arrow
glyph (→) that the note uses in tables, causing missing-character warnings.
Arial covers those glyphs.

After running, verify the PDF exists and has a reasonable page count
(`pdfinfo teaching_note.pdf | grep Pages`). If pandoc or xelatex is missing,
install them (`brew install pandoc` and the MacTeX distribution) rather than
skipping this step.

### What does NOT require a note update

- Pure UI polish (colors, spacing, typography) that doesn't change what the
  note references.
- Internal refactoring of React components that preserves behavior.
- Bundle-size improvements, performance tweaks, error handling.
- Changes to scripts like `verify_optima.mjs` that don't change the produced
  data.

But if any doubt: read the note section the change could plausibly touch
and decide with the text in hand, not from memory.

## Deployment posture

- The app is a **static single-page React app** — no backend.
- Target deployments: Vercel, Cloudflare Pages, or Netlify. All work fine
  for ~50 concurrent students during a class session.
- The dataset is **compiled into the bundle** as JSON; there are no runtime
  data fetches.
- localStorage is **safe-wrapped** (see `voltedge-simulator/src/utils/safeStorage.js`)
  — corrupt or disabled localStorage should never crash the app.
- Each tab is wrapped in an **ErrorBoundary** so a bug in one view doesn't
  take down the whole simulator.
- Keep the production bundle gzipped under ~250 KB; current build is ~185 KB.
  If a change pushes the bundle significantly higher, consider code-splitting
  rather than shipping the bloat to students.

## Dataset generation is authoritative

- The JSON files at `voltedge-simulator/src/data/voltedge_conjoint_v2.json`
  and `voltedge-simulator/src/data/voltedge_conjoint_v2_charging.json`
  are produced by `scripts/generate_dataset.py` with `RANDOM_SEED = 42`.
- Never hand-edit those JSON files. Change the generator and re-run it.
- The noise level (`NOISE_SIGMA = 0.5`) means small individual deviations
  from segment means are expected; this is pedagogically desirable (shows
  within-segment variation in the Partworths scatter plot).

## Three optima must remain distinct

`scripts/verify_optima.mjs` grid-searches every attribute combination × the
price sweep and asserts that the Goal 1 share-max, profit-max, and
core-segment-max are distinct designs. **Run it after any dataset change.**
If it fails, the calibration is too boring for classroom use — tune segment
means or price coefficients until it passes.

## File / component map (for quick orientation)

- `voltedge-simulator/src/App.jsx` — tab routing + ErrorBoundary.
- `voltedge-simulator/src/context/SimulationContext.jsx` — goal state, saved
  candidates, chosen strategy, new-product config, dataset switcher,
  localStorage.
- `voltedge-simulator/src/engine/simulation.js` — utility + array-based
  `simulateProducts`.
- `voltedge-simulator/src/engine/portfolio.js` — `simulatePortfolio`,
  `calcCannibalization`.
- `voltedge-simulator/src/components/simulator/SimulatorScreen.jsx` —
  per-goal views (Goal1View, Goal2View, Goal3View, Goal4View).
- `voltedge-simulator/src/components/task-guide/TaskGuideScreen.jsx` — goal
  dropdown; persists to localStorage via context.
- `voltedge-simulator/src/data/constants.js` — segment names/colors, goal
  metadata, default configs, incumbent config import.
- `voltedge-simulator/src/data/dataset.js` — JSON imports and
  `consumersFor(version)` switcher.

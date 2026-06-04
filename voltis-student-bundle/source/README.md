# Voltis Conjoint Simulator (source code)

This is the source code for the Voltis e-scooter conjoint simulation you used
in class. It is a static single-page app built with React and Vite. There is
no backend and no database: the survey datasets are compiled into the app, and
everything runs in your browser.

## Just want to use it?

You do not need any of this. Open the file `Voltis-Conjoint-Simulator.html`
in the bundle (one folder up) by double-clicking it. It runs in any browser,
offline.

## Want to run the source and tinker?

You need [Node.js](https://nodejs.org) (version 20 or newer). Then, from this
`source/` folder:

```bash
npm install      # one-time: downloads dependencies
npm run dev      # starts a local dev server, prints a localhost URL to open
```

Edit any file under `src/` and the page reloads automatically.

To produce your own self-contained HTML file (like the one in the bundle):

```bash
npm run build:single
# output: dist-single/index.html  (a single double-clickable file)
```

To produce a normal multi-file build for web hosting:

```bash
npm run build    # output: dist/
```

## Where things live

- `src/engine/` -- the math: how customer utility, market shares, and profit
  are computed (`simulation.js`, `portfolio.js`).
- `src/data/` -- the conjoint survey datasets (JSON) and segment definitions.
- `src/components/` -- the screens (Task Guide, Partworths, Simulator, etc.).
- `src/context/SimulationContext.jsx` -- app state (your goal, saved
  candidates, chosen strategy), persisted to your browser's localStorage.

## How the simulation works (short version)

Each survey respondent has a set of "partworths" -- numeric preferences for
each product attribute level (speed, battery range, weight, price). For any
product you design, the app computes each respondent's utility, converts
utilities to choice probabilities with a logit model against the competitor
products, and aggregates to market shares. Multiply by market size and
per-unit margin to get profit. That is the whole engine.

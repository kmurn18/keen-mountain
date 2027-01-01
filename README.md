# Keen Mountain and RANGE

Two first-person, point-and-click escape games that share one engine.

## RANGE

A lonely ranch house in a spring thunderstorm, April 1958. Get out of the house, get the car started,
and get away down the right road. Longer and harder than Keen Mountain.

**Play:** https://kmurn18.github.io/keen-mountain/range/

Its parts are in `range/`, laid out the same way as below. `docs/RANGE-DESIGN.md` has the full puzzle
design and how to run its tests. **It contains every spoiler.**

## Keen Mountain

A snowed-in ski resort. You dozed off by the
fire in the lodge. Now everyone is gone, and the doors are buried.

**Play:** https://kmurn18.github.io/keen-mountain/

Both work on computers and phones. Progress saves in your browser. There are optional three-step hints.

## Run it locally

No build step and nothing to install. From this folder:

```bash
node tests/serve.mjs 8080
```

Then open http://127.0.0.1:8080.

## How it is put together

| Path | What it is |
|---|---|
| `js/data.js` | Every puzzle answer. Clues and locks both read from here, so change it once |
| `js/rooms/` | One file per area: models, views, clickable things |
| `js/art.js` | Drawn textures: signs, maps, papers, animals |
| `js/hints.js` | The hint text for each puzzle |
| `js/shell.js` | Items, dialogs, hints, saving and input, shared by both games |
| `js/engine.js` | Renders each fixed view, then stops until something changes |
| `js/kit.js` | Modelling helpers and draw-call merging |
| `docs/DESIGN.md` | Full puzzle design. **Contains every spoiler** |

## Tests

These need Playwright with Chromium.

```bash
node tests/play.mjs 1200x800
```

Plays the whole game with real clicks at a given window size.

```bash
node tests/monkey.mjs 7
```

Takes 60,000 random actions looking for errors, dead ends and lost items.

```bash
node tests/shots.mjs shots
```

Saves a picture of every view.

Uses [three.js](https://threejs.org) (MIT) and the Josefin Sans, Kalam, Zilla Slab, Special Elite, Caveat and Patrick Hand fonts (see `fonts/` and `range/fonts/` for licences).

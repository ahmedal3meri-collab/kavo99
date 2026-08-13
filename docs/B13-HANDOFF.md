# B13 — FINAL PLATE HANDOFF

All 30 candidates are generated and their URLs are baked into `scripts/fetch-plates.mjs`.
**You never rename a file or drag anything into a folder.** One command does the whole chain.

## The one command

```bash
cd kavo-web
npm install
npm run plates:fetch -- 2 1 3 1 3 2 --desktop 1 2 1 2 1 1
```

The six numbers after the command are your MOBILE picks, in order P1→P6.
The six after `--desktop` are your DESKTOP picks. Mobile has 3 candidates each, desktop has 2.

Run it with no numbers and it asks you one question per plate instead:
```bash
npm run plates:fetch
```

## What it does, in order

1. Downloads your 12 chosen masters from the generation CDN
2. Writes them into `source/plates/` under the exact production filenames
3. Runs the optimiser automatically — AVIF + WebP at every implemented width
4. Prints the byte weights

Then:
```bash
npm run build && npm run check
```

`npm run check` fails loudly if any derivative is missing, if a CDN URL survived anywhere in `src/`, or if more than one plate carries `priority`.

## Filename mapping (handled for you)

| Pick | Written to |
|---|---|
| P1 mobile / desktop | `kavo-light-cut-sealed-{mobile,desktop}-master.png` |
| P2 | `kavo-light-cut-threshold-partial-{mobile,desktop}-master.png` |
| P3 | `kavo-light-cut-installation-{mobile,desktop}-master.png` |
| P4 | `kavo-light-cut-record-{mobile,desktop}-master.png` |
| P5 | `kavo-light-cut-foundation-{mobile,desktop}-master.png` |
| P6 | `kavo-light-cut-threshold-deep-{mobile,desktop}-master.png` |

Same names as the geometric plates, so they overwrite in place. The plate register, the `<Plate>` component, the responsive widths, the focal points and the route mapping all keep working untouched.

## Recorded selections so far
- **P5 FOUNDATION → mobile candidate 3**
- P1, P2, P3, P4, P6 mobile: pending
- All six desktop: pending

## Status
**B13 stays OPEN** until you run the command and the masters are physically in `source/plates/`.
The geometric plates remain live as fallback until then — the site does not break for a second.

## If a plate is wrong
Tell me which one and what's wrong (furniture appeared, the opening glows, the concrete reads CG, wrong scale). I regenerate that plate only, and the fetcher gets a new URL for it.

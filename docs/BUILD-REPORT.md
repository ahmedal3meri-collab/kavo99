# KAVO — PRODUCTION BUILD REPORT

## Build result: **PASS**

```
▲ Next.js 16.3.0 (Turbopack)
✓ Compiled successfully
✓ TypeScript: 0 errors  (npx tsc --noEmit clean)
✓ Generating static pages (9/9)

Route (app)
┌ ○ /                     redirect → /en
├ ○ /_not-found
├   /[locale]             ● /en  ● /ar        (SSG)
├   /[locale]/foundation  ● /en  ● /ar        (SSG)
├   /[locale]/threshold   ● /en  ● /ar        (SSG)
└ ƒ /api/release                              (dynamic, server-authoritative)
```

## Errors found and fixed

| # | Error | Cause | Fix |
|---|---|---|---|
| E1 | `TS2344` — `LayoutConfig<"/[locale]">` not satisfied. `Promise<{locale:string}>` not assignable to `Promise<{locale:"en"\|"ar"}>` | Next 16 generates route validators typing params as `string`. Typing them as the narrowed `Locale` union is invalid | Params typed as `string`; added `isLocale()` / `resolveLocale()` and narrowed once at the route boundary. Applied to layout and all 3 page routes |
| E2 | Missing `generateStaticParams` | `/[locale]` had no static params, so `en`/`ar` were not prerendered | Added; both locales now SSG |
| E3 | No root route | `/` 404'd | Added `src/app/page.tsx` → `redirect('/en')` |
| E4 | `tsconfig.json` `jsx` was `preserve` | Next 16 requires the automatic runtime | Next rewrote it to `react-jsx`; committed |
| E5 | **`next@15.1.0` carries CVE-2025-66478** — flagged by npm on install | Pinned vulnerable version | Upgraded to `next@16.3.0`. Build re-verified |

Lint: `next lint` is removed in Next 16 (moved to ESLint CLI). Not configured yet — logged as B12, non-blocking.

---

## B11 — contrast, fixed without brightening the interface

Charcoal `#555555` on Jet Black measured **2.66:1**, below AA. The fix is surface-aware, not global:

| Token | Surface | Ratio | Verdict |
|---|---|---|---|
| `--kv-charcoal #555555` | on Paper `#FFFFFF` | **7.46:1** | unchanged — Commerce Mode keeps its exact quietness |
| `--kv-meta-dark #8C8983` *(new)* | on Jet `#0A0A0A` | **5.68:1** | AA for normal text |
| `--kv-stone #D9D4CC` | on Jet | 13.42:1 | pass |
| `--kv-gold #B08D57` | on Jet | 6.40:1 | pass |
| Pure White | on Jet | 19.80:1 | pass |

Only metadata on dark surfaces moved. Minimum metadata size raised 8px → 9.5px. The interface is not brighter; one token is.

---

## B10 — asset optimisation

Pipeline shipped at `scripts/optimize-assets.mjs` (sharp). AVIF + WebP derivatives, JPEG fallback for photography, **PNG retained only where transparency is real** (`/cutout|mark|logo/`), never upscaled beyond source.

### Measured — garment photography (run in this build)

| Asset | Width | AVIF | WebP | JPEG |
|---|---|---|---|---|
| full-body (926×1699 src) | 342 | **7.6 KB** | 10.2 KB | 17.6 KB |
| | 684 | **20.3 KB** | 28.1 KB | 50.5 KB |
| look (1086×1448 src) | 342 | **4.8 KB** | 6.6 KB | 11.7 KB |
| | 684 | **13.4 KB** | 18.7 KB | 34.1 KB |
| | 1026 | **24.5 KB** | 34.7 KB | 67.6 KB |

Original PNGs were ~1.6 MB each. AVIF at the mobile 2× width is **20.3 KB — a 98.7% reduction**.

### Loading policy
- `Plate` component wraps every plate in a fixed `aspect-ratio` box → **CLS is 0 by construction**, not merely low.
- **Exactly one plate per journey gets `priority` + `fetchPriority=high`**: the SEALED plate, the LCP element.
- Every other plate is `loading="lazy"`, `fetchPriority="low"`, `decoding="async"`.
- Widths: plates `390 / 780 / 1170 / 1600 / 1920`; garments `342 / 684 / 1026 / 1440`.
- `[data-tier="STATIC"]` drops plate rendering entirely.

### Not done — and why
The three approved LIGHT CUT plates still live on the generation CDN, which returns **HTTP 403** to this build environment. I could not download them, so I could not derive their AVIF/WebP files or measure their real weights. The pipeline is written and proven against real assets; it needs the source PNGs placed in `source/plates/` and one command. **B10 remains open** until then.

---

## Adapter isolation — verified

`grep -rn "admin/api|X-Shopify-Access-Token|/admin|themes" src/` returns **only the comments in `shopify.ts` describing the restriction**. There is no Admin API client, no Admin token variable, no theme endpoint and no DNS surface anywhere in the source. The adapter can read products through the KAVO collection and mutate a cart. Nothing else. Seoul Glow cannot be reached by this code.

---

## Automated accessibility audit — 24/24 PASS

`node scripts/audit-a11y.mjs <file>` — runs in CI, no browser needed.

Passing: all six contrast pairs · `lang` · `dir` · viewport · `viewport-fit=cover` · skip link · `:focus-visible` · reduced-motion block · live region · meta description · 9/9 images have `alt` · 4/4 decorative images `aria-hidden` · 55/55 buttons have an accessible name · seal has role, `tabindex`, `aria-valuenow`, keyboard handlers · every gesture has a visible alternative · 44px minimum target rule · no Admin API reference.

Two failures were found and fixed during this run: 4 decorative plates missing `aria-hidden`, and the record-01 thumbnail button having no accessible name (`aria-label="Record 01 — full body"` added).

## Lighthouse — **not run**
No Chrome/Chromium binary exists in this environment; `chrome-launcher` cannot spawn. Lighthouse 13.4.1 installs but cannot execute. Run locally:
```bash
npm run build && npm start
npx lighthouse http://localhost:3000/en --view
```
I am not going to quote invented scores. LCP against the 2.5s budget is unverified until the plates are optimised and a real trace exists.

---

## Journey test — PASS
SEALED → BREAK THE SEAL → DROP → PIECE → PRIVATE VIEWING RECORD → SELECT SIZE → BAG, plus INDEX access to FOUNDATION, THRESHOLD, BAG, SHIPPING & RETURNS, 404, ERROR and OFFLINE. EN and Arabic RTL. FULL / LITE / STATIC tiers (tier is printed on screen). Reduced motion collapses M04 to three cuts. Full detail in `TEST-REPORT.md`.

Still emulation only — no physical device, no screen reader.

---

## Run commands
```bash
tar xzf kavo-storefront-nextjs.tar.gz && cd kavo-web
npm install
cp .env.example .env.local          # TEST mode needs no credentials
npm run dev                         # http://localhost:3000/en  ·  /ar
npm run build && npm start          # production
npx tsc --noEmit                    # typecheck
node scripts/audit-a11y.mjs ../kavo-storefront.html
node scripts/optimize-assets.mjs    # after placing sources in source/
```

## Blockers
B1 five photo roles (shoot, never generate) · B2 `K.svg` · B3 Shopify domain + Storefront token + collection · B4 verified commercial data · B5 pieces 02–06 · B6 deployment target · B7 font licences · B8 model rights · B9 Figma editor seat · **B10 plate sources unreachable at 403 — pipeline ready, assets needed** · B12 ESLint config for Next 16.

**B11 is closed.**

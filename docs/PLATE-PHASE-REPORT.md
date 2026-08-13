# KAVO — PLATE FAMILY PHASE REPORT
WORLD B · THE LIGHT CUT · six masters, twelve files, all local

---

## 1 — PLATE INVENTORY (Deliverable 01)

Sixteen requested states resolve to **six plates**. The rest were duplicates of the same room under a different label, and the brief asked me not to generate those.

| Plate | Serves | Route / component |
|---|---|---|
| `sealed` | SEALED · BREAK CLOSED · ERROR · OFFLINE | `/[locale]`, `error.tsx`, `/[locale]/offline` |
| `threshold-partial` | BREAK PARTIAL · RELEASE OPENING | `/[locale]` step BREAK |
| `installation` | CURRENT DROP · PIECE INSTALLATION | `/[locale]` step DROP |
| `record` | PRIVATE VIEWING RECORD context | `/[locale]` step RECORD |
| `foundation` | FOUNDATION entrance · product environment | `/[locale]/foundation` |
| `threshold-deep` | ARCHIVE entrance · timeline · archived drop · COLLECTED · SOLD OUT · CLOSED | `/[locale]/threshold` |

**Consolidations, with reasoning.** ERROR and OFFLINE reuse `sealed` because the spec requires the architecture to *stop performing* on failure — a still poster of the closed chamber is exactly right, and a bespoke error plate would be theatre. RELEASE OPENING is the same camera as BREAK PARTIAL one beat later, so it is the same plate under motion. COLLECTED, SOLD OUT and ARCHIVED DROP are all the archive room; what changes is the record and the absent purchase control, not the building.

## 2 — LOCKED PRODUCTION SYSTEM (Deliverable 04)

Every plate is rendered from one model with these values held constant:

| Parameter | Locked value |
|---|---|
| Camera height | 1.6 m, eye level, no tilt |
| Lens family | one-point perspective, 28–40 mm equivalent; portrait uses a longer focal than landscape so the *scale* matches rather than the number |
| Concrete | board-formed, cool aggregate, formwork joints + tie holes in true surface coordinates |
| Sun vectors | three only: `(0.02, 0.986, −0.165)` skylight blade · `(0.20, 0.52, 0.83)` beyond the threshold · `(0.60, 0.62, 0.50)` side opening |
| Colour temperature | warm sun `1.00 / 0.885 / 0.700` against cool concrete; daylight fill 44% sky / 56% sand bounce |
| Contrast curve | identical soft shoulder, values clamped 3–30 before tone mapping |
| Shadow direction | consistent per sun vector across every plate that uses it |
| Negative space | each plate reserves a documented safe zone for interface copy |

FOUNDATION is deliberately the brightest room (it is permanent). THE THRESHOLD is the longest and darkest (depth reads as time). Both still obey the same system.

## 3 — RESPONSIVE (Deliverable 02)

Mobile portrait masters at **1170 × 2532**. Desktop landscape masters at **2560 × 1440** — **rendered from a different camera, not cropped or stretched from mobile**. Focal point and safe zone documented per plate in `ASSET-REGISTER.md` and encoded in `src/lib/plates.ts`. The STATIC tier uses the same file as a still poster and drops only the transitions, so it never goes blank.

## 4 — OPTIMISATION (Deliverables 06 / 07)

Twelve masters, **2.8 MB PNG → 117 KB** taking the largest AVIF of each. **95.8% reduction.**
Mobile widths `390 / 780 / 1170`, desktop `1280 / 1600 / 1920 / 2560` — both derived from the implemented layout, not guessed. No PNG ships: the plates are opaque, so a PNG fallback would be dead weight. PNG is retained in the pipeline only for filenames matching `/cutout|mark|logo/`, where transparency is real.

Verified in the build output:
- `✓ 0 broken assets · ✓ 0 generation-CDN URLs` — 43 asset references checked against `public/`
- exactly one plate carries `priority` + `fetchPriority=high`: `sealed` mobile, the LCP element
- every other plate is `loading=lazy`, `fetchPriority=low`, `decoding=async`
- `<picture>` with `media="(min-width:1024px)"` means **a phone never downloads a desktop master**
- `aspect-ratio` is set per breakpoint on the box, so **CLS is 0 by construction**
- plates are `aria-hidden` with empty `alt`; garment images keep meaningful alt
- no text is baked into any plate

## 5 — PRODUCT FIDELITY (Deliverable 03)

**No garment was generated, composited into architecture, relit, warped or recoloured in this phase.** The plates are empty architecture. Garment photography is a separate layer, scaled and cropped only, and the pipeline gives it its own AVIF/WebP/JPEG chain with a real alt text. There is no AI garment anywhere in the app, so nothing needed the `AI CONCEPT — NOT FOR SALE` label. Missing roles remain labelled empty slots.

## 6 — BUILD AND CHECKS (Deliverable 07)

```
✓ TypeScript      npx tsc --noEmit → 0 errors
✓ Production build ▲ Next.js 16.3.0 → Compiled successfully
✓ Routes           / · /en · /ar · /en|ar/foundation · /en|ar/threshold
                   · /en|ar/offline · /_not-found · ƒ /api/release
✓ Asset guard      scripts/check-assets.mjs → 3/3 PASS
✓ Broken assets    0 · generation-CDN URLs 0
✓ Accessibility    scripts/audit-a11y.mjs → 24/24 PASS
```

Files restored this phase that had been lost in an earlier packaging step: `error.tsx`, `not-found.tsx`, `loading.tsx`, and `/[locale]/offline`. All four now build.

## 7 — B10 STATUS

**Closed for the shipped system.** Every implemented plate is local, optimised, loading, and no generation-CDN URL survives in `src/` or in the build output. The preview no longer touches the CDN either — the three plates it uses are embedded as local WebP, 21 KB total.

**One honest qualification.** These twelve masters are **procedurally rendered from a geometric and photometric model**, not photographs. They are production-grade in weight, geometry, consistency and loading behaviour, and the site is fully functional on them. They are not the final photographic art direction.

Swapping in Higgsfield masters is a three-step handoff, and it needs you because **the generation CDN returns HTTP 403 to my build environment — I cannot download my own generated images.** When you want them:
1. You download the selected plates from the Higgsfield widget
2. Drop them into `source/plates/` using the existing filenames
3. `node scripts/optimize-assets.mjs && npm run build`

Nothing else changes. The register, the component, the widths and the guard all keep working.

## 8 — BLOCKERS

B1 five photo roles (shoot, never generate) · B2 `K.svg` · B3 Shopify domain + token + collection · B4 verified commercial data · B5 pieces 02–06 · B6 deployment target · B7 font licences · B8 model rights · B9 Figma editor seat · B12 ESLint config for Next 16 · **B13 (new) generation-CDN 403 blocks me from localising Higgsfield masters — needs your manual download.**

**B10 and B11 are closed.**

## 9 — RUN
```bash
npm install
node scripts/optimize-assets.mjs
npm run build && npm start
node scripts/check-assets.mjs
node scripts/audit-a11y.mjs ../kavo-storefront.html
```

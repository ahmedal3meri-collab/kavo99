# KAVO — Headless Storefront

Next.js 15 · React 19 · TypeScript. Shopify is the authoritative commerce backend.
KAVO runs on its own domain with its own experience. **Seoul Glow is never touched.**

## Run
```bash
npm install
cp .env.example .env.local     # TEST mode works with no credentials
npm run dev
```

## Isolation contract
`src/lib/commerce/shopify.ts` holds Storefront read scopes plus the Cart API only.
No Admin API. No theme endpoints. No DNS. Every read is filtered through
`NEXT_PUBLIC_KAVO_COLLECTION`, so the Seoul Glow catalogue is never queried.
See `docs/SHOPIFY-CHECKLIST.md`.

## Truth rules enforced in code
- `available: null` means unknown and renders as `LIVE INVENTORY — NOT CONNECTED`.
- `COLLECTED` comes from an explicit metafield, never from quantity zero.
- Release state and the countdown come from the server (`/api/release`), never the browser clock.
- Missing photography renders as a labelled empty slot. It is never substituted.
- `TEST DATA` chip is visible on every screen while `NEXT_PUBLIC_COMMERCE_MODE!=LIVE`.

## Structure
```
src/lib/commerce/   types · mock (TEST) · shopify (LIVE) · index (switch)
src/lib/i18n/       en + written Arabic, not translation
src/lib/capability  FULL / LITE / STATIC tiers
src/components/     Seal (M04) and the rest
src/styles/tokens   design tokens — 1:1 with Figma Variables when a seat exists
docs/               MOTION.md · SHOPIFY-CHECKLIST.md · TEST-REPORT.md
```

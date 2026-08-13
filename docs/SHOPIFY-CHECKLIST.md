# SHOPIFY CONNECTION CHECKLIST
Exact steps. Nothing here modifies the Seoul Glow storefront, theme, products or navigation.

## Why this is safe
The adapter holds **Storefront API read scopes plus the Cart API only**. There is no Admin API token in this project, no theme endpoint, no `/admin` call, no DNS change. It cannot publish, unpublish, edit or delete anything. Every read is filtered through the KAVO collection handle, so Seoul Glow's catalogue is never queried and never rendered.

## 1 — Create the KAVO collection (Shopify admin, 2 min)
1. Products → Collections → **Create collection**
2. Title `KAVO DROP 001`, handle **`kavo-drop-001`**
3. Type: **Manual**
4. Do **not** add it to any Seoul Glow menu or navigation
5. Sales channels: enable **Headless / Storefront API** only. Leave the Online Store channel off so it cannot surface on the live theme.
6. Repeat once for handle `kavo-essentials` (THE FOUNDATION).

## 2 — Create a Headless / Storefront access token
1. Settings → Apps and sales channels → **Develop apps** → Create app, name it `KAVO Headless`
2. Configuration → **Storefront API** → grant only:
   `unauthenticated_read_product_listings`, `unauthenticated_read_product_inventory`,
   `unauthenticated_read_metaobjects`, `unauthenticated_write_checkouts`, `unauthenticated_read_checkouts`
3. Grant **no Admin API scopes at all**
4. Install → copy the **Storefront API access token**

## 3 — Product metafields (namespace `kavo`)
Settings → Custom data → Products → add definitions:

| Key | Type | Purpose |
|---|---|---|
| `piece_number` | single line text | `01` |
| `drop_number` | single line text | `001` |
| `origin` | single line text | `SELECTED IN SOUTH KOREA` |
| `one_of_one` | true/false | 1 OF 1 claim — requires this AND inventory logic |
| `collected` | true/false | explicit business state, never inferred from qty 0 |
| `photo_full_body` | file (media image) | record role 01 |
| `photo_front` | file | record role 02 |
| `photo_back` | file | record role 03 |
| `photo_construction` | file | record role 04 |
| `photo_fabric` | file | record role 05 |
| `photo_on_body` | file | record role 06 |

## 4 — Release state endpoint
`RELEASE_STATE_ENDPOINT` must return `Release` (see `src/lib/commerce/types.ts`) with a **server** timestamp. The countdown never uses the browser clock. Simplest path: a Shopify metaobject `release` read through a small serverless route.

## 5 — Environment
Copy `.env.example` → `.env.local`, fill `NEXT_PUBLIC_SHOPIFY_DOMAIN` and `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`, then set `NEXT_PUBLIC_COMMERCE_MODE=LIVE`.

## 6 — Verify before going live
- [ ] Seoul Glow storefront loads unchanged
- [ ] KAVO collection is NOT in any Seoul Glow menu
- [ ] KAVO products are not visible on the Seoul Glow theme
- [ ] `TEST DATA` chip has disappeared from every KAVO screen
- [ ] Availability shows real values, not `LIVE INVENTORY — NOT CONNECTED`
- [ ] Add to bag → Shopify checkout URL opens on the Shopify domain
- [ ] Sold-out variant is rejected at validate, before add

## 7 — Domain
KAVO runs on its own domain, pointed at the Next.js host (Vercel). Checkout hands off to the Shopify checkout domain. **Do not change Seoul Glow DNS.**

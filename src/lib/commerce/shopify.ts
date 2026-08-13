import type { CommerceAdapter, Piece, Release, Bag, AddResult, Variant, PhotoRecord } from './types';

/* ---------------------------------------------------------------------------
   SHOPIFY STOREFRONT ADAPTER — ISOLATION CONTRACT

   1. READ SCOPE ONLY, plus the Cart API. This adapter cannot write products,
      themes, navigation or collections. It physically cannot damage the live
      Seoul Glow storefront.
   2. Every read is filtered through NEXT_PUBLIC_KAVO_COLLECTION. Products
      outside that collection are invisible to this app. Seoul Glow's catalogue
      is never queried and never rendered.
   3. No Admin API, no theme endpoints, no /admin routes, no DNS work.
   4. Availability is passed through verbatim. If Shopify does not answer,
      availability is `null` and the UI suppresses the claim.
--------------------------------------------------------------------------- */

const DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN;
const TOKEN = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
const VERSION = process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION ?? '2025-01';
const COLLECTION = process.env.NEXT_PUBLIC_KAVO_COLLECTION ?? 'kavo-drop-001';

async function sf<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  if (!DOMAIN || !TOKEN) throw new Error('SHOPIFY_NOT_CONFIGURED');
  const res = await fetch(`https://${DOMAIN}/api/${VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': TOKEN },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 30 }
  });
  if (!res.ok) throw new Error(`SHOPIFY_HTTP_${res.status}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error('SHOPIFY_GRAPHQL_ERROR');
  return json.data as T;
}

const PIECE_FIELDS = `
  id handle title
  origin: metafield(namespace:"kavo", key:"origin"){ value }
  pieceNumber: metafield(namespace:"kavo", key:"piece_number"){ value }
  dropNumber: metafield(namespace:"kavo", key:"drop_number"){ value }
  oneOfOne: metafield(namespace:"kavo", key:"one_of_one"){ value }
  collected: metafield(namespace:"kavo", key:"collected"){ value }
  roleFullBody: metafield(namespace:"kavo", key:"photo_full_body"){ reference { ... on MediaImage { image { url altText } } } }
  roleFront: metafield(namespace:"kavo", key:"photo_front"){ reference { ... on MediaImage { image { url altText } } } }
  roleBack: metafield(namespace:"kavo", key:"photo_back"){ reference { ... on MediaImage { image { url altText } } } }
  roleConstruction: metafield(namespace:"kavo", key:"photo_construction"){ reference { ... on MediaImage { image { url altText } } } }
  roleFabric: metafield(namespace:"kavo", key:"photo_fabric"){ reference { ... on MediaImage { image { url altText } } } }
  roleOnBody: metafield(namespace:"kavo", key:"photo_on_body"){ reference { ... on MediaImage { image { url altText } } } }
  priceRange { minVariantPrice { amount currencyCode } }
  variants(first: 20) { nodes { id title availableForSale quantityAvailable
    price { amount currencyCode } } }
`;

/* eslint-disable @typescript-eslint/no-explicit-any */
function record(role: PhotoRecord['role'], node: any, title: string): PhotoRecord {
  const img = node?.reference?.image;
  return { role, url: img?.url ?? null, alt: img?.altText ?? `${title} — ${role.replace('_', ' ').toLowerCase()}` };
}

function mapPiece(n: any): Piece {
  const variants: Variant[] = (n.variants?.nodes ?? []).map((v: any) => ({
    id: v.id, size: v.title,
    // Pass-through. Never coerce undefined into `false` (that would be a claim).
    available: typeof v.availableForSale === 'boolean' ? v.availableForSale : null,
    price: v.price ? { amount: v.price.amount, currency: v.price.currencyCode } : null
  }));
  const collected = n.collected?.value === 'true';
  const oneOfOne = n.oneOfOne?.value === 'true';
  const anyAvailable = variants.some(v => v.available === true);
  const known = variants.every(v => v.available !== null);
  let status: Piece['status'] = null;
  if (collected) status = 'COLLECTED';                       // explicit business state
  else if (known && !anyAvailable) status = 'SOLD_OUT';
  else if (known && anyAvailable) status = 'AVAILABLE';      // counts are only shown when Shopify returns them

  return {
    id: n.id, handle: n.handle, title: n.title,
    number: n.pieceNumber?.value ?? '', dropNumber: n.dropNumber?.value ?? '',
    origin: n.origin?.value ?? null, oneOfOne, collected, status,
    records: [
      record('FULL_BODY', n.roleFullBody, n.title), record('FRONT', n.roleFront, n.title),
      record('BACK', n.roleBack, n.title), record('CONSTRUCTION', n.roleConstruction, n.title),
      record('FABRIC', n.roleFabric, n.title), record('ON_BODY', n.roleOnBody, n.title)
    ],
    variants,
    price: n.priceRange?.minVariantPrice
      ? { amount: n.priceRange.minVariantPrice.amount, currency: n.priceRange.minVariantPrice.currencyCode }
      : null
  };
}

async function collection(handle: string): Promise<Piece[]> {
  const data = await sf<any>(`
    query KavoCollection($handle: String!) {
      collection(handle: $handle) { products(first: 30) { nodes { ${PIECE_FIELDS} } } }
    }`, { handle });
  return (data.collection?.products?.nodes ?? []).map(mapPiece);
}

let cartId: string | null = null;

export const shopifyAdapter: CommerceAdapter = {
  mode: 'LIVE',

  /** Release state comes from a KAVO-owned endpoint, not from Shopify and
   *  never from the browser clock. If it is unreachable we fail closed. */
  async getRelease(): Promise<Release> {
    const ep = process.env.RELEASE_STATE_ENDPOINT;
    if (!ep) throw new Error('RELEASE_ENDPOINT_NOT_CONFIGURED');
    const r = await fetch(ep, { cache: 'no-store' });
    if (!r.ok) throw new Error('RELEASE_UNAVAILABLE');
    return r.json();
  },

  async getPieces() { return collection(COLLECTION); },
  async getPiece(handle) {
    const data = await sf<any>(`query P($h: String!){ product(handle:$h){ ${PIECE_FIELDS} } }`, { h: handle });
    return data.product ? mapPiece(data.product) : null;
  },
  async getEssentials() { return collection('kavo-essentials'); },
  async getArchive() { return []; }, // wired once archived releases exist as metaobjects

  async getBag(): Promise<Bag> {
    if (!cartId) return { id: null, lines: [], total: null, checkoutUrl: null };
    const d = await sf<any>(`query C($id: ID!){ cart(id:$id){ id checkoutUrl
      cost { totalAmount { amount currencyCode } }
      lines(first:20){ nodes { id merchandise { ... on ProductVariant { title
        product { title featuredImage { url } } price { amount currencyCode } } } } } } }`, { id: cartId });
    const c = d.cart;
    if (!c) return { id: null, lines: [], total: null, checkoutUrl: null };
    return {
      id: c.id, checkoutUrl: c.checkoutUrl,
      total: c.cost?.totalAmount ? { amount: c.cost.totalAmount.amount, currency: c.cost.totalAmount.currencyCode } : null,
      lines: (c.lines?.nodes ?? []).map((l: any) => ({
        id: l.id, size: l.merchandise?.title ?? '', pieceTitle: l.merchandise?.product?.title ?? '',
        price: l.merchandise?.price ? { amount: l.merchandise.price.amount, currency: l.merchandise.price.currencyCode } : null,
        image: l.merchandise?.product?.featuredImage?.url ?? null
      }))
    };
  },

  /** Re-checked immediately before every add. Inventory races are expected. */
  async validateVariant(variantId) {
    const d = await sf<any>(`query V($id: ID!){ node(id:$id){ ... on ProductVariant {
      availableForSale quantityAvailable } } }`, { id: variantId });
    const v = d.node;
    if (!v) return { ok: false, reason: 'UNKNOWN_VARIANT' };
    if (v.availableForSale !== true) return { ok: false, reason: 'UNAVAILABLE' };
    return { ok: true };
  },

  async addToBag(variantId): Promise<AddResult> {
    const check = await this.validateVariant(variantId);
    if (!check.ok) return { ok: false, reason: 'UNAVAILABLE' };
    try {
      if (!cartId) {
        const d = await sf<any>(`mutation Create($l: [CartLineInput!]!){
          cartCreate(input:{lines:$l}){ cart{ id } userErrors{ message } } }`,
          { l: [{ merchandiseId: variantId, quantity: 1 }] });
        cartId = d.cartCreate?.cart?.id ?? null;
      } else {
        await sf<any>(`mutation Add($id: ID!, $l: [CartLineInput!]!){
          cartLinesAdd(cartId:$id, lines:$l){ cart{ id } userErrors{ message } } }`,
          { id: cartId, l: [{ merchandiseId: variantId, quantity: 1 }] });
      }
      return { ok: true, bag: await this.getBag() };
    } catch { return { ok: false, reason: 'NETWORK' }; }
  }
};

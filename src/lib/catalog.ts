import type { PhotoRecord, Piece } from './commerce/types';

type CatalogKind = 'TEE' | 'PANTS';

interface CatalogDefinition {
  slug: string;
  title: string;
  kind: CatalogKind;
  images: number;
}

const DEFINITIONS: CatalogDefinition[] = [
  { slug: '002-ruto-track-nylon-pants', title: 'RUTO TRACK NYLON PANTS', kind: 'PANTS', images: 6 },
  { slug: '004-26ss-two-pin-linen-pants', title: 'TWO-PIN LINEN PANTS', kind: 'PANTS', images: 6 },
  { slug: '007-26ss-note-two-tuck-cotton-wide-pants', title: 'NOTE TWO-TUCK WIDE PANTS', kind: 'PANTS', images: 6 },
  { slug: '010-linen-short-sleeve-knit-new-summer-cut-out-muscle-fit-short-sleeve-t-shirt', title: 'LINEN CUT-OUT KNIT TEE', kind: 'TEE', images: 6 },
  { slug: '018-zipper-cargo-sweatpants', title: 'ZIPPER CARGO SWEATPANTS', kind: 'PANTS', images: 6 },
  { slug: '019-dotted-track-wide-pants', title: 'DOTTED TRACK WIDE PANTS', kind: 'PANTS', images: 5 },
  { slug: '021-trophyal-oversized-short-sleeve-t-shirt', title: 'TROPHYAL OVERSIZED TEE', kind: 'TEE', images: 6 },
  { slug: '022-intermacy-box-short-sleeve-t-shirt-new-arrival-big-size-men-s-wear-tops-pants-denim', title: 'INTERMACY BOX TEE', kind: 'TEE', images: 6 },
  { slug: '023-26ss-foam-print-skate-puppy-punto-short-sleeve-t-shirt', title: 'SKATE PUPPY FOAM TEE', kind: 'TEE', images: 6 },
  { slug: '024-high-density-x-press-print-short-sleeve-t-shirt', title: 'X-PRESS GRAPHIC TEE', kind: 'TEE', images: 6 },
  { slug: '025-paradock-oversized-t-shirt', title: 'PARADOCK OVERSIZED TEE', kind: 'TEE', images: 6 },
  { slug: '027-faded-cut-out-snap-wide-denim-pants', title: 'FADED SNAP WIDE DENIM', kind: 'PANTS', images: 6 },
  { slug: '033-rocl-curved-pants', title: 'ROCL CURVED PANTS', kind: 'PANTS', images: 6 },
  { slug: '036-road-66-short-sleeve-t-shirt', title: 'ROAD 66 TEE', kind: 'TEE', images: 6 },
  { slug: '037-blue-chip-short-sleeve-t-shirt', title: 'BLUE CHIP TEE', kind: 'TEE', images: 6 },
  { slug: '038-26ss-one-embroidered-wide-terry-training-pants', title: 'ONE EMBROIDERED TERRY PANTS', kind: 'PANTS', images: 6 },
  { slug: '046-ice-cool-banding-bermuda-pants', title: 'ICE-COOL BERMUDA PANTS', kind: 'PANTS', images: 6 },
  { slug: '048-slit-layered-short-sleeve-t-shirt', title: 'SLIT LAYERED TEE', kind: 'TEE', images: 6 },
  { slug: '049-vintage-heaven-print-short-sleeve-t-shirt', title: 'VINTAGE HEAVEN TEE', kind: 'TEE', images: 6 },
  { slug: '050-ny-pigment-supima-short-sleeve-t-shirt', title: 'NY PIGMENT SUPIMA TEE', kind: 'TEE', images: 6 },
  { slug: '051-arc-box-short-sleeve-t-shirt-overfit-unisex', title: 'ARC BOX TEE', kind: 'TEE', images: 6 },
  { slug: '052-car-box-short-sleeve-t-shirt-unisex-oversized-fit', title: 'CAR BOX OVERSIZED TEE', kind: 'TEE', images: 4 },
  { slug: '053-cubic-line-string-pants', title: 'CUBIC LINE STRING PANTS', kind: 'PANTS', images: 6 },
  { slug: '054-muse-box-t-shirt', title: 'MUSE BOX TEE', kind: 'TEE', images: 6 },
  { slug: '055-see-through-box-short-sleeve-t-shirt', title: 'SEE-THROUGH BOX TEE', kind: 'TEE', images: 5 },
  { slug: '056-wilson-box-short-sleeve-t-shirt-overfit-unisex', title: 'WILSON BOX TEE', kind: 'TEE', images: 5 },
  { slug: '057-minnesota-box-short-sleeve-t-shirt', title: 'MINNESOTA BOX TEE', kind: 'TEE', images: 4 },
  { slug: '058-apparel-foam-printing-box-t-shirt-unisex-new-arrival-overfit', title: 'APPAREL FOAM BOX TEE', kind: 'TEE', images: 6 },
  { slug: '059-hard-box-short-sleeve-t-shirt-unisex-new-arrival-overfit-box-tee', title: 'HARD BOX TEE', kind: 'TEE', images: 5 },
  { slug: '060-racing-short-sleeve-t-shirt', title: 'RACING TEE', kind: 'TEE', images: 6 },
  { slug: '061-p011-pigment-short-sleeve-t-shirt', title: 'P011 PIGMENT TEE', kind: 'TEE', images: 6 },
];

const roles: PhotoRecord['role'][] = ['FULL_BODY', 'FRONT', 'BACK', 'CONSTRUCTION', 'FABRIC', 'ON_BODY'];

function recordsFor(definition: CatalogDefinition): PhotoRecord[] {
  return Array.from({ length: definition.images }, (_, index) => ({
    role: roles[index] ?? 'ON_BODY',
    url: `/assets/catalog/${definition.slug}/${String(index + 1).padStart(2, '0')}.webp`,
    alt: `${definition.title} — view ${index + 1}`,
  }));
}

export const CATALOG: Piece[] = DEFINITIONS.map((definition, index) => {
  const price = definition.kind === 'PANTS' ? '180.00' : '120.00';
  const sizes = definition.kind === 'PANTS' ? ['S', 'M', 'L'] : ['S', 'M', 'L', 'XL'];
  return {
    id: `catalog-${definition.slug}`,
    handle: definition.slug.replace(/^\d+-/, ''),
    number: String(index + 1).padStart(2, '0'),
    title: definition.title,
    dropNumber: '001',
    origin: 'SELECTED IN SOUTH KOREA',
    oneOfOne: false,
    collected: false,
    status: null,
    records: recordsFor(definition),
    variants: sizes.map(size => ({
      id: `${definition.slug}-${size.toLowerCase()}`,
      size,
      available: null,
      price: { amount: price, currency: 'AED' },
    })),
    price: { amount: price, currency: 'AED' },
  };
});

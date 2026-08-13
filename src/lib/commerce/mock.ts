import type { CommerceAdapter, Piece, Release, Bag, AddResult } from './types';

/** TEST MODE. Presentation-only, always behind a visible TEST DATA flag.
 *  Availability is `null` everywhere so the UI must say
 *  "LIVE INVENTORY — NOT CONNECTED" instead of inventing stock. */
const RELEASE: Release = {
  id: 'test-release-001', number: '001', name: 'FIRST CONTACT', state: 'OPEN',
  launchAt: '2026-09-04T20:00:00+04:00', serverTime: null,
  privateAccess: true, pieceCount: null
};

const PIECE_01: Piece = {
  id: 'test-piece-01', handle: 'xpress-graphic-tee', number: '01',
  title: 'XPRESS GRAPHIC TEE', dropNumber: '001',
  origin: 'SELECTED IN SOUTH KOREA', oneOfOne: false, collected: false, status: null,
  records: [
    { role: 'FULL_BODY', url: '/assets/piece-01/full-body-684.jpg', alt: 'Piece 01 — full body' },
    { role: 'FRONT', url: null, alt: 'Front — awaiting capture' },
    { role: 'BACK', url: null, alt: 'Back — awaiting capture' },
    { role: 'CONSTRUCTION', url: null, alt: 'Construction — awaiting capture' },
    { role: 'FABRIC', url: null, alt: 'Fabric — awaiting capture' },
    { role: 'ON_BODY', url: null, alt: 'On body — awaiting capture' }
  ],
  variants: [
    { id: 'test-s', size: 'S', available: null, price: null },
    { id: 'test-m', size: 'M', available: null, price: null },
    { id: 'test-l', size: 'L', available: null, price: null }
  ],
  price: { amount: '389.00', currency: 'AED' }
};

const ESSENTIAL: Piece = {
  ...PIECE_01, id: 'test-essential-01', handle: 'foundation-tee', number: 'F01',
  title: 'KAVO FOUNDATION TEE', dropNumber: 'FOUNDATION', status: null,
  variants: PIECE_01.variants.map(v => ({ ...v, id: `foundation-${v.size.toLowerCase()}` }))
};
const ARCHIVED_RELEASE: Release = {
  ...RELEASE, id: 'test-release-000', number: '000', name: 'PROLOGUE', state: 'ARCHIVED',
  launchAt: '2026-08-01T20:00:00+04:00', privateAccess: false, pieceCount: 1
};
const ARCHIVED_PIECE: Piece = {
  ...PIECE_01, id: 'test-archive-01', handle: 'prologue-piece-01', dropNumber: '000',
  title: 'PROLOGUE PIECE 01', collected: true, status: 'COLLECTED', variants: []
};

let bag: Bag = { id: null, lines: [], total: null, checkoutUrl: null };

export const mockAdapter: CommerceAdapter = {
  mode: 'TEST',
  async getRelease() { return RELEASE; },
  async getPieces() { return [PIECE_01]; },
  async getPiece(h) { return h === PIECE_01.handle ? PIECE_01 : null; },
  async getEssentials() { return [ESSENTIAL]; },
  async getArchive() { return [{ release: ARCHIVED_RELEASE, pieces: [ARCHIVED_PIECE] }]; },
  async getBag() { return bag; },
  async validateVariant() { return { ok: true, reason: 'TEST_MODE' }; },
  async addToBag(variantId): Promise<AddResult> {
    const v = PIECE_01.variants.find(x => x.id === variantId);
    if (!v) return { ok: false, reason: 'UNAVAILABLE' };
    bag = { id: 'test-bag', checkoutUrl: null, total: PIECE_01.price,
      lines: [{ id: v.id, pieceTitle: PIECE_01.title, size: v.size,
                price: PIECE_01.price, image: PIECE_01.records[0].url }] } as Bag;
    return { ok: true, bag };
  }
};

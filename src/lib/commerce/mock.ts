import type { CommerceAdapter, Piece, Release, Bag, AddResult } from './types';
import { CATALOG } from '@/lib/catalog';

/** TEST MODE. Presentation-only, always behind a visible TEST DATA flag.
 *  Availability is `null` everywhere so the UI must say
 *  "LIVE INVENTORY — NOT CONNECTED" instead of inventing stock. */
const RELEASE: Release = {
  id: 'test-release-001', number: '001', name: 'FIRST CONTACT', state: 'OPEN',
  launchAt: '2026-09-04T20:00:00+04:00', serverTime: null,
  privateAccess: true, pieceCount: null
};

const ARCHIVED_RELEASE: Release = {
  ...RELEASE, id: 'test-release-000', number: '000', name: 'PROLOGUE', state: 'ARCHIVED',
  launchAt: '2026-08-01T20:00:00+04:00', privateAccess: false, pieceCount: 1
};
const ARCHIVED_PIECE: Piece = {
  ...CATALOG[0], id: 'test-archive-01', handle: 'prologue-piece-01', dropNumber: '000',
  title: 'PROLOGUE PIECE 01', collected: true, status: 'COLLECTED', variants: []
};

let bag: Bag = { id: null, lines: [], total: null, checkoutUrl: null };

export const mockAdapter: CommerceAdapter = {
  mode: 'TEST',
  async getRelease() { return RELEASE; },
  async getPieces() { return CATALOG; },
  async getPiece(h) { return CATALOG.find(piece => piece.handle === h) ?? null; },
  async getEssentials() { return []; },
  async getArchive() { return [{ release: ARCHIVED_RELEASE, pieces: [ARCHIVED_PIECE] }]; },
  async getBag() { return bag; },
  async validateVariant() { return { ok: true, reason: 'TEST_MODE' }; },
  async addToBag(variantId): Promise<AddResult> {
    const piece = CATALOG.find(candidate => candidate.variants.some(variant => variant.id === variantId));
    const variant = piece?.variants.find(candidate => candidate.id === variantId);
    if (!piece || !variant) return { ok: false, reason: 'UNAVAILABLE' };
    const lines = [...bag.lines, { id: `${variant.id}-${bag.lines.length + 1}`, pieceTitle: piece.title,
      size: variant.size, price: piece.price, image: piece.records[0]?.url ?? null }];
    const total = lines.reduce((sum, line) => sum + Number(line.price?.amount ?? 0), 0);
    bag = { id: 'test-bag', checkoutUrl: null, lines,
      total: { amount: total.toFixed(2), currency: 'AED' } };
    return { ok: true, bag };
  }
};

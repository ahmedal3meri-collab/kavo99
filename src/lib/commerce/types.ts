/** Commerce contract. Nothing in the UI may read Shopify directly. */
export type ReleaseState = 'PRE_LAUNCH' | 'SEALED' | 'OPEN' | 'CLOSED' | 'ARCHIVED';
export type PieceStatus = 'AVAILABLE' | 'ONLY_1_REMAINS' | 'FINAL_PIECE' | 'SOLD_OUT' | 'COLLECTED';

/** `available: null` means UNKNOWN. It must never render as "in stock". */
export type Availability = boolean | null;
export interface Money { amount: string; currency: string }

export interface Release {
  id: string; number: string; name: string | null; state: ReleaseState;
  launchAt: string | null;    // ISO, from the server
  serverTime: string | null;  // the only clock we trust
  privateAccess: boolean; pieceCount: number | null;
}
export interface PhotoRecord {
  role: 'FULL_BODY'|'FRONT'|'BACK'|'CONSTRUCTION'|'FABRIC'|'ON_BODY';
  url: string | null;         // null = AWAITING CAPTURE. Never substituted.
  alt: string;
}
export interface Variant { id: string; size: string; available: Availability; price: Money | null }
export interface Piece {
  id: string; handle: string; number: string; title: string; dropNumber: string;
  origin: string | null; oneOfOne: boolean;
  collected: boolean;         // explicit business state, never inferred from qty 0
  status: PieceStatus | null; records: PhotoRecord[]; variants: Variant[]; price: Money | null;
}
export interface BagLine { id: string; pieceTitle: string; size: string; price: Money | null; image: string | null }
export interface Bag { id: string | null; lines: BagLine[]; total: Money | null; checkoutUrl: string | null }
export interface AddResult { ok: boolean; reason?: 'UNAVAILABLE'|'SOLD_OUT'|'NETWORK'|'TEST_MODE'; bag?: Bag }

export interface CommerceAdapter {
  readonly mode: 'TEST' | 'LIVE';
  getRelease(): Promise<Release>;
  getPieces(): Promise<Piece[]>;
  getPiece(handle: string): Promise<Piece | null>;
  getEssentials(): Promise<Piece[]>;
  getArchive(): Promise<{ release: Release; pieces: Piece[] }[]>;
  getBag(): Promise<Bag>;
  validateVariant(variantId: string): Promise<{ ok: boolean; reason?: string }>;
  addToBag(variantId: string): Promise<AddResult>;
}

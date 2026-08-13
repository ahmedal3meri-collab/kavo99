/** THE LIGHT CUT — plate register.
 *  One plate serves several states by design. Nothing here is duplicated.
 *  All plates are decorative architecture: alt is empty, aria-hidden is set
 *  by <Plate/>. Only the SEALED mobile plate is allowed `priority`. */
export interface PlateDef {
  id: string;
  mobile: string; desktop: string;
  ratioMobile: string; ratioDesktop: string;
  focal: { x: number; y: number };   // 0–1, the point crops must keep
  safeZone: string;                  // where interface copy may sit
  serves: string[];
  routes: string[];
  priority?: boolean;
}

const base = '/assets/plates/kavo-light-cut';

export const PLATES: Record<string, PlateDef> = {
  sealed: {
    id: 'sealed',
    mobile: `${base}-sealed-mobile-master`, desktop: `${base}-sealed-desktop-master`,
    ratioMobile: '1170/2532', ratioDesktop: '16/9',
    focal: { x: 0.5, y: 0.42 }, safeZone: 'lower 38% — the plinth stays unlit',
    serves: ['SEALED', 'BREAK_THE_SEAL_CLOSED', 'ERROR', 'OFFLINE'],
    routes: ['/[locale]', 'error.tsx', '/[locale]/offline'],
    priority: true                      // the LCP element, and the only one
  },
  thresholdPartial: {
    id: 'threshold-partial',
    mobile: `${base}-threshold-partial-mobile-master`, desktop: `${base}-threshold-partial-desktop-master`,
    ratioMobile: '1170/2532', ratioDesktop: '16/9',
    focal: { x: 0.5, y: 0.40 }, safeZone: 'lower 30% — below the floor wedge',
    serves: ['BREAK_THE_SEAL_PARTIAL', 'RELEASE_OPENING'],
    routes: ['/[locale] · step BREAK']
  },
  installation: {
    id: 'installation',
    mobile: `${base}-installation-mobile-master`, desktop: `${base}-installation-desktop-master`,
    ratioMobile: '1170/2532', ratioDesktop: '16/9',
    focal: { x: 0.46, y: 0.46 }, safeZone: 'lower 26% and upper 14%',
    serves: ['CURRENT_DROP', 'PIECE_INSTALLATION'],
    routes: ['/[locale] · step DROP']
  },
  record: {
    id: 'record',
    mobile: `${base}-record-mobile-master`, desktop: `${base}-record-desktop-master`,
    ratioMobile: '1170/844', ratioDesktop: '21/9',
    focal: { x: 0.5, y: 0.5 }, safeZone: 'header band only — the record itself sits on flat ground',
    serves: ['PRIVATE_VIEWING_RECORD_CONTEXT'],
    routes: ['/[locale] · step RECORD']
  },
  foundation: {
    id: 'foundation',
    mobile: `${base}-foundation-mobile-master`, desktop: `${base}-foundation-desktop-master`,
    ratioMobile: '1170/2532', ratioDesktop: '16/9',
    focal: { x: 0.5, y: 0.44 }, safeZone: 'lower 34%',
    serves: ['FOUNDATION_ENTRANCE', 'FOUNDATION_PRODUCT_ENVIRONMENT'],
    routes: ['/[locale]/foundation']
  },
  thresholdDeep: {
    id: 'threshold-deep',
    mobile: `${base}-threshold-deep-mobile-master`, desktop: `${base}-threshold-deep-desktop-master`,
    ratioMobile: '1170/2532', ratioDesktop: '16/9',
    focal: { x: 0.5, y: 0.46 }, safeZone: 'lower 40% — depth reads as time, keep it empty',
    serves: ['ARCHIVE_ENTRANCE', 'RELEASE_TIMELINE', 'ARCHIVED_DROP', 'COLLECTED', 'SOLD_OUT', 'CLOSED'],
    routes: ['/[locale]/threshold']
  }
};

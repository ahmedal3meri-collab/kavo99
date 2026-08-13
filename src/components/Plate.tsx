import type { PlateDef } from '@/lib/plates';

/** Architectural environment plate.
 *  - Mobile and desktop are SEPARATE masters, chosen by <source media>.
 *    A phone never downloads a desktop master.
 *  - AVIF first, WebP second. No PNG: these are opaque.
 *  - Fixed aspect-ratio box → CLS is 0 by construction.
 *  - Exactly one plate in the app carries `priority`.
 *  - Decorative: empty alt + aria-hidden. Screen readers never see it. */
export function Plate({ plate }: { plate: PlateDef }) {
  const m = plate.mobile, d = plate.desktop;
  const eager = plate.priority === true;
  const srcset = (b: string, ws: number[], ext: string) =>
    ws.map(w => `${b}-${w}.${ext} ${w}w`).join(', ');
  const MOB = [390, 780, 1170], DESK = [1280, 1600, 1920, 2560];

  return (
    <div className="plate-box" aria-hidden="true"
         style={{ ['--ratio-m' as string]: plate.ratioMobile, ['--ratio-d' as string]: plate.ratioDesktop }}>
      <picture>
        <source media="(min-width:1024px)" type="image/avif" srcSet={srcset(d, DESK, 'avif')} sizes="100vw" />
        <source media="(min-width:1024px)" type="image/webp" srcSet={srcset(d, DESK, 'webp')} sizes="100vw" />
        <source type="image/avif" srcSet={srcset(m, MOB, 'avif')} sizes="100vw" />
        <source type="image/webp" srcSet={srcset(m, MOB, 'webp')} sizes="100vw" />
        <img src={`${m}-780.webp`} alt=""
             loading={eager ? 'eager' : 'lazy'}
             fetchPriority={eager ? 'high' : 'low'}
             decoding={eager ? 'sync' : 'async'} draggable={false} />
      </picture>
    </div>
  );
}

/** Preload hint for the single LCP plate. Rendered in the head of the entry route only. */
export function PlatePreload({ plate }: { plate: PlateDef }) {
  return (
    <link rel="preload" as="image" type="image/avif"
          href={`${plate.mobile}-780.avif`}
          imageSrcSet={[390, 780, 1170].map(w => `${plate.mobile}-${w}.avif ${w}w`).join(', ')}
          imageSizes="100vw" fetchPriority="high" />
  );
}

'use client';
import { useEffect, useState } from 'react';

/** FULL  — masks, controlled transforms, optional sound
 *  LITE  — simplified clipping, shorter transitions, no plate parallax
 *  STATIC— direct cuts and photography only
 *  All tiers carry identical content, truth and commerce. */
export type Tier = 'FULL' | 'LITE' | 'STATIC';

export function useCapability() {
  const [tier, setTier] = useState<Tier>('FULL');
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      const forced = localStorage.getItem('kavo.motion') === 'reduce';
      const r = mq.matches || forced;
      setReduced(r);
      const nav = navigator as Navigator & { connection?: { effectiveType?: string; saveData?: boolean }; deviceMemory?: number };
      const slow = /(^|-)2g/.test(nav.connection?.effectiveType ?? '') || nav.connection?.saveData === true;
      const lowMem = (nav.deviceMemory ?? 8) < 4;
      setTier(r || slow ? 'STATIC' : lowMem ? 'LITE' : 'FULL');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return { tier, reduced };
}

'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dict } from '@/lib/i18n/dictionaries';
import { useCapability } from '@/lib/capability';

/** M04 — the defining interaction.
 *  Gesture-bound. Release PAUSES and holds; it never snaps back.
 *  Pointer and keyboard are equal citizens. OPEN RELEASE is the visible
 *  conventional alternative and is never hidden. */
export function Seal({ t, onOpen }: { t: Dict; onOpen: () => void }) {
  const { reduced } = useCapability();
  const [p, setP] = useState(0);
  const holding = useRef(false);
  const raf = useRef<number | null>(null);
  const done = useRef(false);

  const step = useCallback(() => {
    if (!holding.current) return;
    setP(prev => {
      const next = Math.min(1, prev + (reduced ? 0.34 : 0.016)); // ~1.4s at 60fps
      if (next >= 1 && !done.current) { done.current = true; holding.current = false;
        setTimeout(onOpen, reduced ? 0 : 420); }
      return next;
    });
    raf.current = requestAnimationFrame(step);
  }, [reduced, onOpen]);

  const hold = useCallback(() => {
    if (done.current) return;
    holding.current = true;
    raf.current = requestAnimationFrame(step);
  }, [step]);

  const release = useCallback(() => {
    holding.current = false;
    if (raf.current) cancelAnimationFrame(raf.current);
  }, []);

  useEffect(() => {
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    return () => { removeEventListener('pointerup', release); removeEventListener('pointercancel', release); };
  }, [release]);

  // reduced motion collapses the continuum into three states
  const shift = reduced ? (p < 0.33 ? 0 : p < 0.75 ? 18 : 100) : p * 100;
  const label = p <= 0 ? t.hold : p >= 1 ? t.enter : t.pause;

  return (
    <>
      <div className="leaves" aria-hidden="true">
        <div className="leaf l" style={{ transform: `translateX(${-shift}%)` }} />
        <div className="leaf r" style={{ transform: `translateX(${shift}%)` }} />
      </div>
      <div className="sealwrap">
        <div className="seal" role="button" tabIndex={0}
             aria-label={t.hold} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}
             onPointerDown={e => { e.preventDefault(); hold(); }}
             onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold(); } }}
             onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') release(); }}>
          <svg viewBox="0 0 96 96" aria-hidden="true">
            <circle className="track" cx="48" cy="48" r="45" />
            <circle className="prog" cx="48" cy="48" r="45"
                    style={{ strokeDashoffset: 283 * (1 - p) }} />
          </svg>
          <b>K.</b>{/* K. MARK SLOT — provisional until the official SVG is supplied (B2) */}
        </div>
        <p className="hint" aria-live="polite">{label}</p>
        <button className="alt" onClick={() => { setP(1); done.current = true; onOpen(); }}>
          {t.openRelease}
        </button>
      </div>
    </>
  );
}

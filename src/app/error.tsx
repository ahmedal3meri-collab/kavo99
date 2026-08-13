'use client';
import { Plate } from '@/components/Plate';
import { PLATES } from '@/lib/plates';

/** M17 — the architecture stops performing immediately. Functionality wins.
 *  The plate stays as a still poster; nothing animates. */
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="screen on" data-tier="STATIC">
      <Plate plate={PLATES.sealed} />
      <h1 className="display">SOMETHING FAILED</h1>
      <p className="label" style={{ marginTop: 16 }}>
        The architecture stopped performing. Functionality continues below.
      </p>
      <p className="label">ADD TO BAG IS DISABLED UNTIL AVAILABILITY CAN BE CONFIRMED.</p>
      <button className="cta" onClick={reset} style={{ marginTop: 24 }}><span>RETRY</span></button>
      <a className="cta" href="/en" style={{ marginTop: 12 }}><span>INDEX</span></a>
    </section>
  );
}

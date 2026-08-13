import { Plate } from '@/components/Plate';
import { PLATES } from '@/lib/plates';

/** Offline: cached shell, no inventory claim, add-to-bag unreachable. */
export default function Offline() {
  return (
    <section className="screen on" data-tier="STATIC">
      <Plate plate={PLATES.sealed} />
      <h1 className="display">OFFLINE</h1>
      <p className="label" style={{ marginTop: 16 }}>AVAILABILITY CANNOT BE CONFIRMED.</p>
      <p className="label">NO INVENTORY CLAIM IS SHOWN WHILE OFFLINE.</p>
    </section>
  );
}

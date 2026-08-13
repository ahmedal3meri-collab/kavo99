export default function Loading() {
  return (
    <section className="screen on" aria-busy="true" aria-live="polite">
      <span className="mark">KAVO</span>
      <div className="skeleton" style={{ marginTop: 24 }} />
      <span className="sr">Loading</span>
    </section>
  );
}

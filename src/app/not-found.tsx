export default function NotFound() {
  return (
    <section className="screen on">
      <h1 className="display">404</h1>
      <p className="label" style={{ marginTop: 16 }}>THIS PAGE DOES NOT EXIST</p>
      <a className="cta" href="/en" style={{ marginTop: 24 }}><span>INDEX</span><span aria-hidden>›</span></a>
    </section>
  );
}

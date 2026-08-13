import { commerce } from '@/lib/commerce';
import { Plate } from '@/components/Plate';
import { PLATES } from '@/lib/plates';
import { getDict, resolveLocale } from '@/lib/i18n/dictionaries';
import Link from 'next/link';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const resolved = resolveLocale(locale); const t = getDict(resolved);
  const items = await commerce.getEssentials();
  return (
    <section className="screen collection-page">
      <Plate plate={PLATES.foundation} />
      <Link className="text-button" href={`/${resolved}`}>← {t.back}</Link>
      <div className="collection-copy"><span className="label">{t.essentials}</span><h1 className="display">{t.foundation}</h1>
      {items.length === 0
        ? <p className="label" style={{ marginTop: 20 }}>{t.noEssentials}</p>
        : <div className="collection-list">{items.map(item => <article key={item.id}><img src={item.records[0]?.url ?? ''} alt={item.records[0]?.alt ?? item.title}/><div><span className="label">{t.piece} {item.number}</span><h2>{item.title}</h2><p className="label">{t.notConnected}</p></div></article>)}</div>}
      </div>
      {/* FOUNDATION carries no Drop scarcity language. THRESHOLD carries no purchase controls. */}
    </section>
  );
}

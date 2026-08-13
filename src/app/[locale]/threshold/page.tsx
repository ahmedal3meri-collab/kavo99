import { commerce } from '@/lib/commerce';
import { Plate } from '@/components/Plate';
import { PLATES } from '@/lib/plates';
import { getDict, resolveLocale } from '@/lib/i18n/dictionaries';
import Link from 'next/link';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const resolved = resolveLocale(locale); const t = getDict(resolved);
  const items = await commerce.getArchive();
  return (
    <section className="screen collection-page">
      <Plate plate={PLATES.thresholdDeep} />
      <Link className="text-button" href={`/${resolved}`}>← {t.back}</Link>
      <div className="collection-copy"><span className="label">{t.archiveHistory}</span><h1 className="display">{t.threshold}</h1>
      {items.length === 0
        ? <p className="label" style={{ marginTop: 20 }}>{t.noArchive}</p>
        : <div className="archive-list">{items.map(({release,pieces}) => <article key={release.id}><span className="label">DROP {release.number}</span><h2>{release.name}</h2><p className="label">{release.state}</p><div>{pieces.map(piece => <section key={piece.id}><img src={piece.records[0]?.url ?? ''} alt={piece.records[0]?.alt ?? piece.title}/><div><h3>{piece.title}</h3><p className="label">{piece.collected ? t.collected : piece.status}</p></div></section>)}</div></article>)}</div>}
      </div>
      {/* FOUNDATION carries no Drop scarcity language. THRESHOLD carries no purchase controls. */}
    </section>
  );
}

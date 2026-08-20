'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Seal } from '@/components/Seal';
import type { Dict } from '@/lib/i18n/dictionaries';
import type { Bag, Piece, Release } from '@/lib/commerce/types';
import { commerce } from '@/lib/commerce';
import { useCapability } from '@/lib/capability';
import { Plate } from '@/components/Plate';
import { PLATES } from '@/lib/plates';

type Step = 'SEALED' | 'BREAK' | 'DROP' | 'RECORD' | 'SIZE' | 'ADDED' | 'BAG';
const money = (value: Piece['price']) => value ? `${value.currency} ${Number(value.amount).toLocaleString()}` : '—';

export function ReleaseClient({ t, release, pieces, testMode }:
  { t: Dict; release: Release; pieces: Piece[]; testMode: boolean }) {
  const { tier } = useCapability();
  const [step, setStep] = useState<Step>('SEALED');
  const [pieceIndex, setPieceIndex] = useState(0);
  const [recordIndex, setRecordIndex] = useState(0);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [bag, setBag] = useState<Bag | null>(null);
  const [message, setMessage] = useState('');
  const [indexOpen, setIndexOpen] = useState(false);
  const piece = pieces[pieceIndex] ?? null;
  const record = piece?.records[recordIndex] ?? null;
  const locale = t.lang;
  const availability = useMemo(() => {
    if (!piece?.status) return t.notConnected;
    if (piece.status === 'COLLECTED') return t.collected;
    if (piece.status === 'SOLD_OUT') return t.soldOut;
    return piece.status.replaceAll('_', ' ');
  }, [piece, t]);

  const add = async () => {
    if (!variantId) { setMessage(t.chooseSize); return; }
    setMessage('');
    const result = await commerce.addToBag(variantId);
    if (!result.ok || !result.bag) { setMessage(result.reason === 'UNAVAILABLE' ? t.sizeGone : t.addFailed); return; }
    setBag(result.bag); setStep('ADDED');
  };
  const changePiece = (delta: number) => {
    if (!pieces.length) return;
    setPieceIndex(i => (i + delta + pieces.length) % pieces.length);
    setRecordIndex(0); setVariantId(null); setMessage('');
  };

  const openPieceFromIndex = (index: number) => {
    setPieceIndex(index); setRecordIndex(0); setVariantId(null); setMessage('');
    setStep('RECORD'); setIndexOpen(false);
  };

  return <div data-tier={tier} data-step={step} className={step === 'SIZE' || step === 'ADDED' || step === 'BAG' ? 'commerce' : ''}>
    <header className="global-bar"><button className="text-button" onClick={() => setIndexOpen(true)}>{t.index}</button>
      <button className="text-button" onClick={() => setStep('BAG')}>{t.bag} [{bag?.lines.length ?? 0}]</button>
      <Link className="text-button" href={`/${locale === 'en' ? 'ar' : 'en'}`}>{locale === 'en' ? 'العربية' : 'EN'}</Link>
      <span className="tier-chip" aria-label={`Experience tier ${tier}`}>TIER {tier}</span></header>
    {testMode && <span className="test-chip" data-testid="test-chip">{t.testData}</span>}

    {step === 'SEALED' && <section className="screen hero-copy"><Plate plate={PLATES.sealed}/><span className="mark">KAVO</span>
      <div className="stage-copy"><span className="label">DROP {release.number}</span><h1 className="display">{release.name ?? '—'}</h1>
        <p className="label gold-dot">{t.sealed}</p><p className="label">{t.serverNote}</p>
        <button className="cta" onClick={() => setStep('BREAK')}>{release.state === 'OPEN' ? t.openRelease : t.privateAccess}<span aria-hidden>›</span></button></div></section>}

    {step === 'BREAK' && <section className="screen"><Plate plate={PLATES.thresholdPartial}/><span className="mark">KAVO</span><Seal t={t} onOpen={() => setStep('DROP')}/></section>}

    {step === 'DROP' && piece && <section className="screen piece-stage"><Plate plate={PLATES.installation}/><span className="mark">KAVO</span>
      <div className="piece-stage-image"><img src={piece.records[0]?.url ?? ''} alt={piece.records[0]?.alt ?? piece.title}/></div>
      <div className="stage-copy"><span className="label">{t.piece} {piece.number} / {String(pieces.length).padStart(2, '0')}</span>
        <h1 className="display">{piece.title}</h1><p className="label">{availability}</p>
        <div className="piece-nav"><button onClick={() => changePiece(-1)} aria-label={t.previousPiece}>↑</button><button onClick={() => changePiece(1)} aria-label={t.nextPiece}>↓</button></div>
        <button className="cta" onClick={() => setStep('RECORD')}>{t.openPiece}<span aria-hidden>›</span></button></div></section>}

    {step === 'RECORD' && piece && record && <section className="record-screen"><Plate plate={PLATES.record}/><div className="record-content">
      <button className="text-button" onClick={() => setStep('DROP')}>← {t.back}</button><span className="label">KAVO / {t.piece} {piece.number}</span><h1 className="display">{piece.title}</h1>
      <div className="record-primary">{record.url ? <img src={record.url} alt={record.alt}/> : <div className="empty-record"><span>{record.role}</span><small>{t.awaiting}</small></div>}</div>
      <div className="record-strip" aria-label={t.records}>{piece.records.map((r, i) => <button key={`${r.role}-${i}`} className={i === recordIndex ? 'active' : ''} onClick={() => setRecordIndex(i)} aria-label={`${i + 1} ${r.role}`}>
        {r.url ? <img src={r.url} alt="" aria-hidden="true"/> : <span>{String(i + 1).padStart(2, '0')}<small>{t.empty}</small></span>}</button>)}</div>
      <dl className="metadata"><div><dt>{t.origin}</dt><dd>{piece.origin ?? '—'}</dd></div><div><dt>DROP / {t.piece}</dt><dd>{piece.dropNumber} / {piece.number}</dd></div><div><dt>{t.status}</dt><dd>{availability}</dd></div></dl>
      <div className="commerce-threshold"><span className="label">{t.commerceMode}</span><button className="cta" onClick={() => setStep('SIZE')}>{t.selectSize}<span aria-hidden>›</span></button></div>
    </div></section>}

    {step === 'SIZE' && piece && <section className="commerce-screen"><button className="text-button" onClick={() => setStep('RECORD')}>← {t.back}</button>
      <span className="label">DROP {piece.dropNumber} · {t.piece} {piece.number} · {t.commerceMode}</span>
      <div className="commerce-piece"><img src={piece.records[0]?.url ?? ''} alt={piece.records[0]?.alt ?? piece.title}/><div><h1>{piece.title}</h1><p className="label">{availability}</p></div></div>
      <h2>{t.selectSize}</h2><div className="variants">{piece.variants.map(v => <button key={v.id} className={variantId === v.id ? 'selected' : ''} disabled={v.available === false} onClick={() => setVariantId(v.id)}>{v.size}{v.available === false && <small>{t.unavailable}</small>}</button>)}</div>
      <button className="text-button size-guide">{t.sizeGuide}</button>{message && <p className="form-error" role="alert">{message}</p>}
      <div className="purchase"><div><span className="label">{t.price}</span><strong>{money(piece.price)}</strong></div><button className="buy" onClick={add}>{t.addBag}</button><p>{t.taxes}</p></div></section>}

    {step === 'ADDED' && piece && bag && <section className="commerce-screen added-screen"><span className="label">DROP {piece.dropNumber} · {t.piece} {piece.number} · {t.commerceMode}</span><h1>▪ {t.added}</h1>
      <div className="commerce-piece"><img src={piece.records[0]?.url ?? ''} alt=""/><div><h2>{piece.title}</h2><p>{bag.lines.at(-1)?.size}</p></div></div>
      <dl className="totals"><div><dt>{t.price}</dt><dd>{money(bag.lines.at(-1)?.price ?? null)}</dd></div><div><dt>{t.bagTotal}</dt><dd>{money(bag.total)}</dd></div></dl>{testMode && <p className="form-error">{t.testCheckout}</p>}
      <div className="purchase"><button className="buy" disabled={!bag.checkoutUrl}>{t.checkout}</button><button className="cta light" onClick={() => setStep('DROP')}>{t.continueViewing}</button></div></section>}

    {step === 'BAG' && <section className="commerce-screen bag-screen"><button className="text-button" onClick={() => setStep('DROP')}>← {t.continueViewing}</button>
      <span className="label">KAVO · {t.commerceMode}</span><h1>{t.bag} [{bag?.lines.length ?? 0}]</h1>
      {!bag?.lines.length ? <p className="bag-empty">{t.bagEmpty}</p> : <>
        <div className="bag-lines">{bag.lines.map(line => <article key={line.id} className="bag-line">
          {line.image && <img src={line.image} alt=""/>}<div><h2>{line.pieceTitle}</h2><p className="label">{t.selectSize}: {line.size}</p></div><strong>{money(line.price)}</strong>
        </article>)}</div>
        <dl className="totals"><div><dt>{t.bagTotal}</dt><dd>{money(bag.total)}</dd></div></dl>
        {testMode && <p className="form-error">{t.testCheckout}</p>}
        <div className="purchase"><button className="buy" disabled={!bag.checkoutUrl}>{t.checkout}</button><button className="cta light" onClick={() => setStep('DROP')}>{t.continueViewing}</button></div>
      </>}
    </section>}

    {indexOpen && <div className="index-panel" role="dialog" aria-modal="true" aria-label={t.index}><button className="text-button close" onClick={() => setIndexOpen(false)}>{t.closeIndex} ×</button><strong>KAVO</strong>
      <nav><button onClick={() => { setStep('DROP'); setIndexOpen(false); }}>01&nbsp; {t.home}</button><Link href={`/${locale}/foundation`}>02&nbsp; {t.foundation}</Link><Link href={`/${locale}/threshold`}>03&nbsp; {t.threshold}</Link><button onClick={() => { setStep('BAG'); setIndexOpen(false); }}>04&nbsp; {t.bag} [{bag?.lines.length ?? 0}]</button><Link href={`/${locale}/offline`}>05&nbsp; {t.offline}</Link></nav>
      <div className="index-catalog"><span className="label">DROP 001 · {pieces.length} {t.piece}</span>{pieces.map((entry, i) => <button key={entry.id} onClick={() => openPieceFromIndex(i)}><span>{entry.number}</span><b>{entry.title}</b><em>{money(entry.price)}</em></button>)}</div>
    </div>}
  </div>;
}

import { commerce, isTestMode } from '@/lib/commerce';
import { getDict, resolveLocale } from '@/lib/i18n/dictionaries';
import { ReleaseClient } from './release/ReleaseClient';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDict(resolveLocale(locale));
  const [release, pieces] = await Promise.all([commerce.getRelease(), commerce.getPieces()]);
  return <ReleaseClient t={t} release={release} pieces={pieces} testMode={isTestMode} />;
}

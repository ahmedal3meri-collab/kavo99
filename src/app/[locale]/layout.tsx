import type { Metadata } from 'next';
import { getDict, resolveLocale, locales } from '@/lib/i18n/dictionaries';
import '@/styles/tokens.css';
import '@/app/globals.css';

export const metadata: Metadata = {
  title: 'KAVO — DROP 001',
  description: 'An Emirati fashion house curating limited pieces from South Korea.',
  openGraph: { title: 'KAVO — DROP 001', type: 'website' },
  robots: { index: true, follow: true }
};

export default async function LocaleLayout(
  { children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }
) {
  const { locale } = await params;
  const t = getDict(resolveLocale(locale));
  return (
    <html lang={t.lang} dir={t.dir}>
      <body>
        <a className="sr" href="#main">Skip to content</a>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}

export function generateStaticParams() {
  return locales.map(locale => ({ locale }));
}

import type { Metadata, Viewport } from 'next';
import { Header } from '@/components/Header';
import { Motion } from '@/components/Motion';
import { site } from '@/data/site';
import { display, text } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Tailor-made luxury journeys since 2008`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: site.name },
  twitter: { card: 'summary_large_image' },
  // Draft redesign on regenttravels.vercel.app: keep it out of search so it doesn't compete with regenttravels.net.
  // Remove at launch (Arun, 13 Dec).
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#f7f4ef' };

// Until launch every link and CTA is a placeholder (Arun, 13 Dec): clicks go nowhere except the Pixel Collective credit and the skip link.
const flags = `document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion');try{var p=new URLSearchParams(location.search).get('palette');if(p)document.documentElement.dataset.palette=p;var t=new URLSearchParams(location.search).get('type');if(t)document.documentElement.dataset.type=t;var x=new URLSearchParams(location.search).get('xp');if(x)document.documentElement.dataset.xp=x;var b=new URLSearchParams(location.search).get('bp');if(b)document.documentElement.dataset.bp=b}catch(e){}document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.matches('.tpc,.skip-link'))e.preventDefault()},true);`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  name: site.name,
  url: site.url,
  email: site.email,
  telephone: site.phones[0],
  foundingDate: String(site.founded),
  slogan: site.tagline,
  sameAs: Object.values(site.social),
  aggregateRating: { '@type': 'AggregateRating', ratingValue: site.rating.score, reviewCount: 150 },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flags }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <div id="curtain" aria-hidden="true"><div className="curtain__panel" /></div>
        <div id="loader" role="status" aria-label="Loading">
          <div className="loader__inner">
            <span className="loader__label label" data-loader-out>Preparing your flight</span>
            <span className="loader__count" data-loader-out><span data-loader-count>0</span>%</span>
          </div>
          <div className="loader__bar" data-loader-bar />
          {/* v2 intro: a navy star that opens into the hero (after lightshiprv.com). Hidden on other pages. */}
          <div className="loader__star" aria-hidden="true" />
        </div>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <Motion />
      </body>
    </html>
  );
}

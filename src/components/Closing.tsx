// Section 7: the closing call to action as a window seat (Arun, 13 Dec). A cabin wall with one window and its
// shade down; scrolling lifts the shade, the window opens out to fill the screen, then the logo, the line and
// the contact details land on the view. Static version: the open view with everything visible.
import { closing, site } from '@/data/site';
import { rich, plain } from './rich';
import { FlightCta } from './FlightCta';
import { ClosingMotion } from './ClosingMotion';

export function Closing() {
  const { title, lead, cta, photo } = closing;
  return (
    <section id="contact" className="ws" aria-labelledby="ws-title">
      <div className="ws__pin">
        <div className="ws__stage">
          <div className="ws__bezel" aria-hidden="true" />
          <div className="ws__view">
            <picture>
              <source media="(max-width: 760px)" srcSet={photo.mobile} />
              <img className="ws__img" src={photo.desktop} alt={photo.alt} loading="lazy" decoding="async" />
            </picture>
            <div className="ws__shade" aria-hidden="true"><i /></div>
          </div>
          <div className="ws__copy">
            <img className="ws__logo" src="/logo-white.svg" alt="Regent Travels" width={381} height={180} />
            <h2 id="ws-title" className="ws__title" aria-label={plain(title).replace('\n', ' ')}>
              <span aria-hidden="true">{title.split('\n').map((l, k) => <span key={k} className="ws__line">{rich(l)} </span>)}</span>
            </h2>
            <p className="ws__lead">{lead}</p>
            <FlightCta href={cta.href} label={cta.label} className="ws__cta" />
            <p className="ws__contact">
              {site.phones.map((p) => <a key={p} href={`tel:${p.replace(/\s/g, '')}`}>{p}</a>)}
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>
        </div>
      </div>
      <ClosingMotion />
    </section>
  );
}

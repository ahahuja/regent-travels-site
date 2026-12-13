// Section 7: the closing call to action, after header.design "Landfall" (Arun, 13 Dec). A full-screen view
// closes down to one aircraft window, the shade comes down while a split line flanks it, then the window shrinks
// into place above the final message. Static version: the final message on the cabin wall.
import { closing, site } from '@/data/site';
import { rich, plain } from './rich';
import { FlightCta } from './FlightCta';
import { ClosingMotion } from './ClosingMotion';

export function Closing() {
  const { split, title, cta, photo } = closing;
  return (
    <section id="contact" className="ws" aria-labelledby="ws-title">
      <div className="ws__pin">
        <div className="ws__stage">
          <div className="ws__frame" aria-hidden="true">
            <div className="ws__bezel" />
            <div className="ws__view">
              <picture>
                <source media="(max-width: 760px)" srcSet={photo.mobile} />
                <img className="ws__img" src={photo.desktop} alt="" loading="lazy" decoding="async" />
              </picture>
              <div className="ws__shade"><i /></div>
            </div>
          </div>
          <p className="ws__split" aria-hidden="true">
            <span className="ws__split-l">{rich(split[0])}</span>
            <span className="ws__split-r">{rich(split[1])}</span>
          </p>
          <div className="ws__copy">
            <span className="ws__slot" aria-hidden="true" />
            <h2 id="ws-title" className="ws__title" aria-label={plain(title).replace('\n', ' ')}>
              <span aria-hidden="true">{title.split('\n').map((l, k) => <span key={k} className="ws__line">{rich(l)} </span>)}</span>
            </h2>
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

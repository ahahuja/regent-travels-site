// Section 3: Experiences. Pinned: a numbered index of the eight experiences on the left, one large photo on the
// right. Scrolling moves through the index and pours each photo into the next (a liquid WebGL dissolve driven by
// the same scroll progress). Static version: the list with each photo beside its entry.
import { experiences } from '@/data/site';
import { rich, plain } from './rich';
import { ExperiencesMotion } from './ExperiencesMotion';

export function Experiences({ data = experiences, id = 'experiences' }: { data?: typeof experiences; id?: string }) {
  const { label, title, items } = data;
  return (
    <section id={id} className="xp" aria-labelledby="xp-title">
      <div className="xp__pin">
        <div className="xp__stage">
          <div className="xp__head">
            <p className="label">{label}</p>
            <h2 id="xp-title" className="xp__title" aria-label={plain(title)}><span aria-hidden="true">{rich(title)}</span></h2>
          </div>
          <ol className="xp__list">
            {items.map((x, i) => (
              <li key={x.slug} className={`xp__item${i === 0 ? ' is-active' : ''}`} data-i={i} data-hero={`/experiences/featured/${x.slug}.webp`}>
                <a href={x.href} className="xp__link">
                  <span className="xp__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="xp__name">{x.name}</span>
                  <span className="xp__place">{x.place}</span>
                </a>
                <p className="xp__line">{x.line}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="xp__img" src={x.img} alt={`${x.name}, ${x.place}`} width={562} height={812} loading="lazy" decoding="async" />
              </li>
            ))}
          </ol>
          <figure className="xp__media" aria-hidden="true">
            <canvas className="xp__gl" />
            <figcaption className="xp__cap"><span className="xp__cap-place">{items[0].place}</span><span className="xp__cap-line">{items[0].line}</span></figcaption>
            <span className="xp__count"><b>01</b> / {String(items.length).padStart(2, '0')}</span>
            <span className="xp__bar"><i /></span>
          </figure>
        </div>
      </div>
      <ExperiencesMotion />
    </section>
  );
}

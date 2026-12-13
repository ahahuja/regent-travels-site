// Accommodation partners band under the passport (Arun, 13 Dec): Regent's hotel partners scroll by as a logo
// marquee, in ink at rest and in their own colours under the pointer. Reuses the marquee loop (.mq, .mq__track).
import { partners } from '@/data/site';
import { rich, plain } from './rich';

export function Partners() {
  return (
    <section className="pt" aria-labelledby="pt-title">
      <h2 id="pt-title" className="pt__title" aria-label={plain(partners.title)}><span aria-hidden="true">{rich(partners.title)}</span></h2>
      <div className="mq pt__mq">
        {[0, 1].map((k) => (
          <ul key={k} className="mq__track pt__track" aria-hidden={k === 1 || undefined}>
            {partners.logos.map((l) => (
              // eslint-disable-next-line @next/next/no-img-element
              <li key={l.name}><img src={l.src} alt={k ? '' : l.name} loading="lazy" decoding="async" /></li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

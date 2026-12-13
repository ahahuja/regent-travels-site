// Destination band before the closing section (Arun, 13 Dec; after jiro.build's Linnea template): Regent's own
// destinations scroll by with the hero's star in orange between them. Reuses the tunnel marquee loop (.mq, .mq__track).
import { destinations } from '@/data/destinations';

const picks = ['Japan', 'Greece', 'Switzerland', 'Iceland', 'Morocco', 'Bhutan', 'Peru', 'Kenya', 'New Zealand', 'Norway', 'Sri Lanka', 'French Polynesia', 'Turkey', 'Botswana'];
const list = picks.map((n) => destinations.find((d) => d.name === n)!);

// The hero's reveal star (public/star.svg), as a mask in orange.
const Sun = () => <span className="dmq__sun" aria-hidden="true" />;

export function DestMarquee() {
  return (
    <section className="dmq" aria-label="Destinations">
      <div className="mq">
        {[0, 1].map((k) => (
          <ul key={k} className="mq__track dmq__track" aria-hidden={k === 1 || undefined}>
            {list.map((d) => (
              <li key={d.name}><a href={d.href} tabIndex={k ? -1 : undefined}>{d.name}</a><Sun /></li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

// Destination band before the closing section (Arun, 13 Dec; after jiro.build's Linnea template): Regent's own
// destinations scroll by with a small orange sun between them. Reuses the tunnel marquee loop (.mq, .mq__track).
import { destinations } from '@/data/destinations';

const picks = ['Japan', 'Greece', 'Switzerland', 'Iceland', 'Morocco', 'Bhutan', 'Peru', 'Kenya', 'New Zealand', 'Norway', 'Sri Lanka', 'French Polynesia', 'Turkey', 'Botswana'];
const list = picks.map((n) => destinations.find((d) => d.name === n)!);

const Sun = () => (
  <svg className="dmq__sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="4" fill="currentColor" />
    <path stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
  </svg>
);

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

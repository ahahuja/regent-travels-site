'use client';
// PRD section 09, testimonials (Arun approved the mockups, 25 Dec). Morning light runs over the hotel's wood and postcards fall on a sunlit
// table; three of them turn over to a traveler's message and then open into their photo. No photo here is used elsewhere on the page.
// The travelers and their words are INVENTED samples: the PRD asks for verified reviews, so Regent has to replace them before launch.
// Photos from Pexels: Venice 1796736, Kyoto 1310788, Taj Mahal 28257150, Bali 7980413, Iceland 35429995.
import { useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { bar, POST_AT, POST_END, POST_PACE } from './steps';
import { Hand, speak } from './Words';

gsap.registerPlugin(SplitText);

const TALL = '(max-aspect-ratio: 4/5)';
const POST = [
  { id: 'venice', hand: 'Four days in', caps: 'Venice', from: 'Meera and Rohan Kapoor', date: ['14 JUN', '2025'], alt: 'A gondola passing the domes of Santa Maria della Salute',
    text: 'Our gondolier knew our guide by name. We had the canal to ourselves at sunset, and my mother sang the whole way back.' },
  { id: 'kyoto', hand: 'Eight days in', caps: 'Kyoto', from: 'Elena and Marc Duval', date: ['3 APR', '2025'], alt: 'The path through the red gates of Fushimi Inari',
    text: 'You told us to go before breakfast, and you were right. A thousand red gates, and only the two of us.' },
  { id: 'agra', hand: 'Five days around', caps: 'Agra', from: 'The Fernandes family', date: ['22 NOV', '2025'], alt: 'The Taj Mahal and its reflection in the long pool',
    text: 'Three generations, one sunrise. My father waited forty years for it, and you had saved him a seat by the water.' },
  { id: 'bali', alt: '' }, { id: 'iceland', alt: '' },
];
// Where each card lies: middle as a share of the screen, and its turn in degrees; on wide screens and on upright ones.
const LIE = {
  wide: [[0.7, 0.5, -2], [0.505, 0.72, 5], [0.845, 0.735, -6], [0.545, 0.315, -8], [0.835, 0.275, 7]],
  tall: [[0.5, 0.385, -2], [0.265, 0.53, 6], [0.745, 0.54, -5], [0.27, 0.25, -7], [0.74, 0.255, 6]],
};
const ORDER = [3, 4, 1, 2, 0]; // the order they fall in, the lowest first

export function Post() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!, stage = el.querySelector<HTMLElement>('.v5-post-stage')!;
    const cards = [...el.querySelectorAll<HTMLElement>('.v5-card')], shades = [...el.querySelectorAll<HTMLElement>('.v5-card-shade')], fars = [...el.querySelectorAll<HTMLElement>('.v5-far')];
    // fall: it lands; go: from the table to the eye; turn: 1 is the message, 2 the photo again; open: its photo fills the screen
    const now = cards.map(() => ({ fall: 0, go: 0, turn: 0, open: 0, into: 0 })), day = { w: 0 };
    let W = 1, H = 1, tall = false, cw = 1, ch = 1, tl: gsap.core.Timeline | undefined;
    const mix = gsap.utils.interpolate as (a: number, b: number, k: number) => number;

    const paint = () => {
      const rx = tall ? W / 2 : W - cw / 2 - Math.max(W * 0.045, 24), ry = H * (tall ? 0.385 : 0.545), small = (tall ? Math.min(W * 0.42, H * 0.22) : Math.min(W * 0.28, H * 0.54, H * 0.82 - 150)) / cw;
      now.forEach(({ fall, go, turn, open, into }, i) => {
        const [x, y, lean] = LIE[tall ? 'tall' : 'wide'][i], off = 1 - fall, side = Math.sin(Math.PI * turn), back = Math.sin(Math.PI * turn / 2) ** 2;
        const cx = mix(x * W, rx, go), cy = mix(y * H, ry, go) - off * H * 1.15 - Math.sin(Math.PI * go) * H * 0.03, s = mix(small, 1, go) * (1 + off * 0.5), r = mix(lean, -1.6 * back, go) + off * (i % 2 ? 26 : -22);
        const lift = Math.max(off, go * 0.55 + Math.abs(side) * 0.2), card = cards[i], shade = shades[i], shown = fall > 0 && open === 0;
        const place = (dx: number, dy: number, more: string) => `translate(${cx - cw / 2 + dx}px, ${cy - ch / 2 + dy}px) ${more} rotate(${r}deg) scale(${s})`;
        card.style.opacity = shown ? '' : '0'; shade.style.visibility = shown ? 'inherit' : 'hidden';
        card.style.zIndex = shade.style.zIndex = `${ORDER.indexOf(i) + (go > 0 ? 10 : 0)}`;
        card.style.transform = `${place(0, 0, 'perspective(1800px)')} rotateY(${180 * turn}deg)`;
        shade.style.transform = `${place(8 + lift * 46, 12 + lift * 66, '')} scaleX(${Math.max(Math.abs(Math.cos(Math.PI * turn)), 0.06)})`;
        shade.style.opacity = `${0.62 - lift * 0.34}`;
        card.style.setProperty('--dim', `${Math.abs(side) * 0.34}`);

        const far = fars[i];
        if (!far) return;
        far.style.visibility = open > 0 ? 'inherit' : 'hidden';
        if (open === 0) return;
        // domes and lanterns stay whole under the bar: wide screens keep the photo's top
        // the photo of the card, laid out at the size of the screen and cut to the card; the cut opens and the photo grows with it
        const pad = cw * 0.024, l = rx - cw / 2, t = ry - ch / 2, ratio = tall ? 0.62 : 1.6, img = far.querySelector('img')!;
        const cover = (x0: number, y0: number, w: number, h: number, up = 0.5) => { const iw = Math.max(w, h * ratio), ih = iw / ratio; return [x0 + (w - iw) / 2, y0 + (h - ih) * up, iw]; };
        const full = cover(0, 0, W, H, tall ? 0.5 : 0), from = cover(l + pad, t + pad, cw - 2 * pad, ch - 2 * pad), [ix, iy, iw] = full.map((v, k) => mix(from[k], v, open));
        const cut = (p: number) => `inset(${mix(t + p, 0, open)}px ${mix(W - l - cw + p, 0, open)}px ${mix(H - t - ch + p, 0, open)}px ${mix(l + p, 0, open)}px round ${4 * (1 - open)}px)`;
        far.style.clipPath = cut(0); (far.firstElementChild as HTMLElement).style.clipPath = cut(pad);
        const z = iw / full[2] * (1 + into * 0.09), grow = iw * into * 0.09;
        img.style.background = `url(${card.querySelector('img')!.currentSrc}) 0 0 / 100% 100%`; // the card's own small picture until the large one is ready
        img.style.width = `${full[2]}px`; img.style.height = `${full[2] / ratio}px`; img.style.transform = `translate(${ix - grow / 2}px, ${iy - (tall ? grow / ratio / 2 : 0)}px) scale(${z})`;
        far.style.setProperty('--foot', `${gsap.utils.clamp(0, 1, open * 2 - 1)}`);
      });
      stage.style.setProperty('--w', `${day.w}`);
    };
    const follow = () => {
      if (!tl) { // lying flat, it only keeps the bar readable
        if (el.classList.contains('is-flat') && el.getBoundingClientRect().top < 46) bar(page, 'is-light', true);
        return;
      }
      const t = -el.getBoundingClientRect().top / H * 100 / POST_PACE;
      tl.time(gsap.utils.clamp(0, POST_END, t)); paint();
      stage.classList.toggle('is-up', t > 0);
      if (t > 0) bar(page, 'is-light', day.w > 0.5 && !now.some(({ open }) => open > 0.86));
      else if (page.classList.contains('is-morning')) bar(page, 'is-light', false); // jumped back to the dark wood
      page.classList.toggle('is-morning', day.w === 1); // the earlier sections leave the bar alone
    };
    const quiet = onScroll(follow);
    const size = () => {
      W = stage.clientWidth; H = stage.clientHeight; tall = matchMedia(TALL).matches;
      ch = tall ? Math.min(H * 0.55, W * 0.86 / 0.74) : Math.min(W * 0.56, (H - Math.max(110, H * 0.28)) * 1.5) / 1.5; cw = ch * (tall ? 0.74 : 1.5);
      for (const [name, v] of [['--cw', cw], ['--ch', ch], ['--pad', cw * 0.024]] as const) stage.style.setProperty(name, `${v}px`);
      follow();
    };
    const ro = new ResizeObserver(size);
    const mm = gsap.matchMedia();
    const lie = () => { // no motion: the cards lie open below each other
      if (el.classList.contains('is-flat')) return;
      mm.revert(); tl = undefined; ro.disconnect(); page.classList.remove('is-morning'); stage.removeAttribute('style'); [...cards, ...shades].forEach((c) => c.removeAttribute('style'));
      el.classList.add('is-flat'); follow();
    };
    // Left to the browser, lazy photos in a stage it does not lay out yet are only fetched once the white cards are on the table.
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      ['table', 'light', 'leaves'].forEach((name) => { new Image().src = `/v5/post/${name}.webp`; });
      el.querySelectorAll('img').forEach((img) => {
        let tries = 3;
        img.addEventListener('error', () => { if (tries--) setTimeout(() => { img.src = img.getAttribute('src')!; }, 1000); }); // a lost connection must not leave a card white
        img.loading = 'eager';
      });
    }, { rootMargin: '900% 0px' });
    near.observe(el);
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      ro.observe(stage);
      let left = false;
      document.fonts.ready.then(() => { // the lines of the messages break where the handwriting makes them
        if (left || el.classList.contains('is-flat')) return;
        mm.add({ tall: TALL, wide: '(min-aspect-ratio: 4001/5000)' }, () => {
          size();
          gsap.set('.v5-post .v5-beat', { opacity: 0 });
          const line = gsap.timeline({ paused: true, defaults: { ease: 'none' } }).to(day, { w: 1, duration: 56, ease: 'sine.inOut' }, 0.01);
          ORDER.forEach((i, k) => line.to(now[i], { fall: 1, duration: 30, ease: 'power3.out' }, 34 + k * 6));
          line.set('.v5-post-home', { opacity: 1 }, 64).add(speak('.v5-post-home', 24), 64);
          POST_AT.forEach((t, i) => {
            const back = cards[i].querySelector<HTMLElement>('.v5-back')!;
            back.style.transform = 'none'; // seen from behind, lines cannot be told apart
            const text = SplitText.create(back.querySelector('blockquote')!, { type: 'lines', aria: 'none' });
            back.style.transform = '';
            const lines = text.lines as HTMLElement[], all = lines.length, last = i === POST_AT.length - 1, there = `.v5-there-${POST[i].id}`;
            line.to(now[i], { go: 1, duration: 28, ease: 'sine.inOut' }, t).to(now[i], { turn: 1, duration: 24, ease: 'sine.inOut' }, t + 3)
              .fromTo(lines, { clipPath: 'inset(-20% 102% -30% -2%)' }, { clipPath: 'inset(-20% -4% -30% -2%)', duration: 24 / all, stagger: 24 / all, immediateRender: true }, t + 21) // written line by line
              .to(now[i], { turn: 2, duration: 20, ease: 'sine.inOut' }, t + 58).to('.v5-post-home', { opacity: 0, duration: 8 }, t + 70)
              .to(now[i], { open: 1, duration: 24, ease: 'sine.inOut' }, t + 78.5).to(now[i], { into: 1, duration: last ? 38 : 36 }, t + 78.5)
              .set(there, { opacity: 1 }, t + 98).add(speak(there, 10), t + 98);
            if (!last) line.to(there, { opacity: 0, y: 34, duration: 7, ease: 'power2.in' }, t + 115).to(now[i], { open: 0, duration: 18, ease: 'sine.inOut' }, t + 117).to(now[i], { into: 0, duration: 18 }, t + 117)
              .to(now[i], { go: 0, duration: 20, ease: 'sine.inOut' }, t + 135.5).to('.v5-post-home', { opacity: 1, duration: 10 }, t + 132);
          });
          line.set({}, {}, POST_END);
          tl = line;
          follow();
          return () => { tl = undefined; };
        });
      });
      return () => { left = true; quiet(); near.disconnect(); ro.disconnect(); page.removeEventListener('still', lie); page.classList.remove('is-morning'); };
    }
    return () => { quiet(); near.disconnect(); page.removeEventListener('still', lie); };
  }, true);

  const photo = (id: string, kind: string, alt: string) => (
    <picture>
      <source media={TALL} srcSet={`/v5/post/${id}${kind}-tall.webp`} />
      <img src={`/v5/post/${id}${kind}.webp`} alt={alt} width={960} height={600} loading="lazy" decoding="async" draggable={false} />
    </picture>
  );
  return (
    <section ref={root} className="v5-post" aria-labelledby="v5-post">
      <div className="v5-post-stage" style={{ '--w': 0 } as CSSProperties}>
        <div className="v5-post-dawn" />
        <div className="v5-post-table">
          <div className="v5-beat v5-post-home">
            <h2 id="v5-post" className="v5-big" aria-label="They wrote home"><Hand>They wrote</Hand> <b>home</b></h2>
            <p className="v5-text">Postcards from travellers who came back with stories.</p>
          </div>
          {POST.map(({ id, caps, hand, from, date, text, alt }) => [
            <div key={`${id}-shade`} className="v5-card-shade" />,
            <figure key={id} className={`v5-card${text ? '' : ' is-extra'}`}>
              <div className="v5-front">{photo(id, '-card', alt)}</div>
              {text && (
                <div className="v5-back">
                  <blockquote>{text}</blockquote>
                  <svg className="v5-mark-ink" viewBox="0 0 190 124" aria-hidden="true">
                    <circle cx="62" cy="62" r="54" /><circle cx="62" cy="62" r="34" />
                    <path d="M121 38q9-9 18 0t18 0t18 0M121 54q9-9 18 0t18 0t18 0M121 70q9-9 18 0t18 0t18 0M121 86q9-9 18 0t18 0t18 0" />
                    <path id={`ink-${id}`} d="M22.500 62a39.500 39.500 0 0 1 79 0" stroke="none" />
                    <text letterSpacing="2"><textPath href={`#ink-${id}`} startOffset="50%">{caps!.toUpperCase()}</textPath></text>
                    <text x="62" y="60">{date![0]}</text><text x="62" y="75">{date![1]}</text>
                  </svg>
                  <div className="v5-stamp" aria-hidden="true">{photo(id, '-card', '')}</div>
                  <figcaption><b>{from}</b><span>{`${hand} ${caps}`}</span><span>To Regent Travels</span></figcaption>
                </div>
              )}
            </figure>,
          ])}
          <div className="v5-post-light" aria-hidden="true" />
          {POST.slice(0, 3).map(({ id, hand, caps, from }) => (
            <div key={id} className="v5-far" aria-hidden="true">
              <div className="v5-far-photo">{photo(id, '', '')}</div>
              <div className={`v5-beat v5-there v5-there-${id}`}>
                <h3 className="v5-big"><Hand>{hand!}</Hand> <b>{caps}</b></h3>
                <p className="v5-text">{from}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

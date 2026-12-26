'use client';
// PRD section 12, the footer: the flight home (Arun, 25 Dec 21:48: the loader is the arrival, the footer the departure). We are drawn back from the beach into the cabin of the
// loader, white clouds pass its window, and its shade comes down as it was when the page opened (Arun, 22:00: no sunset, no paper plane). The name stands on the wall on both sides. The links come up under the window, which makes room for them.
// Contact details are from regenttravels.net. All links are placeholders (Arun) except the credit. The short lines are draft copy.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { RollLabel } from '../RollLabel';
import { evening, type Evening } from './dusk';
import { DUSK_END } from './steps';

const LISTS = [
  { title: 'Explore', links: [['Destinations', '#destinations'], ['Experiences', '#experiences'], ['Our Story', '#story'], ['Journal', '#journal']] },
  { title: 'Talk to us', links: [['WhatsApp +91 98193 16984', '#whatsapp'], ['+91 88798 50081', '#phone'], ['+91 91670 78032', '#phone'], ['info@regenttravels.net', '#email']] },
  { title: 'Follow along', links: [['Instagram', '#instagram'], ['Facebook', '#facebook'], ['YouTube', '#youtube']] },
];
const LEGAL = [['FAQs', '#faqs'], ['Privacy Policy', '#privacy'], ['Terms and Conditions', '#terms'], ['Cookie Preferences', '#cookies']];

// The window in units of scripts/window-photo.py: its frame, its pane, and how far the frame's middle lies from the pane's.
const FRAME = [582, 798], PANE = [281, 419], OFF = [-12, 5];

export function Dusk() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!, stage = el.querySelector<HTMLElement>('.v5-dusk-stage')!, foot = el.querySelector<HTMLElement>('.v5-foot')!;
    const cabin = el.querySelector<HTMLElement>('.v5-cabin')!, shade = cabin.querySelector('.v5-shade'), view = el.querySelector('canvas')!, words = el.querySelector<HTMLElement>('.v5-dusk-name')!, pair = [...words.children] as HTMLElement[];
    const now: Evening = { cloud: 0, travel: 0 }, way = { back: 0 }; // way: how far we are back in the cabin
    let show: Awaited<ReturnType<typeof evening>> | undefined, tl: gsap.core.Timeline | undefined, left = false, here = false, W = 1, H = 1;
    const { interpolate: mix, clamp } = gsap.utils;
    /** Puts the window and the name on the wall; top is where the links begin. Gives back where the picture ends. */
    const place = (top: number) => {
      const upright = W / H <= 0.8, wide = pair.map((it) => it.offsetWidth), edge = words.offsetLeft, bar = Math.min(Math.max(108, H * 0.13), H * 0.24), room = upright ? words.offsetHeight + 28 : 0;
      const rest = upright ? Math.min(H - bar - room - 40, W * 1.3) : Math.min(H - bar - 40, W * 0.4), tall = upright ? rest : clamp(Math.min(rest, H * 0.46), rest, top - bar - 20), foot = bar + tall + room; // on a wide screen it shrinks to make room, then all of it goes up
      const lift = Math.min(0, top - foot - (upright ? 24 : 12)), unit = rest / FRAME[1], full = 1.7 * Math.max(W / PANE[0], H / PANE[1]) / unit, scale = full ** (1 - way.back) * (tall / rest) ** way.back, u = unit * scale;
      const mid = bar + tall / 2 + lift, x = W / 2 - OFF[0] * u * way.back, y = mix(H / 2, mid - OFF[1] * u, way.back);
      cabin.style.fontSize = `${unit * 10}px`; cabin.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      const k = Math.min(1, Math.max(PANE[1] * u * 1.3 / H, PANE[0] * u * 1.1 / W)); view.style.transform = `translate(${x - k * W / 2}px, ${y - k * H / 2}px) scale(${k})`;
      words.style.transform = `translateY(${upright ? bar + tall + 28 + lift : mid}px)`;
      const side = W / 2 - FRAME[0] / 2 * unit * (tall / rest), gap = Math.min(W * 0.045, (side - Math.max(...wide)) * 0.4); // beside the window, and always nearer to it than to the edges
      pair.forEach((it, i) => { it.style.transform = upright ? '' : `translateX(${(side - gap - wide[i] - edge) * (i ? -1 : 1)}px)`; });
      page.classList.toggle('is-end', way.back === 1 && bar + lift < bar * 0.8); // no room left for the bar above the window
      return foot;
    };
    const follow = () => {
      if (!tl) return;
      const t = -el.getBoundingClientRect().top / stage.clientHeight * 100;
      tl.time(clamp(0, DUSK_END, t));
      cabin.classList.toggle('is-shut', t >= 118); // the light under the shade breathes, and there is nothing left to draw outside
      stage.classList.toggle('is-up', t > 0);
      page.classList.toggle('is-cabin', way.back > 0.35);
      if (t > 0) place(foot.getBoundingClientRect().top); else page.classList.remove('is-end');
    };
    const quiet = onScroll(follow);
    const tick = (time: number) => { if (show && here && stage.classList.contains('is-up') && !cabin.classList.contains('is-shut')) show.draw(now, time); };
    const size = () => {
      const w = stage.clientWidth, h = tl ? stage.clientHeight : innerHeight;
      if (w !== W || h !== H) { W = w; H = h; show?.size(w, h); }
      if (tl) follow(); else { way.back = 1; stage.style.height = `${place(1e5) + 56}px`; } // lying flat, the picture is as high as it needs to be
    };
    const ro = new ResizeObserver(size), seen = new IntersectionObserver((all) => { here = all.at(-1)!.isIntersecting; });
    const lie = () => { // no motion, or no graphics card: the clouds as a picture
      if (left || el.classList.contains('is-flat')) return;
      tl?.revert(); tl = undefined; show?.stop(); show = undefined; near.disconnect(); seen.disconnect();
      stage.removeAttribute('style'); el.classList.add('is-flat'); size(); page.classList.remove('is-end'); ro.observe(stage);
    };
    const near = new IntersectionObserver(async (all) => { // fetched on the beach
      if (!all.at(-1)!.isIntersecting) return;
      near.disconnect();
      try {
        const made = await evening(view, lie);
        if (left || el.classList.contains('is-flat')) { made.stop(); return; }
        show = made; made.size(W, H); made.draw(now, 0); follow(); el.classList.add('is-ready');
      } catch { lie(); }
    }, { rootMargin: '700% 0px' });
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
        // back through the window into the cabin, while clouds close over the beach
        .to(way, { back: 1, duration: 58, ease: 'sine.inOut' }, 0.01).to(now, { cloud: 1.5, duration: 38, ease: 'sine.in' }, 26).to(now, { travel: 1.9, duration: 106 }, 26)
        // among them the shade comes down, the cabin goes dark, and only a little light is left under it
        .fromTo(shade, { y: 0, yPercent: -103 }, { yPercent: -13, duration: 38, ease: 'sine.inOut' }, 80).from(shade, { filter: 'brightness(2.6)', duration: 32 }, 84)
        .from(cabin.querySelectorAll('.v5-dim, .v5-leak'), { opacity: 0, duration: 34, ease: 'sine.in' }, 84).from(cabin.querySelector('.v5-pane'), { opacity: 0, duration: 12 }, 106)
        // the name comes up on the wall, from the window outwards
        .from([...words.querySelectorAll('span:first-child i')].reverse(), { yPercent: 104, duration: 16, stagger: 3, ease: 'power3.out' }, 88).from(words.querySelectorAll('span:last-child i'), { yPercent: 104, duration: 16, stagger: 3, ease: 'power3.out' }, 88)
        .set({}, {}, DUSK_END);
      size(); ro.observe(stage); ro.observe(foot); seen.observe(stage); near.observe(el);
      gsap.ticker.add(tick);
    }
    return () => { left = true; quiet(); gsap.ticker.remove(tick); ro.disconnect(); near.disconnect(); seen.disconnect(); page.removeEventListener('still', lie); page.classList.remove('is-end', 'is-cabin'); tl?.revert(); show?.stop(); };
  }, true);

  return (
    <footer ref={root} className="v5-dusk">
      <div className="v5-dusk-stage">
        <canvas aria-hidden="true" />
        <div className="v5-cabin" aria-hidden="true"><i className="v5-wall" /><i className="v5-pane" /><i className="v5-frame" /><i className="v5-dim" /><div className="v5-recess"><i className="v5-shade" /></div><i className="v5-leak" /></div>
        <p className="v5-dusk-name" role="img" aria-label="Regent Travels">{['REGENT', 'TRAVELS'].map((word) => <span key={word} aria-hidden="true">{[...word].map((letter, i) => <i key={i}>{letter}</i>)}</span>)}</p>
      </div>
      <div className="v5-foot">
        <div className="v5-foot-lists">
          <div className="v5-foot-say"><h3>Until the next horizon</h3><p>We will keep the<br />window seat for you.</p></div>
          {LISTS.map(({ title, links }) => (
            <div key={title}><h3>{title}</h3><ul>{links.map(([label, href]) => <li key={label}><a href={href}><RollLabel text={label} /></a></li>)}</ul></div>
          ))}
        </div>
        <div className="v5-foot-end">
          <ul>{LEGAL.map(([label, href]) => <li key={label}><a href={href}><RollLabel text={label} /></a></li>)}<li>Map data © OpenStreetMap</li></ul>
          <p>Website designed by <a className="v5-go" href="https://www.thepixelcollective.in/" target="_blank" rel="noopener" aria-label="The Pixel Collective, opens in a new tab">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/credit/pixel-collective.svg" width="209" height="16" alt="" /></a></p>
        </div>
      </div>
    </footer>
  );
}

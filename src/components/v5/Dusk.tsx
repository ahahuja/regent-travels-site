'use client';
// PRD section 12, the footer: the flight home (Arun, 25 Dec 21:48: the loader is the arrival, the footer the departure). We are drawn back from the beach into the cabin of the
// loader, clouds pass its window, and above them the name stands on the wall on both sides of it. The links come up under the window, which makes room for them.
// Contact details are from regenttravels.net. All links are placeholders (Arun) except the credit. The short lines are draft copy.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { RollLabel } from '../RollLabel';
import { evening, type Evening, type Flight } from './dusk';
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
    const cabin = el.querySelector<HTMLElement>('.v5-cabin')!, wall = cabin.querySelector<HTMLElement>('.v5-wall')!, view = el.querySelector('canvas')!, words = el.querySelector<HTMLElement>('.v5-dusk-name')!;
    const now: Evening = { line: 0.66, above: 0, cloud: 0, travel: 0, part: 0, far: 1.16 }, way = { back: 0, sky: 0 }; // way: how far we are back in the cabin, and the plane beside us
    let show: Awaited<ReturnType<typeof evening>> | undefined, tl: gsap.core.Timeline | undefined, left = false, here = false, W = 1, H = 1, cut = 0;
    const { interpolate: mix, clamp } = gsap.utils, bend = (a: number, b: number, c: number, k: number) => mix(mix(a, b, k), mix(b, c, k), k);
    const flight = (time: number): Flight | undefined => { // from below the window, up and away, until it keeps beside us
      const g = way.sky, bob = Math.sin(time * 0.9), sway = Math.sin(time * 0.63);
      return now.above && g > 0 ? {
        at: [W / H / 2 + bend(-0.34, -0.12, 0.05, g) + sway * 0.012, bend(0.95, 0.5, 0.28, g) + bob * 0.008, mix(0.5, 0.17, 1 - (1 - g) ** 2)], nose: [mix(0.35, 0.86, g), mix(0.75, 0.16, g) + bob * 0.03, -0.5], roof: [mix(-0.5, -0.15, g) + sway * 0.05, 0.8, mix(0.9, 0.62, g)],
        fog: clamp(0, 1, now.cloud * 1.5 - 0.9),
      } : undefined;
    };

    /** Puts the window and the name on the wall; top is where the links begin. Gives back where the picture ends. */
    const place = (top: number) => {
      const upright = W / H <= 0.8, bar = Math.min(Math.max(108, H * 0.13), H * 0.24), room = upright ? words.offsetHeight + 28 : 0;
      const rest = upright ? Math.min(H - bar - room - 40, W * 1.3) : Math.min(H - bar - 40, W * 0.49), tall = upright ? rest : clamp(Math.min(rest, H * 0.46), rest, top - bar - 20), foot = bar + tall + room; // on a wide screen it shrinks to make room, then all of it goes up
      const lift = Math.min(0, top - foot - (upright ? 24 : 12)), unit = rest / FRAME[1], full = 1.7 * Math.max(W / PANE[0], H / PANE[1]) / unit, scale = full ** (1 - way.back) * (tall / rest) ** way.back, u = unit * scale;
      const mid = bar + tall / 2 + lift, x = W / 2 - OFF[0] * u * way.back, y = mix(H / 2, mid - OFF[1] * u, way.back);
      if (unit !== cut) { cut = unit; cabin.style.fontSize = `${unit * 10}px`; const [w, h] = PANE.map((v) => v * unit), r = 126 * unit; wall.style.clipPath = `path(evenodd, 'M0 0H${4600 * unit}V${6400 * unit}H0ZM${2300 * unit - w / 2} ${2400 * unit - h / 2 + r}a${r} ${r} 0 0 1 ${r} ${-r}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}Z')`; }
      cabin.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      const k = Math.min(1, Math.max(PANE[1] * u * 1.3 / H, PANE[0] * u * 1.1 / W)); view.style.transform = `translate(${x - k * W / 2}px, ${y - k * H / 2}px) scale(${k})`;
      words.style.transform = `translateY(${upright ? bar + tall + 28 + lift : mid}px)`;
      page.classList.toggle('is-end', way.back === 1 && bar + lift < bar * 0.8); // no room left for the bar above the window
      return foot;
    };
    const follow = () => {
      if (!tl) return;
      const t = -el.getBoundingClientRect().top / stage.clientHeight * 100;
      tl.time(clamp(0, DUSK_END, t));
      stage.style.visibility = t > 0 ? 'visible' : 'hidden';
      if (t > 0) place(foot.getBoundingClientRect().top); else page.classList.remove('is-end');
    };
    const quiet = onScroll(follow);
    const tick = (time: number) => { if (show && here && stage.style.visibility === 'visible') show.draw(now, flight(time), time); };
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
        show = made; made.size(W, H); follow(); el.classList.add('is-ready');
      } catch { lie(); }
    }, { rootMargin: '250% 0px' });
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
        // back through the window into the cabin, while clouds close over the beach
        .to(way, { back: 1, duration: 58, ease: 'sine.inOut' }, 0.01).to(now, { cloud: 1.5, duration: 38, ease: 'sine.in' }, 26).to(now, { travel: 1.5, duration: 84 }, 26)
        // above them they open from the top, and a paper plane flies beside us
        .set(now, { above: 1, part: 0 }, 64).to(now, { part: 1, duration: 14 }, 64).to(now, { cloud: -0.4, duration: 44, ease: 'sine.inOut' }, 66).set(now, { cloud: 0 }, 110.1)
        .to(now, { line: 0.58, far: 1, duration: 56, ease: 'sine.out' }, 64).to(way, { sky: 1, duration: 56, ease: 'sine.out' }, 74)
        // the name comes up on the wall, from the window outwards
        .from([...words.querySelectorAll('span:first-child i')].reverse(), { yPercent: 104, duration: 16, stagger: 3, ease: 'power3.out' }, 78).from(words.querySelectorAll('span:last-child i'), { yPercent: 104, duration: 16, stagger: 3, ease: 'power3.out' }, 78)
        .set({}, {}, DUSK_END);
      size(); ro.observe(stage); ro.observe(foot); seen.observe(stage); near.observe(el);
      gsap.ticker.add(tick);
    }
    return () => { left = true; quiet(); gsap.ticker.remove(tick); ro.disconnect(); near.disconnect(); seen.disconnect(); page.removeEventListener('still', lie); page.classList.remove('is-end'); tl?.revert(); show?.stop(); };
  });

  return (
    <footer ref={root} className="v5-dusk">
      <div className="v5-dusk-stage">
        <canvas aria-hidden="true" />
        <div className="v5-cabin" aria-hidden="true"><i className="v5-wall" /><i className="v5-pane" /><i className="v5-frame" /></div>
        <p className="v5-dusk-name" aria-label="Regent Travels">{['REGENT', 'TRAVELS'].map((word) => <span key={word} aria-hidden="true">{[...word].map((letter, i) => <i key={i}>{letter}</i>)}</span>)}</p>
      </div>
      <div className="v5-foot">
        <div className="v5-foot-lists">
          <div className="v5-foot-say"><h3>Until the next horizon</h3><p>Tell us where, and leave<br />the rest to us.</p></div>
          {LISTS.map(({ title, links }) => (
            <div key={title}><h3>{title}</h3><ul>{links.map(([label, href]) => <li key={label}><a href={href}><RollLabel text={label} /></a></li>)}</ul></div>
          ))}
        </div>
        <div className="v5-foot-end">
          <ul>{LEGAL.map(([label, href]) => <li key={label}><a href={href}><RollLabel text={label} /></a></li>)}<li>Map data © OpenStreetMap</li></ul>
          <p>Website designed by <a href="https://www.thepixelcollective.in/" target="_blank" rel="noopener" aria-label="The Pixel Collective, opens in a new tab">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/credit/pixel-collective.svg" width="209" height="16" alt="" /></a></p>
        </div>
      </div>
    </footer>
  );
}

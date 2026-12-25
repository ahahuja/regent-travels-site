'use client';
// PRD section 12, the footer (Arun approved the mockups, 25 Dec). The paper plane crosses the beach and leads us up through the clouds; above them REGENT TRAVELS
// rises before a late sun, and the links come up over the clouds. The horizon rides on top of them, so they fit any screen.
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

export function Dusk() {
  const root = useRef<HTMLElement>(null);

  usePage(() => {
    const el = root.current!, page = el.closest<HTMLElement>('.v5-page')!, stage = el.querySelector<HTMLElement>('.v5-dusk-stage')!, foot = el.querySelector<HTMLElement>('.v5-foot')!;
    const now: Evening = { line: 0.66, shade: 0, rise: 0, above: 0, cloud: 0, travel: 0, part: 0, far: 1.16 }, way = { sand: 0, sky: 0 }; // way: the plane over the sand, then above the clouds
    let show: Awaited<ReturnType<typeof evening>> | undefined, tl: gsap.core.Timeline | undefined, left = false, here = false, W = 1, H = 1, high = 0.14, line = 0;
    const mix = gsap.utils.interpolate, bend = (a: number, b: number, c: number, k: number) => mix(mix(a, b, k), mix(b, c, k), k);
    const flight = (time: number): Flight | undefined => {
      const asp = W / H, s = Math.min(asp, 1.8), k = way.sand, g = way.sky, bob = Math.sin(time * 0.9), sway = Math.sin(time * 0.63);
      if (!now.above) return k > 0 && k < 1 ? { // from the lower left, up towards us, its shadow left behind on the sand
        at: [bend(-0.24 * s, asp * 0.42, asp * 0.7, k), bend(1.16, 0.8, 0.3, k), mix(0.24, 0.62, k * k) * Math.min(s, 1.4)], nose: [0.72, mix(0.5, 0.72, k), mix(0.05, 0.42, k)], roof: [mix(-0.5, -0.1, k) + sway * 0.05, 0.15, 1],
        drop: [mix(0.03, 0.26, k), mix(0.05, 0.3, k)], dark: mix(0.5, 0.2, k), fog: gsap.utils.clamp(0, 1, now.cloud * 1.5 - 0.9),
      } : undefined;
      const rest = Math.max(0.58 - high - (asp > 0.8 ? 0.16 : 0.1), 0.2) + line - 0.58; // over the last letters, and up with them
      return g > 0 ? {
        at: [bend(asp * 0.1, asp * 0.3, asp * 0.76, g) + sway * 0.006, bend(1.2, 0.5, rest, g) + bob * 0.006, mix(0.75, 0.17, 1 - (1 - g) ** 2) * Math.min(s, 1.5) * (asp > 0.8 ? 1 : 1.5)], nose: [mix(0.35, 0.86, g), mix(0.75, 0.1, g) + bob * 0.03, -0.5], roof: [mix(-0.5, -0.15, g) + sway * 0.05, 0.8, mix(0.9, 0.62, g)],
        drop: [0, 0], dark: 0, fog: gsap.utils.clamp(0, 1, now.cloud * 1.5 - 0.9),
      } : undefined;
    };

    const follow = () => {
      if (!tl) return;
      const t = -el.getBoundingClientRect().top / stage.clientHeight * 100;
      tl.time(gsap.utils.clamp(0, DUSK_END, t));
      stage.style.visibility = t > 0 ? 'visible' : 'hidden';
      const top = foot.getBoundingClientRect().top / stage.clientHeight;
      now.shade = gsap.utils.clamp(0, 1, (1 - top) / 0.4); line = Math.min(now.line, top); // the links push the horizon up
      page.classList.toggle('is-end', t > DUSK_END && (line - high) * stage.clientHeight < 96); // no room left for the bar above the name
    };
    const quiet = onScroll(follow);
    const tick = (time: number) => { if (show && here && stage.style.visibility === 'visible') show.draw({ ...now, line }, flight(time), time); };
    const size = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (show && (w !== W || h !== H)) { W = w; H = h; high = show.size(w, h, parseFloat(getComputedStyle(foot).paddingLeft)); }
      follow();
    };
    const ro = new ResizeObserver(size), seen = new IntersectionObserver((all) => { here = all.at(-1)!.isIntersecting; });
    const lie = () => { // no motion, or no graphics card: the clouds as a picture
      if (left || el.classList.contains('is-flat')) return;
      tl?.revert(); tl = undefined; show?.stop(); show = undefined; near.disconnect(); seen.disconnect(); ro.disconnect(); page.classList.remove('is-end');
      stage.removeAttribute('style'); el.classList.add('is-flat');
    };
    const near = new IntersectionObserver(async (all) => { // fetched on the beach
      if (!all.at(-1)!.isIntersecting) return;
      near.disconnect();
      try {
        await document.fonts.ready;
        const made = await evening(el.querySelector('canvas')!, getComputedStyle(page).fontFamily, lie);
        if (left || el.classList.contains('is-flat')) { made.stop(); return; }
        show = made; size(); el.classList.add('is-ready');
      } catch { lie(); }
    }, { rootMargin: '250% 0px' });
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
        // the plane and its shadow cross the sand, and clouds close over it as we rise
        .to(way, { sand: 1, duration: 62 }, 0.01).to(now, { cloud: 1.5, duration: 38, ease: 'sine.in' }, 26).to(now, { travel: 1.5, duration: 84 }, 26)
        // above them they open from the top, and the plane is there again
        .set(now, { above: 1, part: 0 }, 64).to(now, { part: 1, duration: 14 }, 64).to(now, { cloud: -0.4, duration: 44, ease: 'sine.inOut' }, 66).set(now, { cloud: 0 }, 110.1)
        .to(now, { line: 0.58, far: 1, duration: 56, ease: 'sine.out' }, 64).to(way, { sky: 1, duration: 56, ease: 'sine.out' }, 74)
        .to(now, { rise: 1, duration: 40 }, 84)
        .set({}, {}, DUSK_END);
      ro.observe(stage); ro.observe(foot); seen.observe(stage); near.observe(el);
      gsap.ticker.add(tick);
    }
    return () => { left = true; quiet(); gsap.ticker.remove(tick); ro.disconnect(); near.disconnect(); seen.disconnect(); page.removeEventListener('still', lie); page.classList.remove('is-end'); tl?.revert(); show?.stop(); };
  });

  return (
    <footer ref={root} className="v5-dusk">
      <div className="v5-dusk-stage">
        <canvas aria-hidden="true" />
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

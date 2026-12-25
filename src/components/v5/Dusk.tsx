'use client';
// PRD section 12, the footer (Arun approved the mockups, 25 Dec). The last wave covers the beach, the view lifts from the water to a sunset, the sun goes
// down behind REGENT TRAVELS on the horizon, and the links come up over the dark sea. The horizon rides on top of them, so they fit any screen.
// Contact details are from regenttravels.net. All links are placeholders (Arun) except the credit. The short lines are draft copy.
import { useRef } from 'react';
import { gsap } from 'gsap';
import { onScroll, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { RollLabel } from '../RollLabel';
import { evening, type Evening } from './dusk';
import { DUSK_END } from './steps';
import { Hand, speak } from './Words';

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
    const now: Evening = { line: -0.2, cover: 0.1, sunY: 0.17, sunR: 0.08, night: 0, rise: 0, shade: 0 }, big = { up: 0 }; // up: the big sun is lifted until it clears the name
    let show: Awaited<ReturnType<typeof evening>> | undefined, tl: gsap.core.Timeline | undefined, left = false, here = false, W = 1, H = 1, high = 0.14, line = 0;

    const follow = () => {
      if (!tl) return;
      const t = -el.getBoundingClientRect().top / stage.clientHeight * 100;
      tl.time(gsap.utils.clamp(0, DUSK_END, t));
      stage.style.visibility = t > 0 ? 'visible' : 'hidden';
      line = Math.min(now.line, foot.getBoundingClientRect().top / stage.clientHeight); // the links push the horizon up
      page.classList.toggle('is-end', t > DUSK_END && (line - high) * stage.clientHeight < 96); // no room left for the bar above the name
    };
    const quiet = onScroll(follow);
    const tick = (time: number) => { if (show && here && stage.style.visibility === 'visible') show.draw({ ...now, line, sunY: now.sunY + big.up * Math.max(0, high - 0.115) }, time); };
    const size = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (show && (w !== W || h !== H)) { W = w; H = h; high = show.size(w, h, parseFloat(getComputedStyle(foot).paddingLeft)); }
      follow();
    };
    const ro = new ResizeObserver(size), seen = new IntersectionObserver((all) => { here = all.at(-1)!.isIntersecting; });
    const lie = () => { // no motion, or no graphics card: the sunset and the night as pictures
      if (left || el.classList.contains('is-flat')) return;
      tl?.revert(); tl = undefined; show?.stop(); show = undefined; near.disconnect(); seen.disconnect(); ro.disconnect(); page.classList.remove('is-end');
      stage.removeAttribute('style'); el.classList.add('is-flat');
    };
    const near = new IntersectionObserver(async (all) => { // fetched on the beach
      if (!all.at(-1)!.isIntersecting) return;
      near.disconnect();
      try {
        await document.fonts.ready;
        const made = await evening(el.querySelector('canvas')!, getComputedStyle(el.querySelector('.v5-big b')!).fontFamily, lie);
        if (left || el.classList.contains('is-flat')) { made.stop(); return; }
        show = made; size(); el.classList.add('is-ready');
      } catch { lie(); }
    }, { rootMargin: '250% 0px' });
    page.addEventListener('still', lie, { once: true });
    if (prefersReducedMotion() || page.classList.contains('is-still')) lie();
    else {
      gsap.set('.v5-until', { autoAlpha: 0 });
      tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
        // the view lifts from the water to the horizon, and gold runs over the sea towards us
        .to(now, { line: 0.61, duration: 72, ease: 'sine.inOut' }, 0).to(now, { cover: 1.9, duration: 62 }, 0)
        .to(now, { sunY: 0.09, duration: 100, ease: 'sine.out' }, 0).to(now, { shade: 1, duration: 26 }, 44)
        .set('.v5-until', { autoAlpha: 1 }, 56).add(speak('.v5-until', 26), 56)
        .to('.v5-until', { autoAlpha: 0, y: 34, duration: 11, ease: 'power2.in' }, 98).to(now, { shade: 0, duration: 22 }, 100)
        // the name stands up as the sun goes down behind it
        .to(now, { sunR: 0.154, sunY: 0.03, duration: 46, ease: 'sine.inOut' }, 104).to(big, { up: 1, duration: 46, ease: 'sine.inOut' }, 104).to(now, { line: 0.58, duration: 40, ease: 'sine.inOut' }, 104)
        .to(now, { rise: 1, duration: 40 }, 110)
        .to(now, { sunY: -0.18, duration: 34, ease: 'sine.in' }, 160).to(big, { up: 0, duration: 34, ease: 'sine.in' }, 160).to(now, { night: 1, duration: 42, ease: 'sine.inOut' }, 160)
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
        <div className="v5-beat v5-until">
          <h2 className="v5-big" aria-label="Until the next horizon"><Hand>Until the next</Hand> <b>horizon</b></h2>
          <p className="v5-text">There is always one more. We will be here when you are ready.</p>
        </div>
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

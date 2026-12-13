'use client';
// Section 4: Destinations as an airport departures board. Every one of Regent's 70 destination pages is a
// "departure": a split-flap row with a time, the country, a flight number, its region and a status. Region tabs
// re-sort the board and every changed letter flaps to its new value; the board pages itself every few seconds
// while it is on screen and nobody is using it. Hovering a row flips its status to EXPLORE. Each row is a plain
// link to the country's page on regenttravels.net. Server markup is the first page, fully readable without JS;
// under reduced motion letters change in place without flapping and the board does not page itself.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { departures, destinations, regions, type Region } from '@/data/destinations';
import { FlightCta } from './FlightCta';
import { RollLabel } from './RollLabel';
import { plain, rich } from './rich';

const ROWS = 8;
const W = { time: 5, dest: 19, flight: 6, region: 9, status: 10 } as const;
const REGION_CODE: Record<Region, string> = {
  Asia: 'ASIA', Europe: 'EUROPE', 'North America': 'N AMERICA', 'South America': 'S AMERICA', Africa: 'AFRICA', Australia: 'AUSTRALIA',
};
const STATUS = ['FINAL CALL', 'BOARDING', 'BOARDING', 'GATE OPEN', 'ON TIME', 'ON TIME', 'ON TIME', 'ON TIME'];
const CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:&.-'/";
const AUTO_MS = 8000;

const pad = (s: string, n: number) => s.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, n).padEnd(n, ' ');
const clock = (mins: number) => `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- one split-flap letter -------------------------------------------------------------------------------
// Four halves: the static top shows the next letter, the static bottom the previous one; the top leaf (old
// letter) falls away, then the bottom leaf (new letter) swings down over it. Letters only travel forwards
// through CHARSET, like a real Solari drum; long trips are shortened to the last few letters.
type FlapState = { cur: string; token: number; anims: Animation[] };
function Flap({ ch, delay, instant }: { ch: string; delay: number; instant: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [first] = useState(ch); // rendered once; later letters are set by the effect
  const st = useRef<FlapState>({ cur: ch, token: 0, anims: [] });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const s = st.current;
    const [top, bot, leafT, leafB] = Array.from(el.children).map((h) => h.firstElementChild as HTMLElement);
    const set = (b: HTMLElement, c: string) => { b.textContent = c; };
    const token = ++s.token;
    s.anims.forEach((a) => a.cancel()); s.anims = [];
    if (ch === s.cur && !instant) return;
    if (instant || reduced()) {
      [top, bot, leafT, leafB].forEach((b) => set(b, ch));
      (leafT.parentElement as HTMLElement).style.transform = 'rotateX(-90deg)';
      (leafB.parentElement as HTMLElement).style.transform = 'none';
      s.cur = ch;
      return;
    }
    // Path through the drum.
    const a = Math.max(0, CHARSET.indexOf(s.cur)), b = Math.max(0, CHARSET.indexOf(ch));
    const path: string[] = [];
    for (let i = (a + 1) % CHARSET.length; ; i = (i + 1) % CHARSET.length) { path.push(CHARSET[i]); if (i === b) break; }
    const steps = path.length > 7 ? path.slice(-(4 + ((a * 7 + b) % 4))) : path;
    const D = 96;
    let i = 0;
    const step = () => {
      if (s.token !== token) return;
      const from = s.cur, to = steps[i];
      set(top, to); set(bot, from); set(leafT, from); set(leafB, to);
      const pT = leafT.parentElement as HTMLElement, pB = leafB.parentElement as HTMLElement;
      pT.style.transform = ''; pB.style.transform = '';
      const t1 = pT.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }], { duration: D / 2, easing: 'ease-in', fill: 'forwards' });
      const t2 = pB.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }], { duration: D / 2, delay: D / 2, easing: 'cubic-bezier(.3,1.6,.6,1)', fill: 'forwards' });
      s.anims = [t1, t2];
      t2.onfinish = () => {
        if (s.token !== token) return;
        s.cur = to; set(bot, to);
        if (++i < steps.length) step();
      };
    };
    const t = window.setTimeout(step, delay);
    return () => window.clearTimeout(t);
  }, [ch, delay, instant]);

  return (
    <span className="fl" ref={ref} aria-hidden="true">
      <span className="fl__h fl__h--t"><b>{first}</b></span>
      <span className="fl__h fl__h--b"><b>{first}</b></span>
      <span className="fl__h fl__h--t fl__leaf"><b>{first}</b></span>
      <span className="fl__h fl__h--b fl__leaf fl__leaf--b"><b>{first}</b></span>
    </span>
  );
}

function Flaps({ text, row, col, instant, className }: { text: string; row: number; col: number; instant: boolean; className: string }) {
  return (
    <span className={`dep__col ${className}`}>
      {[...text].map((c, i) => <Flap key={i} ch={instant ? " " : c} instant={instant} delay={row * 55 + (col + i) * 16} />)}
    </span>
  );
}

// ---- the board ------------------------------------------------------------------------------------------------
type Filter = 'All' | Region;
const FILTERS: Filter[] = ['All', ...regions];

export function Departures() {
  const [filter, setFilter] = useState<Filter>('All');
  const [page, setPage] = useState(0);
  const [hover, setHover] = useState(-1);
  const [shown, setShown] = useState(true); // SSR: readable board; hidden (blank flaps) once JS knows it is off screen
  const [ist, setIst] = useState('--:--');
  const root = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const visible = useRef(false);

  const list = useMemo(() => {
    const all = destinations.map((d, gi) => ({ ...d, gi }));
    if (filter !== 'All') return all.filter((d) => d.region === filter);
    // All: deal the regions out in turn so every page mixes continents.
    const by = regions.map((r) => all.filter((d) => d.region === r));
    const out: typeof all = [];
    for (let i = 0; out.length < all.length; i++) by.forEach((g) => g[i] && out.push(g[i]));
    return out;
  }, [filter]);
  const pages = Math.ceil(list.length / ROWS);
  const rows = Array.from({ length: ROWS }, (_, r) => {
    const k = page * ROWS + r, d = list[k];
    if (!d) return null;
    return {
      ...d,
      time: clock(5 * 60 + 20 + k * 16 + ((k * 7) % 3) * 5),
      flight: `RT ${String((208 + d.gi * 17) % 1000).padStart(3, '0')}`,
      status: STATUS[r],
    };
  });

  // Blank the board until it scrolls into view, then flap everything in.
  useEffect(() => {
    const el = board.current;
    if (!el || reduced()) return;
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) setShown(false);
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      if (e.isIntersecting && e.intersectionRatio > 0.25) setShown(true);
    }, { threshold: [0, 0.25] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pages itself while on screen and idle.
  useEffect(() => {
    if (reduced() || pages < 2) return;
    const t = window.setInterval(() => {
      if (!visible.current || busy.current || document.hidden || !shown) return;
      setPage((p) => (p + 1) % pages);
    }, AUTO_MS);
    return () => window.clearInterval(t);
  }, [pages, shown, filter]);

  // Mumbai local time, on flaps.
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
    const tick = () => setIst(f.format(new Date()));
    tick();
    const t = window.setInterval(tick, 15000);
    return () => window.clearInterval(t);
  }, []);

  const choose = useCallback((f: Filter) => { setFilter(f); setPage(0); setHover(-1); }, []);
  const go = (d: number) => setPage((p) => (p + d + pages) % pages);
  const instant = !shown;
  const blank = (n: number) => ' '.repeat(n);

  return (
    <section id="destinations" className="dep" aria-labelledby="dep-title" ref={root}>
      <div className="dep__head">
        <div className="dep__intro">
          <p className="label">{departures.label}</p>
          <h2 id="dep-title" className="dep__title" aria-label={plain(departures.title)}><span aria-hidden="true">{rich(departures.title)}</span></h2>
        </div>
        <p className="dep__lead">{departures.lead}</p>
      </div>

      <div className="dep__tabs" role="group" aria-label="Filter destinations by region">
        {FILTERS.map((f) => {
          const n = f === 'All' ? destinations.length : destinations.filter((d) => d.region === f).length;
          return (
            <button key={f} type="button" className={`btn btn--line dep__tab${filter === f ? ' is-on' : ''}`} aria-pressed={filter === f} onClick={() => choose(f)}>
              <RollLabel text={f} /><sup>{n}</sup>
            </button>
          );
        })}
      </div>

      <div
        className="dep__board"
        ref={board}
        onMouseEnter={() => (busy.current = true)}
        onMouseLeave={() => { busy.current = false; setHover(-1); }}
        onFocus={() => (busy.current = true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) busy.current = false; }}
      >
        <div className="dep__bar">
          <p className="dep__name">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M2.5 19h19v2h-19v-2zm19.57-9.36c-.21-.8-1.04-1.28-1.84-1.06L14.92 10l-6.9-6.43-1.93.51 4.14 7.17-4.97 1.33-1.97-1.54-1.45.39 2.59 4.49L21 11.49c.81-.23 1.28-1.05 1.07-1.85z" /></svg>
            Departures
          </p>
          <p className="dep__clock"><span>Mumbai</span><Flaps text={pad(ist, 5)} row={0} col={0} instant={instant} className="dep__col--clock" /></p>
        </div>
        <div className="dep__cols" aria-hidden="true">
          <span className="dep__c--time">Time</span><span className="dep__c--dest">Destination</span><span className="dep__c--flight">Flight</span>
          <span className="dep__c--region">Region</span><span className="dep__c--status">Status</span>
        </div>
        <ol className="dep__rows" aria-live="polite" aria-label={`${filter === 'All' ? 'All destinations' : filter}, page ${page + 1} of ${pages}`}>
          {rows.map((d, r) => {
            const cells = (
              <>
                <Flaps text={d ? pad(d.time, W.time) : blank(W.time)} row={r} col={0} instant={instant} className="dep__c--time" />
                <Flaps text={d ? pad(d.name, W.dest) : blank(W.dest)} row={r} col={W.time + 1} instant={instant} className="dep__c--dest" />
                <Flaps text={d ? pad(d.flight, W.flight) : blank(W.flight)} row={r} col={W.time + W.dest + 2} instant={instant} className="dep__c--flight" />
                <Flaps text={d ? pad(REGION_CODE[d.region], W.region) : blank(W.region)} row={r} col={W.time + W.dest + W.flight + 3} instant={instant} className="dep__c--region" />
                <Flaps text={d ? pad(hover === r ? 'EXPLORE' : d.status, W.status) : blank(W.status)} row={hover === r ? 0 : r} col={hover === r ? 0 : W.time + W.dest + W.flight + W.region + 4} instant={instant}
                  className={`dep__c--status${d && hover !== r ? ` is-${d.status.split(' ')[0].toLowerCase()}` : ''}${hover === r ? ' is-explore' : ''}`} />
              </>
            );
            return (
              <li key={r} className="dep__row">
                {d ? (
                  <a href={d.href} className="dep__link" onMouseEnter={() => setHover(r)} onFocus={() => setHover(r)} onBlur={() => setHover(-1)}>
                    <span className="sr-only">{d.name}, {d.region}</span>
                    {cells}
                  </a>
                ) : <span className="dep__link is-empty">{cells}</span>}
              </li>
            );
          })}
        </ol>
        <div className="dep__foot">
          <div className="dep__pager">
            <button type="button" className="dep__arrow" onClick={() => go(-1)} aria-label="Previous page" disabled={pages < 2}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
            </button>
            <span className="dep__page">Page <b>{page + 1}</b> / {pages}</span>
            <button type="button" className="dep__arrow" onClick={() => go(1)} aria-label="Next page" disabled={pages < 2}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
            </button>
          </div>
          <p className="dep__note">{list.length} {list.length === 1 ? 'destination' : 'destinations'}{filter === 'All' ? '' : ` in ${filter}`}</p>
        </div>
      </div>

      <div className="dep__cta">
        <FlightCta href={departures.all.href} label={departures.all.label} />
      </div>
    </section>
  );
}

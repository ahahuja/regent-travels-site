'use client';
// Dawn driver. Scroll progress through the pinned section → the sunrise line's longitude, sweeping from the
// date line in the east to the west. One canvas: land dots (lit east of the line, dark west of it), a warm glow
// along the line, and pins. The pin dawn reached most recently shows its postcard; hovering a lit pin shows its
// own. On phones the map is wider than the screen and pans to follow the line. A second, scrubbed driver
// crossfades the section's ground cream → night → cream.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { dawn } from '@/data/site';
import { mapDots } from '@/data/mapDots';

gsap.registerPlugin(ScrollTrigger);
const NIGHT = [18, 24, 38]; // #121826
const TOP = 80, BOT = -60; // latitudes shown
const RAD = Math.PI / 180;
// The line leans a little with latitude, like the real terminator away from the equinox.
const lineLon = (L: number, lat: number) => L + 14 * Math.sin(lat * RAD);
// A section's ground, falling back to the page's when the section is transparent.
const ground = (n: Element | null) => {
  const c = n ? getComputedStyle(n).backgroundColor : '';
  const v = !c || /rgba\(.*,\s*0\)|transparent/.test(c) ? getComputedStyle(document.body).backgroundColor : c;
  return (v.match(/\d+(\.\d+)?/g) ?? ['247', '244', '239']).slice(0, 3).map(Number);
};

export function DawnMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.dw');
    if (!el) return;
    const reduced = prefersReducedMotion();
    const stage = el.querySelector<HTMLElement>('.dw__stage')!;
    const intro = el.querySelector<HTMLElement>('.dw__intro')!;
    const cv = el.querySelector<HTMLCanvasElement>('.dw__canvas')!;
    const card = el.querySelector<HTMLAnchorElement>('.dw__card')!;
    const sun = el.querySelector<HTMLElement>('.dw__sun span')!;
    const ctx = cv.getContext('2d')!;
    const pins = dawn.pins;
    const m = { W: 0, H: 0, x0: 0, y0: 0, w: 0, h: 0, phone: false };
    const s = { L: 180, hover: -1, shown: -2 };

    const px = (lon: number, lat: number) => [m.x0 + ((lon + 180) / 360) * m.w, m.y0 + ((TOP - lat) / (TOP - BOT)) * m.h];
    const layout = () => {
      const r = stage.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
      m.W = r.width; m.H = r.height; m.phone = r.width <= 760;
      cv.width = Math.round(m.W * dpr); cv.height = Math.round(m.H * dpr); cv.style.width = `${m.W}px`; cv.style.height = `${m.H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const top = intro.offsetTop + intro.offsetHeight + 16, bottom = m.H - (m.phone ? 96 : 88);
      const avail = Math.max(120, bottom - top), ratio = (TOP - BOT) / 360;
      m.w = m.phone ? m.W * 2.6 : m.W; // full bleed; phones get a wider map that pans
      m.h = m.w * ratio;
      m.y0 = m.phone ? bottom - m.h : top + Math.max(0, (avail - m.h) / 2);
      m.x0 = (m.W - m.w) / 2;
    };
    const show = (i: number) => {
      if (i === s.shown) return; s.shown = i;
      if (i < 0) { card.classList.remove('is-on'); return; }
      const p = pins[i];
      card.href = p.href;
      card.querySelector<HTMLImageElement>('.dw__img')!.src = p.img;
      card.querySelector('.dw__reg')!.textContent = p.region;
      card.querySelector('.dw__name')!.textContent = p.name;
      card.style.setProperty('--nm', p.name.length > 12 ? '0.62' : '1');
      card.setAttribute('aria-label', `Explore ${p.name}`);
      sun.textContent = p.name;
      card.classList.remove('is-on'); void card.offsetWidth; card.classList.add('is-on'); // replay the pop
    };
    const draw = () => {
      const { W, H } = m, L = s.L;
      // Phones: pan so the line sits a little right of centre.
      if (m.phone) m.x0 = Math.max(W - m.w, Math.min(0, W * 0.58 - ((L + 180) / 360) * m.w));
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < mapDots.length; i += 2) {
        const lon = mapDots[i] / 10, lat = mapDots[i + 1] / 10;
        const [x, y] = px(lon, lat); if (x < -4 || x > W + 4) continue;
        const age = lon - lineLon(L, lat); // degrees since sunrise; the newest light is warmest
        const hot = age > 0 && age < 30, r = hot ? 1.4 : 1;
        ctx.fillStyle = age <= 0 ? 'rgba(242,233,218,0.2)' : hot ? `rgb(255,${Math.round(110 + age * 3.6)},${Math.round(60 + age * 4)})` : 'rgba(255,228,190,0.92)';
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // The line itself.
      if (L < 180 && L > -180) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.shadowColor = '#ff7a3d';
        ctx.beginPath();
        for (let lat = TOP; lat >= BOT; lat -= 5) { const [x, y] = px(lineLon(L, lat), lat); if (lat === TOP) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        // Soft wide bloom, then a bright core: the sunrise should read from across the room.
        for (const [w, a, b] of [[70, 0.07, 60], [28, 0.16, 40], [8, 0.35, 24], [2, 1, 14]]) {
          ctx.lineWidth = w; ctx.shadowBlur = b; ctx.strokeStyle = w === 2 ? 'rgb(255,214,170)' : `rgba(255,122,61,${a})`; ctx.stroke();
        }
        ctx.restore();
      }
      // Pins; the newest one dawn has reached is "current".
      let cur = -1, curLon = 999;
      pins.forEach((p, i) => {
        const [x, y] = px(p.at[0], p.at[1]); const lit = p.at[0] > lineLon(L, p.at[1]);
        if (lit && p.at[0] < curLon) { curLon = p.at[0]; cur = i; }
        ctx.fillStyle = lit ? 'rgba(255,138,92,0.22)' : 'rgba(255,138,92,0.07)'; ctx.beginPath(); ctx.arc(x, y, lit ? 10 : 7, 0, 7); ctx.fill();
        ctx.fillStyle = lit ? '#ff8a5c' : 'rgba(255,138,92,0.35)'; ctx.beginPath(); ctx.arc(x, y, lit ? 4.2 : 3, 0, 7); ctx.fill();
      });
      const act = s.hover >= 0 ? s.hover : cur;
      if (act >= 0) {
        const [x, y] = px(pins[act].at[0], pins[act].at[1]);
        ctx.strokeStyle = '#ff8a5c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.stroke();
        if (!m.phone) {
          const cw = card.offsetWidth, ch = card.offsetHeight, right = x + 24 + cw < W - 16;
          card.style.translate = `${right ? x + 24 : x - 24 - cw}px ${Math.max(16, Math.min(y - ch - 20, H - ch - 96))}px`;
        }
      }
      show(act);
    };
    const near = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      let best = -1, bd = 20 * 20;
      pins.forEach((p, i) => {
        if (p.at[0] <= lineLon(s.L, p.at[1])) return; // only places the sun has reached
        const [x, y] = px(p.at[0], p.at[1]); const d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; best = i; }
      });
      return best;
    };
    const move = (e: PointerEvent) => { const i = near(e); cv.style.cursor = i >= 0 ? 'pointer' : ''; if (i !== s.hover) { s.hover = i; draw(); } };
    const click = (e: PointerEvent) => { const i = near(e); if (i >= 0) location.href = pins[i].href; };
    cv.addEventListener('pointermove', move); cv.addEventListener('click', click as EventListener);

    layout();
    let fade: ScrollTrigger[] = [];
    let sweep: ScrollTrigger | null = null;
    if (reduced) { s.L = -200; draw(); }
    else {
      el.classList.add('is-live'); layout();
      sweep = ScrollTrigger.create({
        trigger: el.querySelector('.dw__pin'), start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: (t) => { s.L = 180 - t.progress * 380; draw(); }, onRefresh: (t) => { layout(); s.L = 180 - t.progress * 380; draw(); },
      });
      s.L = 180 - sweep.progress * 380; draw();
      const a = ground(el.previousElementSibling), b = ground(el.nextElementSibling);
      const st = { in: 0, out: 0 };
      const paint = () => {
        const k = Math.min(st.in, 1 - st.out), from = st.out > 0 ? b : a;
        el.style.backgroundColor = `rgb(${from.map((f, i) => Math.round(f + (NIGHT[i] - f) * k)).join(',')})`;
        el.style.setProperty('--night', String(k));
        if (k > 0.5) el.dataset.tone = 'dark'; else delete el.dataset.tone;
      };
      fade = [
        ScrollTrigger.create({ trigger: el, start: 'top 90%', end: 'top 30%', scrub: true, onUpdate: (t) => { st.in = t.progress; paint(); } }),
        ScrollTrigger.create({ trigger: el, start: 'bottom 70%', end: 'bottom 10%', scrub: true, onUpdate: (t) => { st.out = t.progress; paint(); } }),
      ];
      paint();
    }
    const ro = new ResizeObserver(() => { layout(); draw(); }); ro.observe(stage);
    return () => {
      sweep?.kill(); fade.forEach((f) => f.kill()); ro.disconnect();
      cv.removeEventListener('pointermove', move); cv.removeEventListener('click', click as EventListener);
      el.classList.remove('is-live'); el.style.cssText = ''; delete el.dataset.tone;
    };
  });
  return null;
}

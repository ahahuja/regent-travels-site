'use client';
// Night globe driver. One canvas, drawn on the GSAP ticker while the section is on screen: an orthographic
// projection of precomputed land dots, great-circle arcs from Mumbai, and pins. Hover, tap or the list picks a
// pin and shows its postcard; drag spins. A second, scrubbed driver crossfades the section cream → night → cream.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { globe } from '@/data/site';
import { globeDots } from '@/data/globeDots';

gsap.registerPlugin(ScrollTrigger);
const RAD = Math.PI / 180;
const NIGHT = [18, 24, 38]; // #121826
// A section's ground, falling back to the page's when the section is transparent.
const ground = (n: Element | null) => {
  const c = n ? getComputedStyle(n).backgroundColor : '';
  const v = !c || /rgba\(.*,\s*0\)|transparent/.test(c) ? getComputedStyle(document.body).backgroundColor : c;
  return (v.match(/\d+(\.\d+)?/g) ?? ['247', '244', '239']).slice(0, 3).map(Number);
};
const vec = ([lon, lat]: [number, number]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];

export function GlobeMotion() {
  usePage(() => {
    const el = document.querySelector<HTMLElement>('.gl');
    if (!el) return;
    const reduced = prefersReducedMotion();
    const box = el.querySelector<HTMLElement>('.gl__globe')!;
    const cv = el.querySelector<HTMLCanvasElement>('.gl__canvas')!;
    const card = el.querySelector<HTMLAnchorElement>('.gl__card')!;
    const ctx = cv.getContext('2d')!;
    const pins = globe.pins.map((p) => ({ ...p, v: vec(p.at) }));
    const home = vec(globe.home.at);
    // Arcs: 48 points along each great circle (slerp), as unit vectors.
    const arcs = pins.map((p) => {
      const om = Math.acos(Math.min(1, home[0] * p.v[0] + home[1] * p.v[1] + home[2] * p.v[2]));
      return Array.from({ length: 49 }, (_, k) => {
        const t = k / 48, a = Math.sin((1 - t) * om) / Math.sin(om), b = Math.sin(t * om) / Math.sin(om);
        return [a * home[0] + b * p.v[0], a * home[1] + b * p.v[1], a * home[2] + b * p.v[2]];
      });
    });
    const dots: number[][] = [];
    for (let i = 0; i < globeDots.length; i += 2) dots.push(vec([globeDots[i] / 10, globeDots[i + 1] / 10]));

    const s = { lam: 60, phi: 18, active: -1, drag: false, on: false, size: 0, R: 0 };
    let leaveT = 0;
    // Project a unit vector: returns [x, y, depth] in CSS px (depth > 0 is the front).
    const proj = (v: number[]) => {
      const cl = Math.cos(s.lam * RAD), sl = Math.sin(s.lam * RAD), cp = Math.cos(s.phi * RAD), sp = Math.sin(s.phi * RAD);
      const x1 = v[0] * cl + v[1] * sl, y1 = -v[0] * sl + v[1] * cl; // rotate about z so lam faces us
      const d = x1 * cp + v[2] * sp, z = -x1 * sp + v[2] * cp; // tilt so phi faces us
      return [s.size / 2 + y1 * s.R, s.size / 2 - z * s.R, d];
    };
    const resize = () => {
      const r = box.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
      s.size = r.width; s.R = r.width * 0.42;
      cv.width = cv.height = Math.round(r.width * dpr); cv.style.width = cv.style.height = `${r.width}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      const { size, R } = s, c = size / 2;
      ctx.clearRect(0, 0, size, size);
      ctx.save(); ctx.shadowColor = 'rgba(109,140,255,0.45)'; ctx.shadowBlur = R * 0.16;
      const g = ctx.createRadialGradient(c - R * 0.3, c - R * 0.35, R * 0.1, c, c, R);
      g.addColorStop(0, '#26314b'); g.addColorStop(1, '#0d121d');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = 'rgba(242,233,218,0.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.stroke();
      ctx.fillStyle = '#f2e9da';
      for (const v of dots) { const [x, y, d] = proj(v); if (d > 0) { ctx.globalAlpha = 0.15 + d * 0.5; ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8); } }
      ctx.globalAlpha = 1;
      arcs.forEach((a, i) => {
        const on = i === s.active;
        ctx.strokeStyle = on ? '#ff8a5c' : 'rgba(255,138,92,0.65)'; ctx.lineWidth = on ? 2.4 : 1.2; ctx.setLineDash(on ? [] : [3, 4]);
        if (on) { ctx.shadowColor = '#ff8a5c'; ctx.shadowBlur = 10; }
        ctx.beginPath(); let pen = false;
        for (const v of a) { const [x, y, d] = proj(v); if (d > 0) { if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y); pen = true; } else pen = false; }
        ctx.stroke(); ctx.shadowBlur = 0;
      });
      ctx.setLineDash([]);
      pins.forEach((p, i) => {
        const [x, y, d] = proj(p.v); if (d <= 0) return; const on = i === s.active;
        ctx.fillStyle = `rgba(255,138,92,${on ? 0.28 : 0.18})`; ctx.beginPath(); ctx.arc(x, y, on ? 15 : 9, 0, 7); ctx.fill();
        ctx.fillStyle = '#ff8a5c'; ctx.beginPath(); ctx.arc(x, y, on ? 5.5 : 3.6, 0, 7); ctx.fill();
      });
      const [hx, hy, hd] = proj(home);
      if (hd > 0) {
        ctx.fillStyle = '#f7f4ef'; ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(247,244,239,0.4)'; ctx.beginPath(); ctx.arc(hx, hy, 11, 0, 7); ctx.stroke();
        ctx.fillStyle = '#f7f4ef'; ctx.font = '600 11px var(--f-body), sans-serif'; ctx.fillText(`${globe.home.code} · HOME`, hx + 16, hy + 4);
      }
      // The postcard follows its pin; it hides if the pin turns away.
      if (s.active >= 0 && !matchMedia('(max-width: 760px)').matches) {
        const [x, y, d] = proj(pins[s.active].v);
        card.style.translate = `${Math.min(x + 18, size - card.offsetWidth * 0.6)}px ${Math.max(y - card.offsetHeight - 18, -size * 0.1)}px`;
        card.classList.toggle('is-on', d > 0.05);
      }
    };
    const pick = (i: number, turn = false) => {
      if (i === s.active && !turn) return;
      s.active = i; clearTimeout(leaveT);
      if (i < 0) { card.classList.remove('is-on'); return; }
      const p = pins[i];
      card.href = p.href;
      card.querySelector<HTMLImageElement>('.gl__img')!.src = p.img;
      card.querySelector('.gl__reg')!.textContent = p.region;
      card.querySelector('.gl__name')!.textContent = p.name;
      card.setAttribute('aria-label', `Explore ${p.name}`);
      card.classList.add('is-on');
      if (turn) gsap.to(s, { lam: p.at[0] - 18, phi: Math.max(-35, Math.min(40, p.at[1] * 0.7)), duration: reduced ? 0 : 1.2, ease: 'power3.inOut', onUpdate: draw });
      if (reduced) draw();
    };
    const near = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      let best = -1, bd = 22 * 22;
      pins.forEach((p, i) => { const [x, y, d] = proj(p.v); const dd = (x - mx) ** 2 + (y - my) ** 2; if (d > 0 && dd < bd) { bd = dd; best = i; } });
      return best;
    };
    let lx = 0, ly = 0, moved = 0;
    const down = (e: PointerEvent) => { s.drag = true; lx = e.clientX; ly = e.clientY; moved = 0; };
    const move = (e: PointerEvent) => {
      if (s.drag) {
        const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
        s.lam -= dx * 0.35; s.phi = Math.max(-60, Math.min(60, s.phi + dy * 0.35)); if (reduced) draw(); return;
      }
      if (e.pointerType === 'mouse') { const i = near(e); if (i >= 0) pick(i); cv.style.cursor = i >= 0 ? 'pointer' : 'grab'; }
    };
    const up = (e: PointerEvent) => {
      s.drag = false;
      if (moved < 6) { const i = near(e); if (i >= 0) { if (e.pointerType === 'mouse' && i === s.active) location.href = pins[i].href; else pick(i); } else pick(-1); }
    };
    const leave = () => { s.drag = false; leaveT = window.setTimeout(() => { if (!card.matches(':hover')) pick(-1); }, 700); };
    const list = (e: Event) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-i]'); if (b) pick(+b.dataset.i!, true); };
    cv.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    cv.addEventListener('pointerleave', leave); card.addEventListener('pointerleave', leave);
    el.addEventListener('click', list); el.addEventListener('focusin', list);

    const tick = (_t: number, dt: number) => { if (!s.drag && s.active < 0) s.lam += dt * 0.004; draw(); };
    resize(); draw();
    const ro = new ResizeObserver(() => { resize(); draw(); }); ro.observe(box);
    const view = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top',
      onToggle: (t) => { s.on = t.isActive; if (reduced) return; if (t.isActive) gsap.ticker.add(tick); else gsap.ticker.remove(tick); } });

    // Crossfade: from the section above's ground to night, then to the section below's ground.
    let fade: ScrollTrigger[] = [];
    if (!reduced) {
      el.classList.add('is-live');
      const a = ground(el.previousElementSibling);
      const b = ground(el.nextElementSibling);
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
    return () => {
      gsap.ticker.remove(tick); view.kill(); fade.forEach((f) => f.kill()); ro.disconnect(); clearTimeout(leaveT);
      cv.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      cv.removeEventListener('pointerleave', leave); card.removeEventListener('pointerleave', leave);
      el.removeEventListener('click', list); el.removeEventListener('focusin', list);
      el.classList.remove('is-live'); el.style.cssText = ''; delete el.dataset.tone;
    };
  });
  return null;
}

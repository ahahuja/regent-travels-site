'use client';
// Motion for the hero (markup lives in the server component Hero.tsx, so split text never re-hydrates).
// Section 1, "Window seat". A cabin wall with one window. On load the shade lifts on a dusk sky;
// on scroll the window opens out until the sky fills the screen, handing over to Experiences.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ease, isTouch, prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';

gsap.registerPlugin(ScrollTrigger);

export function HeroMotion() {

  usePage(({ intro }) => {
    const el = document.querySelector<HTMLElement>('.hero');
    if (!el) return;
    const q = gsap.utils.selector(el);
    const stage = q('.hero__stage')[0] as HTMLElement;
    const hole = q('.hero__hole')[0] as HTMLElement;
    const view = q('.hero__view')[0] as HTMLElement;
    const shade = q('.hero__shade')[0] as HTMLElement;

    // Idle life: clouds drift at three depths, the wing beacon blinks, stars twinkle.
    const drift = [
      gsap.to(q('[data-band="far"]'), { xPercent: -50, duration: 260, ease: 'none', repeat: -1 }),
      gsap.to(q('[data-band="mid"]'), { xPercent: -50, duration: 150, ease: 'none', repeat: -1 }),
      gsap.to(q('[data-band="near"]'), { xPercent: -50, duration: 80, ease: 'none', repeat: -1 }),
    ];
    gsap.to(q('.sky__beacon'), { opacity: 0.1, duration: 0.12, repeat: -1, repeatDelay: 1.3, yoyo: true, ease: 'none' });
    gsap.to(q('.sky__star'), { opacity: 0.3, duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: { each: 0.7, from: 'random' } });
    if (prefersReducedMotion()) { drift.forEach((t) => t.pause()); return; }

    // Pause the idle loops when the stage is off screen.
    ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top',
      onToggle: (s) => drift.forEach((t) => (s.isActive ? t.play() : t.pause())),
    });

    // Intro: the shade lifts.
    gsap.set(shade, { yPercent: -8 });
    intro.add(gsap.to(shade, { yPercent: -102, duration: 1.8, ease: ease.inOut }), 0.15);
    intro.add(gsap.from(q('.hero__bezel'), { autoAlpha: 0, duration: 1.2, ease: ease.soft }), 0);
    intro.add(gsap.from(q('[data-hero-in]'), { y: 24, autoAlpha: 0, duration: 1.1, ease: ease.out, stagger: 0.06 }), 0.6);

    // Clip the full-stage sky to the window's opening, then open it to the whole screen.
    const holeInset = () => {
      const s = stage.getBoundingClientRect();
      const h = hole.getBoundingClientRect();
      const r = Math.min(h.width, h.height) * 0.46;
      return `inset(${h.top - s.top}px ${s.right - h.right}px ${s.bottom - h.bottom}px ${h.left - s.left}px round ${r}px)`;
    };
    // In the window the scene is framed small (horizon, sun and wingtip inside the opening);
    // as the window opens it settles to full size. Origin = the opening's centre.
    const sky = q('.sky')[0] as HTMLElement;
    const S0 = 0.58;
    const framing = () => {
      const s = stage.getBoundingClientRect();
      const h = hole.getBoundingClientRect();
      const hx = h.left - s.left + h.width / 2 + 24;
      const hy = h.top - s.top + h.height / 2 + 24;
      const W = s.width + 48, H = s.height + 48;
      return {
        transformOrigin: `${hx}px ${hy}px`,
        x: -S0 * (0.62 * W - hx) - 0.12 * h.width,
        y: 0.04 * h.height - S0 * (0.62 * H - hy),
        scale: S0,
      };
    };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
    });
    tl.fromTo(view, { clipPath: holeInset }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.62, ease: 'power2.in' }, 0)
      .fromTo(sky, { x: () => framing().x, y: () => framing().y, scale: S0, transformOrigin: () => framing().transformOrigin },
        { x: 0, y: 0, scale: 1, duration: 0.62, ease: 'power2.in' }, 0)
      .to(q('.hero__frame'), { scale: 1.5, autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, 0.02)
      .to(q('.hero__copy'), { yPercent: -18, autoAlpha: 0, duration: 0.3 }, 0)
      .to(q('.hero__meta'), { autoAlpha: 0, duration: 0.2 }, 0)
      .fromTo(q('[data-after]'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.2, stagger: 0.05 }, 0.68);

    // Lean toward the window: the view shifts slightly against the pointer (parallax depth).
    if (isTouch()) return;
    const sx = gsap.quickTo(q('.sky__inner'), 'x', { duration: 1.2, ease: 'power3.out' });
    const sy = gsap.quickTo(q('.sky__inner'), 'y', { duration: 1.2, ease: 'power3.out' });
    const move = (e: PointerEvent) => {
      sx((e.clientX / innerWidth - 0.5) * -28);
      sy((e.clientY / innerHeight - 0.5) * -16);
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  });

  return null;
}

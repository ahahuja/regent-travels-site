'use client';
// Fixed bottom "plan with AI" bar (after the jiro.build Tripleo template). The empty field types out trip ideas
// in turn; "+" opens them as tappable chips; the mic dictates where the browser supports speech; the plane sends.
// It rises in after the page intro, steps aside while scrolling down (so it never sits on content) and returns
// on scroll up or when focused.
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/engine';
import { usePage } from '@/engine/next';
import { askBar } from '@/data/site';

gsap.registerPlugin(ScrollTrigger);

type Rec = { start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; lang: string; interimResults: boolean };

const Plane = ({ cls }: { cls: string }) => (
  <svg className={`cta__plane ${cls}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
  </svg>
);

export function AskBar() {
  const root = useRef<HTMLFormElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const rec = useRef<Rec | null>(null);
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [canTalk, setCanTalk] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    setCanTalk(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  usePage(() => {
    const bar = root.current, g = ghost.current;
    if (!bar || !g) return;
    const list = askBar.suggestions;
    if (prefersReducedMotion()) { g.textContent = list[0]; return; }
    // Typewriter on the GSAP clock: type, hold, delete, next.
    const tl = gsap.timeline({ repeat: -1 });
    list.forEach((text) => {
      const o = { n: 0 };
      const draw = () => { g.textContent = text.slice(0, Math.round(o.n)); };
      tl.to(o, { n: text.length, duration: text.length * 0.045, ease: 'none', onUpdate: draw })
        .to(o, { n: 0, duration: text.length * 0.018, ease: 'none', onUpdate: draw }, '+=1.8')
        .to({}, { duration: 0.35 });
    });
    // Rise in once the hero intro has started.
    gsap.fromTo(bar, { yPercent: 160, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.out', delay: 1.4, clearProps: 'all' });
    // Step aside while scrolling down, back on scroll up (never while the field is in use).
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => {
      if (bar.contains(document.activeElement)) return;
      bar.classList.toggle('is-away', s.direction === 1 && s.scroll() > 80);
    } });
    return () => tl.kill();
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const brief = value.trim() || ghost.current?.textContent || '';
    try { sessionStorage.setItem('regent:brief', brief); } catch {}
    location.hash = askBar.action;
  };

  const talk = () => {
    if (listening) { rec.current?.stop(); return; }
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) return;
    const r = new R(); rec.current = r;
    r.lang = 'en-IN'; r.interimResults = true;
    r.onresult = (ev) => setValue(Array.from(ev.results).map((x) => x[0].transcript).join(''));
    r.onend = () => setListening(false);
    setListening(true); r.start();
  };

  return (
    <form ref={root} className={`askbar${value ? ' has-value' : ''}${open ? ' is-open' : ''}`} onSubmit={submit} role="search" aria-label="Plan a trip with AI">
      <ul className="askbar__ideas" id="askbar-ideas" hidden={!open}>
        {askBar.suggestions.map((s) => (
          <li key={s}><button type="button" className="askbar__idea" onClick={() => { setValue(s); setOpen(false); input.current?.focus(); }}>{s}</button></li>
        ))}
      </ul>
      <div className="askbar__field">
        <button type="button" className="askbar__btn askbar__plus" aria-label="Show trip ideas" aria-expanded={open} aria-controls="askbar-ideas" onClick={() => setOpen((o) => !o)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
        <label className="askbar__label">
          <span className="sr-only">{askBar.label}</span>
          <input ref={input} className="askbar__input" type="text" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" enterKeyHint="send" />
          <span className="askbar__ghost" aria-hidden="true"><span ref={ghost}>{askBar.suggestions[0]}</span><i className="askbar__caret" /></span>
        </label>
        {canTalk && (
          <button type="button" className={`askbar__btn askbar__mic${listening ? ' is-on' : ''}`} aria-label={listening ? 'Stop dictation' : 'Speak your trip'} aria-pressed={listening} onClick={talk}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        )}
        <button type="submit" className="cta askbar__send" aria-label="Start planning">
          <span className="cta__icon"><Plane cls="cta__plane--a" /><Plane cls="cta__plane--b" /></span>
        </button>
      </div>
    </form>
  );
}

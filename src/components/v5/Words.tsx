'use client';
// The words of /v5: the handwriting, and how a block of words arrives.
import { type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { NIB, PEN } from './pen';

gsap.registerPlugin(SplitText);
gsap.config({ nullTargetWarn: false }); // not every block has all three kinds of words

/** The handwritten line, written along the path of the pen. Without motion the plain text inside it shows. */
export function Hand({ children }: { children: string }) {
  return (
    <i className="v5-hand">
      <svg viewBox="0 -100 100 100" aria-hidden="true">
        <mask id={`pen-${children.replaceAll(' ', '-')}`} maskUnits="userSpaceOnUse" x="-400" y="-1400" width="9000" height="2400">
          {PEN[children].map(([d, s, l]) => <path key={s} d={d} pathLength={1} strokeWidth={NIB} style={{ '--s': s, '--l': l } as CSSProperties} />)}
        </mask>
        <text mask={`url(#pen-${children.replaceAll(' ', '-')})`}>{children}</text>
      </svg>
      <span>{children}</span>
    </i>
  );
}

// What waits for its turn is transparent, never visibility: hidden, so that screen readers and the Tab key reach all of it.
// Every scene speaks the same way: the pen writes, the capitals come up letter by letter from behind their own line, the sentence follows.
export const speak = (sel: string, duration: number) => {
  const words = SplitText.create(`${sel} b`, { type: 'words,chars', aria: 'none' });
  return gsap.timeline({ defaults: { immediateRender: true } })
    .fromTo(`${sel} .v5-hand`, { '--w': 0 }, { '--w': 1, duration: duration * 0.7, ease: 'sine.inOut' }, 0)
    .fromTo(words.words, { clipPath: 'inset(-20% -20% 0% -20%)' }, { clipPath: 'inset(-20% -20% 0% -20%)', duration: duration * 0.9 }, 0)
    .set(words.words, { clipPath: 'none' }, duration * 0.9)
    .fromTo(words.chars, { yPercent: 115, rotate: 5 }, { yPercent: 0, rotate: 0, duration: duration * 0.5, stagger: { amount: duration * 0.35 }, ease: 'power3.out' }, 0)
    .fromTo(`${sel} .v5-text`, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: duration * 0.45, ease: 'power2.out' }, duration * 0.55);
};

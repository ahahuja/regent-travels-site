'use client';
// A row of covers that runs past the edge of the page: swipe, wheel, arrow keys, or the two buttons.
import { useRef, useState, type ReactNode } from 'react';

export function Rail({ label, head, children }: { label: string; head: ReactNode; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState<'start' | 'middle' | 'end'>('start');
  const go = (dir: number) => {
    const el = list.current!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.firstElementChild!.clientWidth * 2, behavior: calm ? 'auto' : 'smooth' });
  };
  return (
    <>
      <div className="v4-wrap v4-split v4-opens">
        {head}
        <div className="v4-rail__go">
          <button type="button" className="v4-btn" disabled={at === 'start'} onClick={() => go(-1)}>Previous</button>
          <button type="button" className="v4-btn" disabled={at === 'end'} onClick={() => go(1)}>Next</button>
        </div>
      </div>
      <ul ref={list} className="v4-rail" tabIndex={0} aria-label={label}
        onScroll={({ currentTarget: el }) => setAt(el.scrollLeft < 2 ? 'start' : el.scrollLeft > el.scrollWidth - el.clientWidth - 2 ? 'end' : 'middle')}>{children}</ul>
    </>
  );
}

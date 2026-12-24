'use client';
// One review at a time, over the place it is about.
import { useState } from 'react';
import { v3 } from '@/data/v3';
import { Photo } from './Photo';

export function Reviews() {
  const [on, setOn] = useState(0);
  return (
    <section id="reviews" className="v3-reviews" data-tone="dark" aria-labelledby="v3-reviews-title">
      <h2 id="v3-reviews-title" className="sr-only">What travellers say</h2>
      {v3.reviews.map((r, i) => (
        <figure key={r.name} className={i === on ? 'is-on' : ''} aria-hidden={i !== on}>
          <Photo photo={r.photo} />
          <blockquote>{r.quote}</blockquote>
          <figcaption>{r.name}</figcaption>
        </figure>
      ))}
      <div className="v3-reviews__nav" role="group" aria-label="Choose a review by place">
        {v3.reviews.map((r, i) => <button key={r.stamp} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>{r.stamp}</button>)}
      </div>
    </section>
  );
}

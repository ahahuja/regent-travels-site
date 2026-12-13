// Tiny inline markup for headlines: *text* sets the words in the display italic (used by /v3).
import { Fragment, type ReactNode } from 'react';

export function segments(text: string): { t: string; it: boolean }[] {
  return text.split(/(\*[^*]+\*)/).filter(Boolean).map((s) => (s.startsWith('*') ? { t: s.slice(1, -1), it: true } : { t: s, it: false }));
}
export function rich(text: string): ReactNode {
  return segments(text).map((s, i) => (s.it ? <em key={i} className="it">{s.t}</em> : <Fragment key={i}>{s.t}</Fragment>));
}
export const plain = (text: string) => text.replace(/\*/g, '');

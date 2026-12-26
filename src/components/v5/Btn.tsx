import { RollLabel } from '../RollLabel';

// at: see reach() in Horizon.tsx.
// The one button of /v5: a pill that lets go of a round arrow when you reach for it, while its letters roll.
export function Btn({ className = '', href = '#plan', at, children }: { className?: string; href?: string; at?: number; children: string }) {
  return (
    <a className={`v5-btn ${className}`} href={href} data-at={at}>
      <RollLabel text={children} />
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </a>
  );
}

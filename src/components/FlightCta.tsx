// Main call to action (after jeskojets.com): a rounded label pill with a separate round badge holding a plane.
// On hover/focus the pill fills from below and the label rolls, while the plane flies out top-right
// and a second plane glides in from bottom-left. Used only for the primary CTAs ("Plan a trip", "Plan my journey").
import { RollLabel } from './RollLabel';

type Props = { href: string; label: string; className?: string; magnetic?: number };

const Plane = ({ cls }: { cls: string }) => (
  <svg className={`cta__plane ${cls}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
  </svg>
);

export function FlightCta({ href, label, className = '', magnetic = 0.2 }: Props) {
  return (
    <a href={href} className={`cta ${className}`} data-magnetic={magnetic} aria-label={label}>
      <span className="btn btn--solid cta__pill" aria-hidden="true"><RollLabel text={label} /></span>
      <span className="cta__icon" aria-hidden="true">
        <Plane cls="cta__plane--a" />
        <Plane cls="cta__plane--b" />
      </span>
    </a>
  );
}

// The one button of /v5: a pill that lets go of a round arrow when you reach for it.
export function Btn({ className = '', children }: { className?: string; children: string }) {
  return (
    <a className={`v5-btn ${className}`} href="#plan">
      <span>{children}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </a>
  );
}

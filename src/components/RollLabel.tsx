// Button label that "rolls" letter by letter on hover (after jeskojets.com): each letter slides up and out
// while its copy slides in from below, ~20ms apart. Screen readers get the plain label once.
export function RollLabel({ text }: { text: string }) {
  return (
    <span className="roll">
      <span className="sr-only">{text}</span>
      {[...text].map((c, i) => {
        const ch = c === ' ' ? ' ' : c;
        return (
          <span key={i} className="roll__c" style={{ ['--i' as string]: i }} aria-hidden="true">
            <span>{ch}</span>
            <span>{ch}</span>
          </span>
        );
      })}
    </span>
  );
}

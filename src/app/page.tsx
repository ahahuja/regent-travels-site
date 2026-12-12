import { Hero } from '@/components/Hero';

export default function Home() {
  return (
    <>
      <Hero />
      {/* Next sections are built one at a time, each approved before the next. */}
      <section id="experiences" className="next-placeholder" aria-label="Experiences (coming next)">
        <p className="label">Section 2: Experiences, coming next</p>
      </section>
    </>
  );
}

# Regent Travels: homepage redesign

## Concept card
- Idea: the homepage is one flight. You start in a window seat and end when the shade comes down on the Regent logo.
- Metaphor: a long-haul cabin at dusk (window, shade, boarding pass, departures board, passport stamps).
- Signature: hero window opens out to a full-screen sky on scroll; CTA reverses it (shade closes, window shrinks, logo revealed).
- Emotion: the calm thrill of take-off at golden hour.
- Motion verb: "glide and settle" (long expo eases, nothing bounces); labels roll like a departures flap.
- Screenshot: the full-bleed dusk over a sea of clouds with the wingtip beacon.

## System
- Palette: night #0b1220 (ground), cloud #f1f2f4 (ink / light sections), aluminium #8d97aa (muted), sunset #f4a964 (accent), blush #e7a796, shade plastic #e6e3dd.
- Type: Bodoni Moda (display, opsz), Instrument Sans (text/UI), Martian Mono (flight data). Self-hosted from @fontsource.
- Shape: round (pills, windows) or square; nothing in between.
- Idle: clouds drift at three depths, wing beacon blinks, stars twinkle; pointer leans the view.

## Sections (built one at a time, each approved)
1. Hero, window seat ✅ built
2. Experiences (pinned, liquid image transitions)
3. Destinations departures board (split-flap)
4. Featured trips as boarding passes
5. Why Regent, passport stamps
6. Reviews (4.9 from 150+ Google reviews)
7. CTA: shade closes, window shrinks, logo revealed
8. Footer

## Notes
- Engine boot waits for the page segment to hydrate (src/engine/next.tsx), or SplitText mutates server HTML first (React #418).
- Header currently assumes a dark background; switch ink when light sections arrive.

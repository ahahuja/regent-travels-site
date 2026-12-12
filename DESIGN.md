# Regent Travels: homepage redesign

## Direction (Arun, 12 Dec 2026)
- Light theme. Type, sizes and colour usage follow the Linnea template (jiro.build), with its near-black replaced by Regent navy #002545.
- Text animation everywhere: ink bleed (blur 20px, opacity 0, scale 0.9 to sharp, 1.5s power2.out), word by word.
- Hero: a scroll-scrubbed flight (after 21st.dev "arrival palace scroll"): above the clouds, down through them, over a cove, along the shore, ending on "Welcome to Regent Travels".
- CTA (later): airplane window shade closes, window shrinks, logo revealed.

## System
- Fonts: Archivo (display 700, menu 600), Inter Tight (text, labels: 11-12px caps tracked 0.16em). Self-hosted via @fontsource.
- Colours: creams #FBF8F3 / #F3EEE6 / #EFE9DF / #E6DED3, navy #002545 (muted = 62% alpha), accent #B8653F (pending: terracotta vs logo gold).
- Radius: 14px main buttons and panels; pill for the menu.

## Hero mechanics
- `public/hero/desktop` (1600x900, 120 frames) and `public/hero/mobile` (720x1280, 80 frames), WebP, drawn to a canvas by `HeroMotion.tsx`; scroll progress over a 600vh pinned section picks the frame.
- Text beats are `[data-beat="start,end"]` windows on the same scroll timeline.
- Reduced motion / no JS: final-frame poster with the welcome.
- Frames come from Arun's Gemini clip (20 s, 720p), upscaled to 1080p with the Gemini mark removed (delogo); master in project files footage/regent-hero-1080p.mp4. Sampling: clouds 0-3 s at 4 fps, dive and cove 3-10 s at 12 fps, glide 10-20 s at 6 fps (tools: pick.py logic in commit message).

# Hannah's Birthday Page 🌸

A single-page parallax birthday experience, built with the Swift Phoenix stack:
**React + Vite + TypeScript · Lenis (smooth scroll) · GSAP ScrollTrigger (parallax) · Framer Motion (reveals)**.

---

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL it prints (usually http://localhost:5173).

Other scripts:

```bash
npm run build      # type-check + production build into /dist
npm run preview    # preview the production build
npm run typecheck  # type-check only
```

> Requires Node 18+.

---

## The only file you need to edit

Everything personal lives in **`src/data/content.ts`**:

- `age` — her age (the counter animates up to it)
- `yourName` — shown on the final “Always, …” line
- `letter` — an array of paragraphs; each one fades in on its own
- `songLine` — the line under the song title (keep it or rewrite it)
- `spotifyEmbed` — paste a Spotify embed URL to show the player
- `photos` — captions + image paths

## Photos

Drop your images into **`public/photos/`** named `photo-1.jpg` … `photo-4.jpg`
(or change the paths in `content.ts`). Until you do, soft gradient
placeholders show in their place.

## Artwork (parallax layers)

The four AI-generated atmosphere layers are already included in
**`public/layers/`**. Swap them for your own PNGs any time — transparent
PNGs work best for layers 2–4.

---

## Sections

1. **Parallax Hero** — four depth layers + the name reveal
2. **The Letter** — staggered paragraph fade-up on a white card
3. **Photo Wall** — four cards that tilt gently on scroll
4. **The Song** — “Chest Pain (I Love)” by Malcolm Todd + Spotify slot
5. **Age** — a number that counts up into view
6. **Closing** — a lighter return to the layers, one last line

Reduced-motion is respected: smooth scroll and parallax switch off for
anyone who prefers reduced motion.

---

## Deploying (later)

GitHub Pages config was intentionally left out for now. When you're ready,
set `base: '/<your-repo-name>/'` in `vite.config.ts` and add a Pages
workflow.

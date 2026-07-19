# Full Project Audit — happy-birthday-hannah

> **Generated:** 2026-07-15  
> **Purpose:** Hand this file to another AI/agent as the latest ground-truth audit of the repo. Prefer verifying against the tree if something may have changed since this date.  
> **Scope:** Architecture, frontend, assets, privacy/camera, a11y, performance, content pipeline, tooling, deploy. **No backend exists.**

---

## A. Executive summary

This is a **frontend-only** React 18 + Vite + TypeScript SPA: a scroll-driven birthday gift with heavy motion (Lenis ↔ GSAP ScrollTrigger ↔ Framer Motion), coquette atmosphere layers, and a live-webcam Letter scene (MediaPipe Selfie Segmentation + canvas pixel grid). **There is no backend, database, auth, CMS, or API.** External network deps are Google Fonts, optional Spotify iframe, and MediaPipe WASM/models from jsDelivr.

**Overall health: 6.5/10** — visually ambitious and emotionally coherent, but not gift-shipped yet: content placeholders, HEIC gallery break, empty Spotify, camera firing on load, ~31 MB unoptimized `public/`, outdated README vs real App, and `npm run typecheck` currently fails.

**Top 5 risks**

1. Camera permission on full-page mount + dual `getUserMedia`
2. `photo-1.heic` won’t render in most browsers
3. Image weight / first-load cost
4. Deploy unfinished (Pages `base` + HTTPS for camera)
5. Content not personalized (`captions`, Spotify, empty hero/heart words)

**Top 5 strengths**

1. Strong storytelling sections and handoff choreography (hero zoom → dive → age)
2. Solid `content.ts` personalization intent
3. Consistent reduced-motion hooks in most motion paths
4. Careful Lenis/GSAP ticker sync
5. Thoughtful Letter camera art direction (coquette frame + person/background split)

---

## B. System map

```mermaid
flowchart TB
  HTML["index.html + Google Fonts"] --> MAIN["main.tsx"]
  MAIN --> CSS["index.css → tokens.css + accents.css"]
  MAIN --> APP["App.tsx"]
  APP -->|?preview=accents| PREVIEW["AccentPreview"]
  APP --> LENIS["SmoothScrollProvider\nLenis + GSAP ticker"]
  LENIS --> CS["ColorStory"]
  LENIS --> PW["PaperWash"]
  LENIS --> MG["MagicGarden"]
  LENIS --> NAV["Navbar"]
  LENIS --> MAINEL["main"]
  MAINEL --> H["ParallaxHero"]
  MAINEL --> M1["Manifesto overture"]
  MAINEL --> L["Letter + LiveCam"]
  MAINEL --> G["PhotoWall"]
  MAINEL --> M2["Manifesto bridge"]
  MAINEL --> S["SongSection"]
  MAINEL --> HC["HeartCollage"]
  MAINEL --> Z["ThreeDSlider"]
  MAINEL --> A["AgeCounter"]
  MAINEL --> C["Closing"]
  LENIS --> ST["SparkleTrail"]
  L --> MP["MediaPipe CDN + getUserMedia"]
  H & G & S & HC & A & C --> DATA["src/data/content.ts"]
  H & L --> PUB["public/ photos · layers · accents"]
```

**Claimed stack (verified):** React 18 + Vite + TypeScript · Lenis · GSAP ScrollTrigger · Framer Motion · MediaPipe Selfie Segmentation · static assets in `public/` · personalization in `src/data/content.ts`

**Page composition (verified against `src/App.tsx`):**

1. Global: `SmoothScrollProvider`, `ColorStory`, `PaperWash`, `MagicGarden`, `Navbar`, `SparkleTrail`
2. Sections: `ParallaxHero` → `Manifesto` (overture) → `Letter` (+ LiveCam) → `PhotoWall` → `Manifesto` (bridge) → `SongSection` → `HeartCollage` → `ThreeDSlider` → `AgeCounter` → `Closing`
3. Dev preview: `?preview=accents` → `AccentPreview`

**No backend.** Static host only. Runtime data = compile-time `content` object + static files.

---

## C. Inventory

### Source modules

| Module | Purpose |
|--------|---------|
| `src/main.tsx` | Mount React root, import CSS |
| `src/App.tsx` | Compose page / accent preview gate |
| `src/data/content.ts` | Personalization data |
| `src/providers/SmoothScrollProvider.tsx` | Lenis + ScrollTrigger sync |
| `src/hooks/useReducedMotion.ts` | `prefers-reduced-motion` |
| `src/hooks/useParallax.ts` | GSAP scrub parallax ref |
| `src/lib/utils.ts` | `cn()` class joiner |
| `src/components/ParallaxHero.tsx` | Name reveal + SVG mask zoom + memento card |
| `src/components/Manifesto.tsx` | Poetic interstitial |
| `src/components/Letter.tsx` | Letter copy + live cam portrait |
| `src/components/LiveCam.tsx` | Shared stream + MediaPipe person overlay |
| `src/components/ui/webcam-pixel-grid.tsx` | Pixelated background from webcam |
| `src/components/PhotoWall.tsx` | 4 editorial photo frames |
| `src/components/SongSection.tsx` | Lyric + vinyl + Spotify slot |
| `src/components/HeartCollage.tsx` | 24 polaroids → heart |
| `src/components/ThreeDSlider.tsx` | Exo-Ape-style zoom dive |
| `src/components/AgeCounter.tsx` | Count-up + film reels |
| `src/components/Closing.tsx` | Wish orb + birthday reveal |
| `src/components/Navbar.tsx` | Scrollspy + Lenis jump links |
| `src/components/ColorStory.tsx` | Scroll-tied porcelain–rose gradient |
| `src/components/MagicGarden.tsx` | Fixed butterfly trail |
| `src/components/accents/PaperWash.tsx` | Scroll-tied blush wash + grain |
| `src/components/accents/SparkleTrail.tsx` | Cursor sparkles in-section |
| `src/components/motion/Reveal.tsx` | Shared Framer in-view reveal |
| `src/components/accents/RibbonBow.tsx` | Design kit — preview only |
| `src/components/accents/ScallopFrame.tsx` | Design kit — preview only |
| `src/components/accents/AccentPreview.tsx` | `?preview=accents` lab |
| `src/components/background/ParallaxBackground.tsx` | **Orphan — not mounted** |
| `src/styles/tokens.css` | Design tokens |
| `src/styles/accents.css` | Accent / coquette styles |
| `src/index.css` | Main stylesheet (~2929 lines) |

### Dependencies

| Package | Verdict |
|---------|---------|
| `react` / `react-dom` | **keep** |
| `vite` / `@vitejs/plugin-react` / `typescript` | **keep** |
| `gsap` | **keep** — core scroll choreography |
| `lenis` | **keep** — smooth scroll |
| `framer-motion` | **keep** (heavy; don’t add more motion libs) |
| `@mediapipe/selfie_segmentation` | **keep if camera stays**, else **remove** — largest privacy/perf cost; loads WASM from CDN |

**Scripts:** `dev`, `build` (`tsc -b && vite build`), `preview`, `typecheck` (`tsc --noEmit`). No lint, test, format, or CI.

**TypeScript:** `strict: true`, path alias `@/*` → `./src/*` (mostly unused except webcam-pixel-grid).

### Public assets (as of audit)

`public/` ≈ **31.4 MB** · `hbd-website.zip` ≈ **22.6 MB** (shouldn’t stay in git long-term)

| Status | Examples |
|--------|----------|
| **Used** | `hero-hannah.png`, polaroids 1–24, photo-2/3/4, `layer-1-bg.jpg` (CSS), `layer-2-bloom.png`, most coquette accents, `vinyl-roses.png`, `coquette-cam-frame-v2.png`, happy/birthday balloons |
| **Unused / orphan** | `hero-hannah-11.png` (~4.6 MB), `layer-1-bg.png`, `layer-2-bloom.jpg`, `layer-3-focal.png`, `layer-4-leaves.png`, `coquette-cam-frame.png` (v1), `coquette-ribbon-sketch.png`, `downloadssss.png`, `accent-vase.jpg` / `accent-macro.jpg` / `accent-branch.jpg`, `Messenger_creation_*`, seal.png (CSS comment says missing) |
| **Problematic** | `photo-1.heic` (browser support), captions still `"a little caption"`, naming debt |

**Largest files (approx.):**

| KB | Path |
|----|------|
| 4677 | `photos/hero-hannah-11.png` (unused) |
| 2386 | `photos/polaroid-19.jpg` |
| 1941 | `photos/hero-hannah.png` |
| 1520 | `photos/vinyl-roses.png` |
| 1146 | `accents/coquette/bow.png` |

---

## D. Findings

### Critical

```
ID: AUDIT-001
Severity: Critical
Area: Privacy | UX
Location: src/components/LiveCam.tsx:120-148; Letter mounts always via App.tsx:41
Finding: getUserMedia runs as soon as the app mounts (LiveCam is in the tree immediately), so the camera prompt can fire before the Letter section — surprising for a gift page.
Impact: Permission panic / deny on first open; spoils the intended “letter + portrait” moment.
Fix: Gate camera with IntersectionObserver / “Enable camera” button; only request when Letter is ~in view or after explicit consent.
Effort: M
```

```
ID: AUDIT-002
Severity: Critical
Area: Content | Frontend
Location: src/data/content.ts:82 — src: '/photos/photo-1.heic'
Finding: HEIC is not reliably supported in Chrome/Firefox/many Android browsers; PhotoWall onError only hides the img.
Impact: First gallery slot shows placeholder / broken moment on many devices.
Fix: Convert to JPEG/WebP; update content.ts path.
Effort: S
```

```
ID: AUDIT-003
Severity: Critical
Area: Content | Gift-readiness
Location: content.ts:76 spotifyEmbed: ''; captions 'a little caption'; ParallaxHero CARD_CAPTION ''; HeartCollage CLOSING_WORD ''
Finding: Gift content unfinished — empty Spotify shows developer hint (SongSection.tsx:46-49), placeholder captions everywhere, empty hero/heart words.
Impact: Feels unfinished when she opens it.
Fix: Fill content.ts, captions, Spotify embed, hero caption, heart word; remove “edit content.ts” empty-state from production or soften copy.
Effort: S–M (content work)
```

### High

```
ID: AUDIT-004
Severity: High
Area: Privacy | Frontend
Location: LiveCam.tsx (stream state) + webcam-pixel-grid.tsx:212-243
Finding: externalStream starts null, so WebcamPixelGrid also calls requestCameraAccess() while LiveCam requests — dual getUserMedia race; ownership handoff can leave a briefly owned stream.
Impact: Double permission / flaky cam on mobile Safari.
Fix: Don’t mount grid until stream exists, or pass a “parentOwnsCamera” flag and never auto-request when used under LiveCam.
Effort: M
```

```
ID: AUDIT-005
Severity: High
Area: Performance | Assets
Location: public/photos (hero, polaroids, vinyl); unused orphans
Finding: No responsive images, no WebP/AVIF pipeline, duplicate layers, huge orphans. Total ~31MB in public/.
Impact: Slow first paint on mobile data; scroll jank when heart/age load 24 frames.
Fix: Delete orphans; compress to WebP; resize max edge ~1600–2000px; use srcset where it matters (hero).
Effort: M
```

```
ID: AUDIT-006
Severity: High
Area: Performance | Privacy
Location: LiveCam.tsx RAF pump + webcam-pixel-grid 32×32 grid draw + MediaPipe CDN models
Finding: Continuous dual RAF (segmentation + pixel elevation) while Letter is on screen; no pause on tab hidden / section off-screen.
Impact: Battery / thermal kill on phones; tabs left open keep camera+CPU hot.
Fix: Pause when document.visibilityState !== 'visible' or Letter out of view; stop tracks when leaving section.
Effort: M
```

```
ID: AUDIT-007
Severity: High
Area: DX
Location: npm run typecheck → Reveal.tsx:45 TS2590 / TS2322
Finding: Typecheck fails on motion.div in Reveal; other files work around with ElementType alias; build uses tsc -b and will also choke if it hits this.
Impact: Broken CI / false “green” confidence if typecheck skipped.
Fix: Apply same MotionDiv = motion.div as ElementType pattern in Reveal.tsx.
Effort: S
```

```
ID: AUDIT-008
Severity: High
Area: Deploy
Location: vite.config.ts:10 base: '/'; README deploy section; no GitHub Actions workflow
Finding: GitHub Pages not configured; camera requires secure context (HTTPS or localhost).
Impact: Wrong base paths break assets; HTTP deploy breaks camera.
Fix: Set base to repo name if project Pages; add workflow; only share HTTPS URL.
Effort: M
```

### Medium

```
ID: AUDIT-009
Severity: Medium
Area: Documentation | Content
Location: README.md vs App.tsx
Finding: README lists 6 sections; App has Manifesto×2, HeartCollage, ThreeDSlider, MagicGarden, ColorStory, LiveCam, accents. README photo names don’t match (.heic/.jpeg).
Impact: Wrong mental model when editing.
Fix: Rewrite README to match App + content fields (polaroids, fullName, etc.).
Effort: S
```

```
ID: AUDIT-010
Severity: Medium
Area: Architecture
Location: src/components/background/ParallaxBackground.tsx — never imported
Finding: Dead alternate background system (dark/light petal/bokeh) left beside ColorStory + PaperWash.
Impact: Confusion, dead ~200 LOC + possible unused CSS `.pbg`.
Fix: Delete file + unused CSS, or document as abandoned alternate.
Effort: S
```

```
ID: AUDIT-011
Severity: Medium
Area: A11y | UX
Location: ThreeDSlider.tsx:82-84 — if (reduced) return <></>
Finding: Reduced-motion users get zero dive section and lose the narrative line “every memory leads back to you”.
Impact: Story hole between heart and age.
Fix: Static 1–3 photo composition + line, like HeartCollage’s static path.
Effort: S
```

```
ID: AUDIT-012
Severity: Medium
Area: A11y
Location: PhotoWall.tsx figcaption without <figure>; sparse headings; navbar skips Heart / Age / Dive
Finding: Landmark/heading structure is thin; galleries misuse figcaption; wish button is ok (aria-label).
Impact: Screen-reader / keyboard less clear.
Fix: Wrap figures properly; optional nav targets; decorative imgs consistent aria-hidden.
Effort: M
```

```
ID: AUDIT-013
Severity: Medium
Area: Architecture | Motion
Location: App uses GSAP + Framer + Lenis + CSS + MagicGarden + SparkleTrail + PaperWash + ColorStory
Finding: Four motion systems coexist; ColorStory/PaperWash scroll stops are manually tuned vs section heights.
Impact: Subtle desync / over-animation on mid-tier phones.
Fix: Freeze section order before shipping; later consider consolidating ambient paint.
Effort: L (optional)
```

```
ID: AUDIT-014
Severity: Medium
Area: Content
Location: content.fullName unused; hardcoded copy in App Manifesto children, ThreeDSlider CLOSING_LINE, hero landing copy
Finding: Not everything is in content.ts despite README claiming “only file you need”.
Impact: Hard to personalize mid-story beats without hunting components.
Fix: Move manifesto strings / dive line / hero landing into content.ts.
Effort: S
```

```
ID: AUDIT-015
Severity: Medium
Area: Security
Location: SongSection iframe src={content.spotifyEmbed}
Finding: Trusted local constant today; if ever wired to user input, iframe injection risk. No CSP.
Impact: Low for static gift; higher if CMS added later.
Fix: Validate Spotify embed host allowlist; optional CSP on host.
Effort: S
```

### Low / Info

```
ID: AUDIT-016
Severity: Low
Area: Assets
Location: duplicate layer jpg/png; naming downloadssss.png, Messenger_creation_…
Finding: Asset hygiene debt.
Fix: Delete unused; rename keepers.
Effort: S
```

```
ID: AUDIT-017
Severity: Low
Area: DX
Location: No eslint/prettier/tests/CI; hbd-website.zip in repo; .gitignore lacks *.zip
Finding: Hygiene + no regression net for scroll/camera.
Fix: Ignore zip; add minimal lint; smoke-test checklist is enough pre-birthday.
Effort: S
```

```
ID: AUDIT-018
Severity: Info
Area: Frontend
Location: RibbonBow/ScallopFrame only via ?preview=accents
Finding: Fine as a design kit; not on the gift path.
Fix: Keep; don’t mount in prod App unless intentional.
Effort: —
```

```
ID: AUDIT-019
Severity: Info
Area: Backend
Location: entire repo
Finding: Confirmed — no server, env secrets, analytics SDKs, or auth. Network: fonts.googleapis.com, optional open.spotify.com, cdn.jsdelivr.net (MediaPipe). Offline: fonts + MediaPipe may fail; cam needs permission + secure context.
Impact: Flaky network = plainer camera / FOUT fonts; page mostly still works.
Fix: Optional self-host fonts; vendor MediaPipe assets.
Effort: M (optional)
```

---

## E. Dead code & drift

| Item | Status |
|------|--------|
| `ParallaxBackground.tsx` | Unused |
| `RibbonBow` / `ScallopFrame` | Preview only |
| `content.fullName` | Defined, never rendered |
| Layers 3–4 PNG, layer duplicates | Unused on disk |
| Orphan photos / accents (see inventory) | Unused |
| README section list | Drifted from App |
| CSS comment: seal.png missing | Known gap |
| `@/` alias | Only used in webcam-pixel-grid |

---

## F. Prioritized roadmap

### 1. Ship blockers

1. Convert `photo-1.heic` → jpg/webp; fix `content.ts`.
2. Fill Spotify embed + real captions + letter polish + hero/heart strings.
3. Gate camera behind consent / in-view (and kill dual getUserMedia).
4. Compress/delete heavy orphans (`hero-hannah-11.png` first).
5. Fix `Reveal.tsx` typecheck so build is trustworthy.
6. Deploy on HTTPS with correct Vite `base`.

### 2. Polish before birthday

- Heart closing word + hero memento caption.
- Soften/remove Spotify empty-state developer copy.
- ThreeDSlider reduced-motion fallback.
- Mobile pass: Letter two-column, wish tap target, navbar.
- Pause camera when Letter leaves viewport / tab hidden.

### 3. Aftercare

- Rewrite README to match reality.
- Delete `ParallaxBackground` + orphans + zip from repo.
- Image build pipeline (squoosh/sharp).
- Optional CSP + self-hosted fonts/MediaPipe.

### 4. Nice-to-haves

- Pull remaining hardcoded copy into `content.ts`.
- Split `index.css` (~2.9k lines) by section.
- ESLint + GitHub Pages workflow.
- Nav links for Age / Heart if she re-reads.

---

## G. Gift-ready definition of done

- [ ] `npm run typecheck` and `npm run build` pass
- [ ] All gallery + polaroid images open on iPhone Safari + Chrome desktop
- [ ] No HEIC in production paths
- [ ] Captions are personal (not “a little caption”)
- [ ] Spotify embed plays the intended track
- [ ] Letter camera: explicit enable OR in-view request; deny shows gentle fallback (no crash)
- [ ] Camera stops when leaving Letter / hiding tab
- [ ] `yourName`, age, letter text locked
- [ ] Hero + heart + dive lines not empty where designed
- [ ] Shared over HTTPS only
- [ ] Cold-load feels ok on mid phone (spot-check 3G throttle once)
- [ ] Reduced-motion: page still readable end-to-end (no blank dive)

---

## H. Scores

| Dimension | /10 | Note |
|-----------|-----|------|
| Architecture clarity | 7 | Coherent SPA; ambient dual systems + orphans clutter |
| Code quality / maintainability | 6.5 | Strong comments/tunables; giant CSS; Framer TS hacks |
| Visual & motion craft | 8.5 | Hero zoom / heart / dive / closing are genuinely strong |
| Performance | 4.5 | Asset weight + camera stack dominate |
| Accessibility | 5.5 | Some care (Reveal RM, wish aria); thin landmarks, RM hole in zoom |
| Privacy/security | 4 | Local processing is good; prompt timing/dual cam is not |
| Content/editability | 7 | content.ts exists but incomplete / not sole source |
| Deploy readiness | 3 | Explicitly unfinished |
| Documentation accuracy | 4 | README outdated |
| **Overall gift-readiness** | **5** | Beautiful shell; content + cam + assets + deploy before share |

---

## I. Next 5 actions (ordered)

1. **Fix gift content + HEIC + Spotify** in `content.ts` / photos.
2. **Gate / fix camera** so it doesn’t prompt on load and doesn’t double-request.
3. **Cull + compress images** (delete `hero-hannah-11.png` and unused layers; shrink hero/polaroids).
4. **Fix typecheck (`Reveal`) and deploy HTTPS** with correct `base`.
5. **Reduced-motion dive fallback + README refresh** so the story and docs match what ships.

---

## J. Key file cheat sheet (for agents)

| Need | Look here |
|------|-----------|
| Personal copy / photos / Spotify | `src/data/content.ts` |
| Section order | `src/App.tsx` |
| Letter + camera mounting | `src/components/Letter.tsx`, `LiveCam.tsx`, `ui/webcam-pixel-grid.tsx` |
| Smooth scroll | `src/providers/SmoothScrollProvider.tsx` |
| Design tokens | `src/styles/tokens.css` |
| Most UI CSS | `src/index.css` |
| Vite / Pages base | `vite.config.ts` |
| Human setup docs (may be stale) | `README.md` |
| This audit | `AUDIT.md` |
| Preview labs (`?preview=accents\|pinterest`) | `src/components/previews/` + `PREVIEWS` map in `src/components/previews/index.ts` |
| Pinterest density experiments | `src/components/previews/experiments/` — add via registry, not App gift path |

---

## K. How to use this file with Claude

Paste or attach `AUDIT.md` and say something like:

> Use AUDIT.md as the project health baseline. Prefer fixing ship blockers (AUDIT-001…008) unless I ask otherwise. Re-verify files before large refactors — this audit is dated 2026-07-15.

**Backend verdict:** none to audit. Treat hosting + third-party CDNs + camera as the server perimeter.

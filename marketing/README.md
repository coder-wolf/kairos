# Kairos — Marketing Kit

Premium campaign assets for **Kairos — Time well spent.**

The kit is built in the **Midnight Monolith** visual language: obsidian surfaces, ivory display type, acid-lime accents, warm ember glows, and real product UI. Every screenshot in this folder comes from the live app, macOS app, or the Android theme gallery — no mock UI, no fake dashboards, no placeholder testimonials.

- **Campaign line:** Own your hours.
- **Product line:** Time well spent.
- **Positioning:** A calm time tracker for people who want to know whether their hours match their intentions.
- **Live app:** https://kairos-app.live
- **Download:** https://kairos-app.live/download
- **Demo:** `demo@kairos.app` / `demo1234`

---

## Asset inventory

| File | Size | Best for |
|---|---|---|
| `kairos-key-art-1600x900.png` | 1600 × 900 | Hero image, press header, Product Hunt gallery, landing-page feature |
| `kairos-launch-banner-1200x630.png` | 1200 × 630 | Open Graph / X / LinkedIn link preview, launch post header |
| `kairos-social-square-1080x1080.png` | 1080 × 1080 | Instagram / LinkedIn / X square post |
| `kairos-story-1080x1920.png` | 1080 × 1920 | Instagram / TikTok / YouTube Shorts story |
| `kairos-carousel-01-focus-1080x1350.png` | 1080 × 1350 | Carousel slide 1 — one-click timer & Pomodoro |
| `kairos-carousel-02-calendar-1080x1350.png` | 1080 × 1350 | Carousel slide 2 — drag-and-drop week calendar |
| `kairos-carousel-03-goals-1080x1350.png` | 1080 × 1350 | Carousel slide 3 — goals, habits & streaks |
| `kairos-carousel-04-everywhere-1080x1350.png` | 1080 × 1350 | Carousel slide 4 — web, desktop & Android |
| `kairos-readme-banner-1600x400.png` | 1600 × 400 | GitHub README hero (also published at `web/public/brand/readme-banner.png`) |
| `kairos-press-kit.pdf` | 4 pages · 1600 × 900 | Press outreach, media kit, partner one-sheet |

### Press kit contents

1. **Cover** — campaign key art with the live dashboard.
2. **Brand overview** — positioning, product facts, pricing, palette, and brand-at-a-glance.
3. **Product gallery** — timer, calendar, and goals screenshots with captions.
4. **Copy & assets** — ready-to-post captions, press boilerplate, asset index, quick links.

### Suggested carousel order

Post the four `1080 × 1350` slides in order (`01 → 04`). If the platform only supports square or taller crops, the `social-square` and `story` assets cover single-image posts.

---

## Brand system

### Palette

| Token | Hex | Use |
|---|---|---|
| Obsidian | `#07090a` | Primary background |
| Ivory | `#f5f1e8` | Headlines and body copy |
| Acid Lime | `#d6ff3f` | Primary accent, CTAs, live indicators |
| Ember | `#f48562` | Warm secondary glow and highlights |
| Ultraviolet | `#7c6cf6` | Supporting product accent |
| Mint | `#3ddc9c` | Goals and positive-state accent |

### Typography

- **Display / UI:** Manrope — heavy uppercase display headlines with tight tracking.
- **Editorial serif:** Instrument Serif — campaign lines and supporting statements.
- **Technical labels:** Geist Mono — uppercase metadata, URLs, timers, footer rails.

Fonts are bundled in `src/fonts/` so the kit can be re-rendered offline.

### Visual motifs

- Oversized display type with outlined (stroke-only) final word.
- Real product screenshots framed in browser chrome with subtle perspective tilt.
- Floating glass status cards (live timer, weekly total).
- Fine grid lines, film grain, soft vignette, and restrained lime/ember radial glows.
- Footer rails naming platforms and privacy posture (`Private by default · No ads`).

---

## Copy bank

### One-liners

- Own your hours.
- Know whether your hours matched your intent.
- A calm time tracker for people who want to know whether their hours match their intentions.
- Most trackers tell you how many hours you worked. Kairos asks where they went.

### Launch post

> Most trackers tell you how many hours you worked. Kairos asks a better question: did your hours go where you meant them to? One-click timers, a drag-and-drop week calendar, roll-up goals, and calm analytics — free to start. **kairos-app.live**

### Short social

> Own your hours. A calm time tracker that respects your focus — web, macOS, Windows, and Android. Free to start, no card required. **kairos-app.live**

### Press boilerplate

> Kairos is a calm, dark-first time-tracking workspace for people who want to know whether their hours match their intentions. Start a timer in one click, shape the week on a drag-and-drop calendar, and let goals and habits roll up across projects — on the web, macOS, Windows, and Android.

### Product facts

- **Free forever:** unlimited tracking, full week calendar, history, core analytics, up to 5 active projects and 3 active goals.
- **Kairos Pro:** $6/month or $60/year — unlimited projects and goals, Pomodoro, advanced analytics, and styled Android timer themes.
- **Platforms:** Web, macOS 14+, Windows 11, Android 8+.
- **Privacy:** personal workspace, no ads, export available.
- **Support:** support@kairos-app.live

---

## Re-rendering

The kit is code-generated with HTML/CSS + headless Chrome via the `playwright-core` already installed in `web/`.

```bash
# From the repo root
node marketing/src/render.mjs

# Optional: also export PNG previews of each press-kit page to /tmp
MARKETING_PREVIEW=1 node marketing/src/render.mjs
```

Requirements:

- `web/node_modules/playwright-core` installed (`cd web && pnpm install`).
- Google Chrome at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, or set `CHROME_PATH` to another Chrome/Chromium executable.

The script reads real screenshots from:

- `web/docs/screenshots/{dashboard,timer,calendar,goals,analytics}.png`
- `web/docs/screenshots/mobile/*.webp`
- `web/public/brand/{kairos-mark,mac-timer,mac-menubar,mac-popover}.png`

If product screenshots or copy change, update `src/render.mjs` and re-run. The refreshed root README banner is `web/public/brand/readme-banner.png`; copy it from `kairos-readme-banner-1600x400.png` after re-rendering.


---

## Campaign presentation — The Time Issue

`deck/` holds the 12-slide editorial campaign presentation, deliberately separated from the dark Midnight Monolith landing-page system:

- **Art direction:** warm uncoated paper, ink, vermilion, cobalt, forest and ochre; Instrument Serif display type, Geist Mono folios, hairline rules, folio numbers, paper grain, tape-mounted print plates.
- **Narrative:** Cover → Editor's Note → The Readers → The Big Idea → Focus → Calendar → Goals & Habits → Everywhere → Campaign System → Daily Pages → Out in the World → Back Cover.
- **Deliverables:** `deck/kairos-campaign-deck.html` (standalone interactive slideshow; arrows/space/click, `F` fullscreen), `deck/kairos-campaign-deck.pdf` (12 pages, 16:9), and `deck/slides/*.png` (1920 × 1080 per slide).
- **Re-render:** `node marketing/src/render-deck.mjs` (see `deck/README.md`).

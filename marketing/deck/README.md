# Kairos — The Time Issue

A 12-slide editorial campaign presentation for ads, social and press. Designed as a print magazine issue rather than a restatement of the dark Midnight Monolith website.

The Time Issue leads with a point of view: **"Where did your hours go?"** → **"Own your hours."** → **"Time well spent."** Real product screenshots are treated as framed print plates and field figures, not hero mockups.

## Files

| File | What it is |
|---|---|
| `kairos-campaign-deck.html` | Standalone interactive 16:9 slideshow. No network needed — fonts and images are embedded. |
| `kairos-campaign-deck.pdf` | 12-page 1920 × 1080 presentation PDF for sharing or presenting. |
| `slides/01-cover.png` … `12-back-cover.png` | Individual 1920 × 1080 slides for social/ads or deck imports. |

## Slide order

1. **01 — Cover** · The Time Issue
2. **02 — Editor's Note** · Busy is not the same as aligned
3. **03 — The Readers** · Three people, one question
4. **04 — The Big Idea** · Own your hours (vermilion poster)
5. **05 — Focus** · One click. Zero ceremony.
6. **06 — Calendar** · The week, as a canvas
7. **07 — Field Notes** · Goals that tell the truth (forest page)
8. **08 — The Circulation** · A timer that travels
9. **09 — The Campaign System** · Broadsheet, social square, story, carousel
10. **10 — Daily Pages** · Three-day social launch sequence
11. **11 — Out in the World** · Billboard, press, transit, social, guardrails
12. **12 — Back Cover** · Time well spent (cobalt)

## Presenting

Open `kairos-campaign-deck.html` in a browser and use:

- **→ / Space / PageDown** — next slide
- **← / Backspace / PageUp** — previous slide
- **Home / End** — first / last slide
- **F** — toggle fullscreen
- **Click** — left 28% of the viewport goes back, the rest advances

## Art direction

| Token | Value | Role |
|---|---|---|
| Paper | `#F3ECDE` | Primary ground |
| Cream | `#FAF5EA` | Type / plates on colour |
| Ink | `#17140F` | Type, rules |
| Vermilion | `#D95332` | Campaign accent |
| Cobalt | `#1E44C6` | Secondary / back cover |
| Forest | `#1D4639` | Field-notes spread |
| Ochre | `#C6912B` | Warm accent / stats |

- **Display:** Instrument Serif (roman + italic)
- **Text:** Manrope
- **Folios, labels, captions:** Geist Mono
- Paper grain, hairline rules, folio numbers, crop-style stamps, print plates with tape and captions.

## Re-rendering

```bash
# from repo root
node marketing/src/render-deck.mjs
```

Requires `web/node_modules/playwright-core` and Chrome (or set `CHROME_PATH`). The script embeds compressed deck images from `marketing/src/deck-assets/` and bundled fonts from `marketing/src/fonts/`.

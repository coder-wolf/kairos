# Kairos Android — Design System

**Status:** Draft v0.1  
**Related:** [PRD](MOBILE_PRD.md) · [User flows](USER_FLOW.md) · [Sitemap](SITEMAP.md)

---

## 1. Visual direction

**Calm, tactile, precise.**

Kairos should feel like a beautifully made tool, not a productivity dashboard. The clock is the only loud object. Everything around it is quiet, warm, and confident.

Key references, not copies:
- The focus of a good timer app
- The spatial calm of the macOS Kairos app
- The tactile finish of a well-made calendar
- The honesty of GitHub’s contribution graph, but warmer and more legible

Avoid:
- Glassmorphism everywhere
- Neon gradients
- Gamified badges and confetti
- Dense data tables on phone
- Bright red failure states for missed habits
- Stock Material purple/blue defaults

---

## 2. Color

Dark is the default and the design target. Light is a faithful alternate, not an afterthought.

### Dark theme

| Token | Hex | Use |
|---|---|---|
| `bg` | `#0B0C10` | App background, near-black with a blue-violet bias |
| `surface` | `#14161B` | Cards, sheets |
| `surfaceRaised` | `#1B1E25` | Inputs, chips, hover/pressed |
| `surfaceAlt` | `#22262E` | Selected rows, track fills |
| `line` | `#14FFFFFF` | Hairline borders |
| `lineStrong` | `#24FFFFFF` | Focused borders, handles |
| `text` | `#F4F1EA` | Primary warm off-white |
| `textMuted` | `#9A96A1` | Secondary |
| `textFaint` | `#66626D` | Tertiary, labels |
| `accent` | `#8D7CF9` | Primary actions, timer mode |
| `accentSoft` | `#268D7CF9` | Selected backgrounds |
| `tomato` | `#F06A4D` | Pomodoro focus |
| `success` | `#5BD69B` | Completed, habits, on track |
| `warning` | `#F2C15C` | Paused, at risk |
| `danger` | `#EA6A5E` | Delete, errors |
| `info` | `#69B7FF` | Neutral information |

### Light theme

| Token | Hex |
|---|---|
| `bg` | `#F6F3ED` |
| `surface` | `#FFFFFF` |
| `surfaceRaised` | `#FBF8F2` |
| `surfaceAlt` | `#F0ECE4` |
| `line` | `#14000000` |
| `lineStrong` | `#26000000` |
| `text` | `#17181C` |
| `textMuted` | `#6E6973` |
| `textFaint` | `#938E97` |
| `accent` | `#5B4BDB` |
| `tomato` | `#D9553B` |
| `success` | `#239A67` |
| `warning` | `#A96C12` |
| `danger` | `#C34438` |

### Color rules
- Accent violet belongs to the timer and primary actions.
- Tomato belongs only to Pomodoro focus/break.
- Green belongs to completion, habits, and “on track.” Never use green for generic success toasts.
- Red is only destructive. Never use red for a missed habit.
- Heatmaps use green intensity; unscheduled days are neutral; future days are outlined.
- Use `colorFromProject` for project bars and dots; keep it consistent across timer, calendar, and goals.

---

## 3. Typography

Two families, both open source and bundled:

- **Manrope** — UI, headings, labels. Geometry is friendly but precise.
- **JetBrains Mono** — timer numerals, durations, and aligned metrics.

### Type scale

| Role | Size / line | Weight | Family |
|---|---|---|---|
| Timer XL | 72 / 78 | 500 | JetBrains Mono |
| Timer L | 44 / 50 | 500 | JetBrains Mono |
| Display | 32 / 36 | 800 | Manrope |
| Screen title | 24 / 29 | 800 | Manrope |
| Section title | 17 / 22 | 700 | Manrope |
| Body | 14 / 22 | 500 | Manrope |
| Body small | 12 / 18 | 500 | Manrope |
| Caption | 10.5 / 15 | 600 | Manrope |
| Overline | 9.5 / 13 | 800, 1.3 tracking | Manrope |
| Metric | 22 / 26 | 800 | Manrope |
| Mono small | 10.5 / 14 | 600 | JetBrains Mono |

Rules:
- Timer numerals use tabular figures and a slightly tightened tracking.
- Never use more than two weights on one screen.
- Overlines are uppercase with generous tracking.
- Avoid pure black text on light theme; use warm ink.

---

## 4. Spacing, radius, elevation

### Spacing
4 dp base grid: 4, 8, 12, 16, 20, 24, 32, 40, 56.

Screen padding:
- Phone: 18–20 dp horizontal.
- Tablet: 28–32 dp.
- Bottom content clears the navigation bar by 96 dp when a FAB or timer controls sit low.

### Radius
- Small chips: 10 dp
- Inputs: 14 dp
- Cards: 20–22 dp
- Sheets: 28 dp top corners
- Hero timer card: 28 dp
- Calendar blocks: 6 dp
- Heatmap cells: 3–4 dp

### Elevation
- Use 1 px borders and layered color, not heavy shadows.
- One soft ambient glow is allowed behind the timer, colored by mode.
- Cards are flat; only sheets and the timer hero may cast a soft shadow.

---

## 5. Core components

### 5.1 Timer hero

The signature component. One component, multiple renderings.

```text
┌──────────────────────────────────────┐
│  ● LIVE                 [Work ▾]     │
│                                      │
│            00:42:18                  │
│                                      │
│  [ Add a note about this session… ]  │
│                                      │
│  ┌──────────────┐  ┌──────────┐      │
│  │    Pause     │  │   Stop   │      │
│  └──────────────┘  └──────────┘      │
│                                      │
└──────────────────────────────────────┘
```

- Dark layered surface with a subtle violet ambient glow.
- Clock centered, huge, tabular.
- Status dot + label top-left; project chip top-right.
- Note is a single quiet field.
- Primary button is a wide pill; Stop is a compact outlined button.
- When paused, the ambient glow shifts to amber and the status becomes “PAUSED.”
- When Pomodoro, the clock is replaced by a ring; the ring color is tomato for focus and green for breaks.

### 5.2 Pomodoro ring

- 236–280 dp diameter on phone.
- Track: `lineStrong`; progress: phase color; stroke 9–10 dp, rounded caps.
- Inner content: remaining time (JetBrains Mono), phase label, round.
- No ticks or segmented dial unless user testing proves clarity.
- Completion animation: ring closes, a single soft pulse, then a 200 ms crossfade to the next phase.

### 5.3 Mode switch

- Segmented control at the top of Timer: **Timer · Pomodoro**.
- Animated violet (timer) / tomato (Pomodoro) selected pill.
- Disabled while active; tapping shows the conflict sheet.
- Never hide the inactive mode; the user should always know both exist.

### 5.4 Primary button
- 52 dp height, 16 dp radius.
- Accent fill, white label, icon optional.
- Press: 0.98 scale + quiet haptic.
- Disabled: surfaceAlt with textFaint, no opacity games.

### 5.5 Project chip
- Folder icon, color dot, name, chevron.
- Max width 180 dp; truncates with ellipsis.
- Opens a searchable bottom sheet.

### 5.6 Cards
- `surface`, 1 px `line`, 20–22 dp radius, 16–18 dp padding.
- Section cards never nest more than one level.
- Metric cards use a small overline, a large value, and a quiet detail line.

### 5.7 Calendar block
- Project color at 13–18% fill, 1 px border at 30–50%, 4 dp left accent bar.
- Title in 10.5 dp semibold; duration/time in 8.5–9 dp.
- Live session uses a brighter border and a small live dot.
- Selected block gets a 1.5 px accent outline.
- Resize handle: 12 dp bottom hit area, visually a short centered rounded line on hover/press.

### 5.8 Heatmap calendar
- 7 columns, weeks as rows, Monday/Sunday per user setting.
- Cell: 12–16 dp square with 3 dp radius on phone; 20–28 dp on detail.
- Green intensity:
  - 0%: transparent/surface
  - 1–33%: 18% success
  - 34–66%: 34%
  - 67–99%: 55%
  - 100%: 78%
  - 125%+: 100% + small center dot
- Unscheduled days: surfaceAlt with no border.
- Future days: transparent with a faint dashed/solid outline.
- Today: 1.5 px accent ring.
- Month switcher above; legend below; streaks row beneath.
- Every cell has a TalkBack label: “Tuesday, December 9: 28 minutes, 93 percent.”

### 5.9 Habit card (recurring goal)
```text
┌──────────────────────────────────────┐
│ ● Read                     🔥 6      │
│ 30m today · 22m tracked              │
│ ████████░░░░░░ 73%                   │
│ [mini month heatmap 7×4]             │
└──────────────────────────────────────┘
```
- This is a **presentation of a daily/weekly Goal**, not a separate entity.
- The mini heatmap is the identity of the card.
- Keep it 7 columns; show the current month only.
- Tap anywhere opens the same Goal detail used by longer-range goals.

### 5.10 Bottom navigation
- Height 70 dp + system inset.
- Surface with a 1 px top border.
- Selected icon filled + accent; label 10.5 dp.
- No FAB above the bar.
- Haptic selection.

### 5.11 Sheets
- 28 dp top radius, drag handle, surface background.
- Primary action pinned at the bottom; secondary to its left.
- Max height 92% with internal scroll.
- Keyboard avoidance moves the action row above the IME.

---

## 6. Motion

| Event | Duration | Curve |
|---|---|---|
| Mode switch | 220 ms | Emphasized spring |
| Card press | 90 ms | Ease-out |
| Timer start/pause | 180 ms | Ease-in-out |
| Ring progress | 250 ms per state change | Linear for time, spring for completion |
| Phase complete | 320 ms pulse + crossfade | Emphasized |
| Sheet open/close | 260 ms | Emphasized decelerate |
| Tab switch | 180 ms crossfade | Standard |
| Heatmap month change | 180 ms fade/slide | Standard |

Rules:
- The ticking clock does not animate every digit; only the seconds change.
- No looping decorative motion during focus.
- Respect “Remove animations” / reduced motion:
  - Crossfade instead of scale.
  - No ambient pulsing.
  - Keep haptics.

---

## 7. Haptics

| Action | Haptic |
|---|---|
| Start/Pause | Light impact |
| Stop/End | Medium impact |
| Pomodoro phase complete | Heavy impact |
| Calendar snap to 15 min | Selection tick |
| Drag resize start/end | Light tick |
| Tab change | Selection click |
| Destructive confirm | Medium |

Use `HapticFeedbackConstants` / `Vibrator` with system settings respected. Never vibrate during an active focus except at phase completion.

---

## 8. Accessibility

- Minimum touch target 48 × 48 dp.
- Timer controls have content descriptions (“Pause timer, 42 minutes elapsed”).
- Calendar blocks announce project, time range, duration, and source.
- Heatmap cells announce date, tracked time, target, and percent; do not rely on color.
- Full dynamic type support to 200%; avoid fixed-height text containers.
- Contrast:
  - Body text ≥ 4.5:1
  - Large text ≥ 3:1
  - Essential icons ≥ 3:1
- Focus order follows visual order.
- TalkBack actions:
  - Calendar block: “Edit” custom action.
  - Habit card: “Open habit.”
- Gesture alternatives:
  - Tap empty slot to create (in addition to long-press-drag).
  - Edit sheet for moving/resizing (in addition to drag).
- No information conveyed only by red/green.

---

## 9. Screen blueprints

### Timer — idle

```text
TODAY                                  Synced  AR
Make the hours count.                 Dec 10

[ Timer ][ Pomodoro ]

┌──────────────────────────────────────┐
│ ● READY                  [Work ▾]    │
│                                      │
│            00:00:00                  │
│                                      │
│  [ Add a note about this session… ]  │
│                                      │
│  [        Start timer        ]       │
└──────────────────────────────────────┘

TODAY                              Open day
3h 57m   4 sessions
[──────── 24h timeline ────────]

Reading                     3:20 PM   1h 20m
Deep work                  12:00 PM   1h 30m
Work                       10:05 AM      55m
```

### Timer — Pomodoro focus

```text
TODAY                                  Synced  AR
Protect your focus                    Round 2

[ Timer ][ Pomodoro ]

┌──────────────────────────────────────┐
│              ╭────────╮              │
│           ╭──┤ 18:42  ├──╮           │
│           │  │ Focus  │  │           │
│           ╰──┤        ├──╯           │
│              ╰────────╯              │
│                                      │
│  [ Pause ]   [ Skip ]   [ End ]      │
│                                      │
│  ● ● ○ ○                             │
└──────────────────────────────────────┘
```

### Calendar — phone (3 days)

```text
CALENDAR                             Today
December 2026
MO TU WE TH FR SA SU
 7  8  9 [10] 11 12 13

     WED 9      THU 10      FRI 11
     5h 39m      3h 57m       0s
[ + Add entry for Thursday ]

10a │  Work         Deep work    Reading
    │  ████████     █████████    ███████
11a │  ████████     █████████    ███████
12p │               █████████
 1p │
 2p │                            ███████
 3p │                            ███████
```

- Shared hour gutter; three day columns; selected day tinted; only today carries the today accent.
- Tablet/landscape expands to the 7-day grid.
- Tap a date in the strip to center it; swipe horizontally to move the 3-day window.

### Goals — Habits at a glance

```text
HABITS                            + Habit

Today 4/6      Best streak 12
Active goals 5 · 3 on track

TODAY
┌──────────────────────────────────────┐
│ ● Read                      🔥 6     │
│ 30m · 22m tracked          73%      │
│ [heatmap]                           │
└──────────────────────────────────────┘
┌──────────────────────────────────────┐
│ ● Deep work                 🔥 11    │
│ 2h · 1h 10m tracked       58%      │
│ [heatmap]                           │
└──────────────────────────────────────┘
```

### Goal detail — habit presentation

```text
← Habits
● Read                         Edit ⋯
30 minutes daily · Reading
🔥 6 current · 14 longest · 82% hit rate

This week       2h 20m of 3h 30m
[██████████░░░░] 67%

December 2026            ‹  Today  ›
MO TU WE TH FR SA SU
 1  2  3  4  5  6  7
 8  9 10 11 12 13 14
15 16 17 18 19 20 21
22 23 24 25 26 27 28
29 30 31

Recent sessions
Dec 10 · 22m · Reading
Dec 9  · 31m · Reading
```

---

## 10. Content voice

- Short, calm, specific.
- Use “session,” “focus,” “break,” “habit,” “goal.”
- Prefer “You’re at 64% with 2 days left” over “64% complete.”
- Avoid shame: “No time yet” instead of “Missed.”
- Buttons are verbs: Start timer, Save entry, Add goal, Keep going.
- Empty states always offer the next action.

---

## 11. Platform details

- Edge-to-edge with transparent system bars; status icons light on dark.
- Predictive back support.
- Dynamic color is **off by default**; the brand palette is intentional. Offer “Use wallpaper colors” as an optional setting post-v1.
- Portrait default; landscape supported for calendar and tablet.
- Split-screen and foldables supported via window size classes.
- Use Material 3 components where they don’t fight the brand; custom-draw timer, calendar, heatmap, and navigation surface.

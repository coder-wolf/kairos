# Kairos

### Time well spent.

Kairos is a personal productivity workspace built around a simple idea: **if something matters, give it time, track that time, and watch your consistency add up.**

It combines flexible project organization, frictionless time tracking, independent time-based goals, habit streaks, Pomodoro focus blocks, a weekly time-blocking calendar, and calm analytics into one polished workspace — dark by default.

**[Live demo →](https://kairos-app.live)** · `demo@kairos.app` / `demo1234`

<p>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
</p>

![Kairos dashboard](docs/screenshots/dashboard.png)

## Why Kairos

Most time trackers answer “how many hours did I work?” Kairos tries to answer better questions:

- How much time did I invest in my startup this week?
- Which project has been getting neglected?
- Am I actually reading every day, or only intending to?
- Is my time aligned with the priorities I chose?
- How has my allocation changed over the last six months?

Time is the unit of progress here — not task checkboxes or vague productivity scores.

## Screenshots

### Track your week, block by block

A weekly Google Calendar–style view of every time entry, with overlapping sessions, overnight splitting, a live current-time line, and click-to-edit blocks.

![Weekly calendar](docs/screenshots/calendar.png)

### Goals that stay independent at every level

Daily, weekly, monthly, and custom targets on any item. Parent and child goals never constrain each other, and every day of the month is visible in a spreadsheet-style grid.

![Goals and habits](docs/screenshots/goals.png)

### Analytics that explain where the hours went

Time distribution, daily/weekly/monthly trends, weekday rhythm, time-of-day patterns, goal health, and habit consistency.

![Analytics](docs/screenshots/analytics.png)

## Features

### Flexible hierarchy
- Unlimited-depth items — areas, projects, custom items, or unclassified
- Create, edit, nest, move, reorder, archive, restore, and safely delete
- Table-style Projects page with weekly totals, goal counts, and sub-item counts
- Drag one item onto another to nest it
- Parent totals automatically include every descendant, counted exactly once

### Time tracking
- One server-authoritative timer per user
- Start immediately with no project, then assign or change the project later
- Pause, resume, stop, and edit the running project
- Timestamps are authoritative — timing stays accurate across navigation, refreshes, and browser restarts
- Manual entries with date, optional start time, duration, and description
- Unassigned time is preserved rather than silently discarded
- Table-based history plus a calendar view
- Edit or delete any entry, with totals and goals recalculated immediately

### Billable hours
- Workspace currency and optional default hourly rate, managed directly on the Billable Hours page
- Per-project billable / non-billable mode and hourly rate
- Child projects inherit billing mode and rate from the nearest parent unless overridden
- Every session snapshots its billable flag, rate, and amount so later rate changes never rewrite history
- Live billable amount and a one-off billable toggle on the running timer
- Billable toggle and rate override on manual entries
- Project billing rollups, internal vs billable split, history filter/column, and billable analytics
- Dedicated Billable Hours report with period/project filters, project value breakdown, and paginated entries
- Nine professional invoice templates (Classic, Letterhead, Executive, Modern, Consultant, Detailed, Ledger, Minimal, Compact) generated from uninvoiced billable time, with editable business/client details, project name, line items, logo, currency, tax, discounts, notes, terms, status tracking, and print/PDF export

### Goals, habits, and streaks
- Independent goals on any item at any depth
- Daily, weekly, monthly, and custom date-range periods
- Scheduled weekdays, reminders, and preserved target history
- Progress, pace, remaining time, completion status, streaks, and consistency
- GitHub-style habit history with distinct shades for completion and missed periods
- Spreadsheet view for reviewing every day of a month

### Pomodoro **Pro**
- Focus, short-break, and long-break phases
- Configurable durations, rounds before a long break, auto-start options, and sound cues
- Starts instantly from the sidebar or workspace
- Live timer in the sidebar, navbar, and a draggable floating widget
- Movable, resizable floating window with a 60-minute regular timer dial too
- Focus-only time saved to history as Pomodoro sessions
- Custom duration editing mid-session

### Weekly calendar
- Google Calendar–style weekly time-blocking grid
- Time entries placed by actual start/end time
- Side-by-side layout for overlaps
- Overnight entries split across days
- Week navigation and current-time indicator
- Automatically uses the browser’s current timezone — no GPS permission

### Dashboard and analytics
- Today’s time, weekly trend, goal-directed percentage, and best streak (free)
- **Advanced analytics is Pro:** distribution, weekday rhythm, time-of-day, goal health, and item reports
- Compact all-goals table with expansion
- Expandable Areas & Projects tree
- Table-style recent sessions and a habit-history grid
- Time distribution, trends, weekday rhythm, time-of-day patterns
- Goal completion health and habit consistency
- Item-level analytics with drill-down

### Platform
- **Dark mode by default**, with light and system themes
- Responsive layouts for desktop, tablet, and mobile
- Command palette (`⌘K` / `Ctrl+K`)
- Accessible dialogs and menus with Radix UI
- JSON data export
- In-app reminders and clear empty states
- Email verification and password reset links (Resend)
- Hashed, single-use auth tokens with expiry and resend cooldowns

## Accounts and email

Signups create an unverified account by default **when an email provider is configured**:

1. A 24-hour verification link is emailed after signup.
2. Unverified accounts can't log in until the link is opened.
3. Opening the link verifies the account and signs the user in.
4. Resending is rate-limited and always stays generic.

Forgot-password links are single-use, expire after one hour, and are only sent for real accounts
without revealing whether an email exists.

Email delivery uses [Resend](https://resend.com). Configure:

```env
RESEND_API_KEY="re_..."
EMAIL_FROM="Kairos <hello@kairos-app.live>"
```

Once both `RESEND_API_KEY` and `EMAIL_FROM` are set, verification is enforced automatically. Existing accounts are
backfilled as verified by the migration so nobody is locked out. If no provider is configured,
signups keep working without verification so a missing mail credential can't block the app.
`EMAIL_FROM` must use a domain verified in Resend, such as `Kairos <hello@your-domain.com>`.
The free `onboarding@resend.dev` sender only delivers to the Resend account owner's own inbox, so
it is not suitable for real signups.

For local testing without Resend, set `REQUIRE_EMAIL_VERIFICATION="true"` and the verification
and reset links will be printed in the development server log.

## Plans

Kairos is free for everyday time tracking, with an optional Pro plan.

| | Free | Pro |
| --- | --- | --- |
| Timers, manual entries, sessions | ✓ | ✓ |
| Flexible projects and hierarchy | ✓ | ✓ |
| Weekly timer calendar | ✓ | ✓ |
| Dashboard and core goals | ✓ | ✓ |
| Active items | 5 | Unlimited |
| Active goals | 3 | Unlimited |
| Pomodoro | — | ✓ |
| Advanced analytics | — | ✓ |

The seeded demo account is Pro so every screen is visible.

## Billing setup (Polar)

Payments are optional; the app runs normally without them. To enable Pro checkout:

1. Create a **Polar** organization (use the [sandbox](https://sandbox.polar.sh) to test first) and set up a payout account.
2. The product catalog is managed as code in `polar.config.ts` with the Polar CLI. The monthly and yearly products use the external IDs `kairos_monthly_subscription` and `kairos_yearly_subscription`. After editing the file, run `polar config validate`, then `polar config draft --confirm` and `polar config publish --confirm` to ship the change.
3. Create an organization access token with the `checkouts:write`, `customer_sessions:write`, and `subscriptions:write` scopes.
4. Add the environment variables below (`POLAR_ENVIRONMENT="sandbox"` to test, `"production"` for live).
5. Add a webhook pointing to `https://YOUR_DOMAIN/api/webhooks/polar` with API version `2027-01`.
6. Subscribe the webhook to subscription events (`subscription.created`, `subscription.updated`, `subscription.active`, `subscription.canceled`, `subscription.revoked`, `subscription.paused`, `subscription.resumed`, `subscription.past_due`, `subscription.uncanceled`, `subscription.cycled`, `subscription.migrated`).
7. Run `pnpm db:migrate` (or `prisma migrate deploy` in production).

```env
POLAR_ACCESS_TOKEN=""
POLAR_WEBHOOK_SECRET=""
POLAR_ENVIRONMENT="production"
NEXT_PUBLIC_APP_URL="https://your-domain.com"

# Optional display values on the billing page
NEXT_PUBLIC_PRO_MONTHLY_PRICE="$8"
NEXT_PUBLIC_PRO_YEARLY_PRICE="$80"
```

Billing flow:

- If you create checkout links in the Polar dashboard instead of using the API checkout, set **Success URL** to `https://YOUR_DOMAIN/success?checkout_id={CHECKOUT_ID}` and **Return URL** to `https://YOUR_DOMAIN/return`.
- `POST /api/webhooks/polar` verifies the Standard Webhooks HMAC signature with `@polar-sh/sdk/2027-01` before writing anything.
- Checkouts reference products by external ID from `polar.config.ts`, so publishing a new catalog version does not break checkout.
- Checkout metadata carries `user_id` and `workspace_id`; the Polar customer also uses the Kairos `user_id` as its `external_customer_id`.
- Subscriptions remain Pro until the end of the billing period when cancelled.
- Pro accounts can cancel from **Plan & Billing**; access continues through the paid period. Demo plans can be cancelled there too, and Google Play subscriptions link straight to Play Store subscription management.
- Checkout and subscription management are hosted by Polar (merchant of record); card data never touches Kairos.

## Quick start

### Prerequisites

- Node.js **20.9+**
- pnpm **10+**
- PostgreSQL running locally

### Setup

```bash
pnpm install
cp .env.example .env
```

Create a database and configure `.env`:

```bash
createdb timetracker
```

```env
DATABASE_URL="postgresql://YOUR_USER@localhost:5432/timetracker?schema=public"
SESSION_SECRET="run: openssl rand -base64 32"
```

Apply migrations and seed the demo workspace:

```bash
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Live demo

**https://kairos-app.live**

```text
Email:    demo@kairos.app
Password: demo1234
```

The login screen also has an **Open the demo workspace** button.

## Architecture

- **Next.js 16** App Router, React Server Components, Server Actions
- **TypeScript**
- **Tailwind CSS 4** with a custom token-based design system
- **PostgreSQL + Prisma 6**
- **jose** JWT sessions in HTTP-only cookies
- **bcryptjs** password hashing
- **Recharts** for charts
- **Radix UI** for accessible primitives
- **date-fns / date-fns-tz** for timezone-aware periods and attribution

### Project structure

```text
prisma/
  schema.prisma        # User, Workspace, Item, Goal, TimeSession, TimerState, BillingAccount
  seed.ts              # Realistic demo workspace

src/
  app/
    (auth)/            # Login and signup
    (app)/
      dashboard/       # Daily overview
      workspace/       # Projects hierarchy
      calendar/        # Weekly time-blocking calendar
      goals/           # Goals & habits spreadsheet
      pomodoro/        # Full Pomodoro experience
      analytics/       # Reports and insights
      history/         # Session table and calendar
      items/[id]/      # Item detail + item analytics
      settings/        # Profile, workspace, preferences, security
      billing/         # Plans, checkout, subscription status
    actions/           # Server Actions (auth, timer, goals, billing, settings)
    api/auth/          # Email verification callback
    api/export/        # JSON export
    api/webhooks/      # Polar webhook
  components/          # UI, charts, dialogs, timer, calendar, dashboards
  lib/                 # Auth, email, timezone/time math, goals, analytics, Prisma
```

### Time attribution

A session belongs to exactly one item. For aggregates, its time rolls up through every ancestor. Goals attached anywhere on that path include it. A parent total never double-counts its children, but the same session can legitimately contribute to independent goals at multiple levels.

```text
Startup Work                     20h / 20h target
  Habit Tracker       8h          ← this time also counts toward Startup Work
  Time Tracking App   7h
  House Rental App    5h
```

### Data model

```text
User ─── Workspace ─── Item (self-referencing, unlimited depth)
               │          ├── TimeSession
               │          └── Goal (target history preserved)
               └── TimeSession
User ─── TimerState (one active timer per user)
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Production build |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |
| `pnpm db:migrate` | Create/apply a development migration |
| `pnpm db:push` | Push the schema without a migration |
| `pnpm db:seed` | Reset and seed the demo workspace |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm db:generate` | Regenerate Prisma Client |

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | HS256 signing key for session cookies |
| `POLAR_ACCESS_TOKEN` | For billing | Polar organization access token |
| `POLAR_WEBHOOK_SECRET` | For billing | Polar webhook signing secret |
| `POLAR_ENVIRONMENT` | Optional | `production` (default) or `sandbox` |
| `NEXT_PUBLIC_APP_URL` | Recommended | Redirect base URL for checkout and email links |
| `RESEND_API_KEY` | For email | Resend API key; enables verification and reset emails |
| `EMAIL_FROM` | For email | Verified sender, e.g. `Kairos <hello@your-domain.com>` |
| `REQUIRE_EMAIL_VERIFICATION` | Optional | Force verification locally without a provider |

## Notes

- The MVP is designed for one personal workspace per user.
- Timer state and completed sessions are persisted in PostgreSQL.
- Pomodoro run state is persisted locally and reconciled against timestamps; completed focus blocks are saved to the database.
- The web app is structured so mobile and desktop clients can share the same API and data model later.

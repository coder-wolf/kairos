"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Pause, Play, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import type { VSlot, VSpec, VWidget } from "@/lib/variations";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const NAV: [string, string][] = [
  ["Overview", ""],
  ["Timer", "/timer"],
  ["Calendar", "/calendar"],
  ["Projects", "/projects"],
  ["Goals", "/goals"],
  ["Analytics", "/analytics"],
  ["History", "/history"],
  ["Settings", "/settings"],
];

type SlotProps = { variant?: string; area: string };

function Card({ children, widget, variant, area, className = "" }: {
  children: ReactNode;
  widget: VWidget;
  variant?: string;
  area: string;
  className?: string;
}) {
  return (
    <section
      className={`vl-card vl-w-${widget} vl-v-${variant ?? "plain"} ${className}`}
      style={{ gridArea: area }}
    >
      {children}
    </section>
  );
}

function TimerWidget({ variant = "hero", area }: SlotProps) {
  const t = useLabTimer(D.timerStart);
  const controls = (
    <div className="vl-timer-btns">
      <button className="is-p" type="button" onClick={t.toggle}>
        {t.running ? <Pause size={12} /> : <Play size={12} />}
        {t.running ? "Pause" : "Resume"}
      </button>
      <button className="is-s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
    </div>
  );

  if (variant === "split") {
    const parts = t.clock.split(":");
    return (
      <Card widget="timer" variant="split" area={area}>
        <div className="vl-card-top"><span className="vl-live-tag"><i />Now tracking</span><span className="vl-cap">Auto-saved</span></div>
        <div className="vl-split-clock">
          {parts.map((p, i) => (
            <div className="vl-split-num" key={i}><b>{p}</b><span>{["HRS", "MIN", "SEC"][i]}</span></div>
          ))}
        </div>
        <div className="vl-timer-meta"><b>{D.project}</b><span>{D.task}</span></div>
        {controls}
      </Card>
    );
  }

  if (variant === "slip") {
    return (
      <Card widget="timer" variant="slip" area={area}>
        <div className="vl-slip-l">
          <div className="vl-slip-top"><span className="vl-live-tag"><i />Live</span><span className="vl-cap">Auto-saved</span></div>
          <div className="vl-slip-clock">{t.clock}</div>
        </div>
        <div className="vl-slip-m">
          <b>{D.project}</b>
          <span>{D.task}</span>
          <em>Started 15:00 · 26% of block</em>
        </div>
        <div className="vl-slip-r">{controls}</div>
      </Card>
    );
  }

  if (variant === "compact") {
    return (
      <Card widget="timer" variant="compact" area={area}>
        <div className="vl-card-top"><span className="vl-live-tag"><i />Now tracking</span><span className="vl-cap">Auto-saved</span></div>
        <div className="vl-compact-row">
          <div className="vl-compact-clock">{t.clock}</div>
          <div className="vl-compact-meta"><b>{D.project}</b><span>{D.task}</span></div>
        </div>
        {controls}
      </Card>
    );
  }

  return (
    <Card widget="timer" variant="hero" area={area}>
      <div className="vl-card-top"><span className="vl-live-tag"><i />Now tracking</span><span className="vl-cap">Auto-saved</span></div>
      <div className="vl-clock">{t.clock}</div>
      <div className="vl-timer-meta"><b>{D.project}</b><span>{D.task}</span></div>
      <div className="vl-progress"><i /></div>
      <div className="vl-progress-meta"><span>Started 15:00</span><span>26% of 2h</span><span>Target 17:00</span></div>
      {controls}
      <div className="vl-timer-extra">
        <div className="vl-timer-extra-h"><span className="vl-cap">Today, in sessions</span><span className="vl-cap-note">49m · 5 entries</span></div>
        {D.sessions.slice(0, 3).map((s) => (
          <div className="vl-tex" key={s.time + s.name}>
            <span className="vl-tex-t">{s.time}</span>
            <i style={{ background: s.color }} />
            <span className="vl-tex-n">{s.name}</span>
            <em>{s.dur}</em>
          </div>
        ))}
      </div>
      <div className="vl-timer-facts">
        <div><span>Today</span><b>{D.today}</b></div>
        <div><span>Week</span><b>42h 45m</b></div>
        <div><span>Streak</span><b>9d</b></div>
      </div>
    </Card>
  );
}

function TotalWidget({ variant = "statement", area }: SlotProps) {
  const max = Math.max(...D.hours);
  return (
    <Card widget="total" variant={variant} area={area}>
      <div className="vl-card-top"><span className="vl-cap">This week, accounted for</span><span className="vl-delta">↑ 202%</span></div>
      <div className="vl-total-row">
        <div className="vl-total-big">42h 45m</div>
        <div className="vl-spark" aria-hidden>
          {D.hours.map((v, i) => <i key={i} style={{ height: `${(v / max) * 100}%` }} />)}
        </div>
      </div>
      <div className="vl-total-meta"><span>6h 06m daily avg</span><span>6/10 on track</span><span>Week 51</span></div>
    </Card>
  );
}

function ChartWidget({ variant = "bars", area, slug }: SlotProps & { slug?: string }) {
  const max = Math.max(...D.hours);
  const W = 360;
  const H = 132;
  const pts = D.hours.map((v, i) => ({
    x: 12 + (i / (D.hours.length - 1)) * (W - 24),
    y: 10 + (1 - v / 10) * (H - 24),
  }));
  const line = pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${line} L ${pts[pts.length - 1].x} ${H - 10} L ${pts[0].x} ${H - 10} Z`;

  return (
    <Card widget="chart" variant={variant} area={area}>
      <div className="vl-card-top">
        <span className="vl-cap">The week · hours</span>
        {slug ? <Link prefetch={false} href={`/labs/${slug}/analytics`} className="vl-cap-link">Analytics →</Link> : <span className="vl-cap-note">↑ 202%</span>}
      </div>
      {variant === "line" && (
        <div className="vl-linewrap">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
            <path d={areaPath} fill="var(--v-accent)" opacity=".14" />
            <path d={line} fill="none" stroke="var(--v-accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
            {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={i === 3 ? 4 : 2.7} fill="var(--v-panel)" stroke="var(--v-accent)" strokeWidth="2" />)}
          </svg>
          <div className="vl-daylabels">{D.days.map((d) => <span key={d}>{d[0]}</span>)}</div>
        </div>
      )}
      {variant === "bars" && (
        <div className="vl-bars">
          {D.hours.map((v, i) => (
            <div className={`vl-barcol ${i === 3 ? "is-peak" : ""} ${i === 6 ? "is-today" : ""}`} key={D.days[i]}>
              <span className="vl-barval">{v}h</span>
              <span className="vl-bartrack"><i style={{ height: `${(v / max) * 100}%` }} /></span>
              <span className="vl-barlab">{D.days[i].slice(0, 1)}</span>
            </div>
          ))}
        </div>
      )}
      {variant === "stack" && (
        <div className="vl-bars vl-bars--stack">
          {D.stack.map((seg, i) => (
            <div className={`vl-barcol ${i === 6 ? "is-today" : ""}`} key={D.days[i]}>
              <span className="vl-bartrack">
                <span className="vl-stack">
                  {seg.map((n, j) => <i key={j} style={{ height: `${(n / 8.5) * 100}%`, background: D.stackColors[j] }} />)}
                </span>
              </span>
              <span className="vl-barlab">{D.days[i].slice(0, 1)}</span>
            </div>
          ))}
        </div>
      )}
      {variant === "rows" && (
        <div className="vl-chartrows">
          {D.hours.map((v, i) => (
            <div className={`vl-chartrow ${i === 3 ? "is-peak" : ""} ${i === 6 ? "is-today" : ""}`} key={D.days[i]}>
              <span className="vl-cr-day">{D.days[i].slice(0, 3)}</span>
              <span className="vl-cr-track"><i style={{ width: `${(v / max) * 100}%` }} /></span>
              <span className="vl-cr-val">{v}h</span>
            </div>
          ))}
        </div>
      )}
      {variant === "donut" && (
        <div className="vl-donutwrap">
          <div className="vl-donut" style={{ background: "conic-gradient(var(--v-accent) 0 58%, var(--v-accent-2) 58% 78%, var(--v-ink) 78% 93%, var(--v-muted) 93% 99%, var(--v-muted) 99% 100%)" }}>
            <div><b>42h</b><span>45m</span></div>
          </div>
          <div className="vl-legend">
            {D.projects.slice(0, 4).map((p, i) => (
              <div key={p.name}>
                <i style={{ background: ["var(--v-accent)", "var(--v-accent-2)", "var(--v-ink)", "var(--v-muted)"][i] }} />
                <span>{p.name}</span><b>{p.pct}%</b>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function ScheduleWidget({ variant = "list", area, slug }: SlotProps & { slug?: string }) {
  const rows = D.schedule.slice(1, 5);
  return (
    <Card widget="schedule" variant={variant} area={area}>
      <div className="vl-card-top"><span className="vl-cap">Today, in order</span><span className="vl-cap-note">5 entries</span></div>
      <div className="vl-sched">
        {rows.map((s) => (
          <div className={`vl-srow ${s.live ? "is-live" : ""}`} key={s.start + s.name}>
            <span className="vl-stime">{s.start}</span>
            <i style={{ background: s.color }} />
            <span className="vl-sname">{s.name}</span>
            <span className="vl-send">{s.live ? "LIVE" : s.end}</span>
          </div>
        ))}
      </div>
      {slug && (
        <div className="vl-card-foot">
          <span>49m tracked today</span>
          <Link prefetch={false} href={`/labs/${slug}/calendar`}>Calendar →</Link>
        </div>
      )}
    </Card>
  );
}

function ProjectsWidget({ variant = "bars", area, slug }: SlotProps & { slug?: string }) {
  return (
    <Card widget="projects" variant={variant} area={area}>
      <div className="vl-card-top"><span className="vl-cap">Where it went</span><span className="vl-cap-note">All-time</span></div>
      <div className="vl-projs">
        {D.projects.slice(0, variant === "rows" ? 4 : 5).map((p, i) => (
          <div className="vl-prow" key={p.name}>
            <span className="vl-pn"><i style={{ background: p.color }} />{p.name}</span>
            <span className="vl-ptrack"><i style={{ width: `${p.pct}%`, background: p.color }} /></span>
            <span className="vl-pv">{p.time}</span>
            {variant === "rows" && <em>{p.pct}%</em>}
            {i > 3 && variant !== "rows" && null}
          </div>
        ))}
      </div>
      {slug && (
        <div className="vl-card-foot">
          <span>5 active projects</span>
          <Link prefetch={false} href={`/labs/${slug}/projects`}>Projects →</Link>
        </div>
      )}
    </Card>
  );
}

function HabitsWidget({ variant = "dots", area, slug }: SlotProps & { slug?: string }) {
  return (
    <Card widget="habits" variant={variant} area={area}>
      <div className="vl-card-top"><span className="vl-cap">Habits</span><span className="vl-cap-note">6/10 on track</span></div>
      <div className="vl-habits">
        {D.habits.slice(0, 4).map((h) => (
          <div className="vl-hrow" key={h.name}>
            <span className="vl-hn">{h.name}</span>
            <span className={`vl-hcells vl-hcells--${variant}`}>
              {h.cells.slice(-10).map((v, i) => (
                variant === "bars"
                  ? <i key={i} style={{ height: `${28 + v * 16}%`, background: v > 0 ? "var(--v-accent)" : "var(--v-line)", opacity: v > 0 ? 0.45 + v * 0.13 : 0.6 }} />
                  : <i key={i} style={{ background: v > 0 ? "var(--v-accent)" : "var(--v-line)", opacity: v > 0 ? 0.45 + v * 0.13 : 0.7 }} />
              ))}
            </span>
            <span className="vl-hs"><b>{h.streak}d</b></span>
          </div>
        ))}
      </div>
      {slug && (
        <div className="vl-card-foot">
          <span>Best streak 9d</span>
          <Link prefetch={false} href={`/labs/${slug}/goals`}>Goals →</Link>
        </div>
      )}
    </Card>
  );
}

function StatsWidget({ variant = "tiles", area }: SlotProps) {
  const stats = [
    { label: "Today", value: D.today, sub: "↑ 73% vs yesterday" },
    { label: "This week", value: "42h 45m", sub: "↑ 202% vs last week" },
    { label: "Streak", value: "9 days", sub: "Best 9 days" },
    { label: "Directed", value: "100%", sub: "6/10 goals on track" },
  ];
  return (
    <Card widget="stats" variant={variant} area={area}>
      <div className="vl-card-top"><span className="vl-cap">At a glance</span><span className="vl-cap-note">Week 51</span></div>
      <div className={`vl-stats vl-stats--${variant}`}>
        {stats.map((s) => (
          <div className="vl-stat" key={s.label}><span>{s.label}</span><b>{s.value}</b><em>{s.sub}</em></div>
        ))}
      </div>
    </Card>
  );
}

function FocusWidget({ variant = "ring", area }: SlotProps) {
  const C = 2 * Math.PI * 42;
  const pct = 82;
  return (
    <Card widget="focus" variant={variant} area={area}>
      <div className="vl-card-top"><span className="vl-cap">Daily focus</span><span className="vl-cap-note">49m</span></div>
      <div className="vl-focuswrap">
        <svg viewBox="0 0 110 110" className="vl-ring" aria-hidden>
          <circle cx="55" cy="55" r="42" fill="none" stroke="var(--v-line)" strokeWidth="7" />
          <circle cx="55" cy="55" r="42" fill="none" stroke="var(--v-accent)" strokeWidth="7" strokeLinecap="round"
            strokeDasharray={`${C} ${C}`} strokeDashoffset={C * (1 - pct / 100)} transform="rotate(-90 55 55)" />
        </svg>
        <div className="vl-ring-center"><b>{pct}%</b><span>of 60m</span></div>
      </div>
      <div className="vl-focus-foot"><span>49m today</span><span>6/10 on track</span></div>
    </Card>
  );
}

function InsightWidget({ area }: SlotProps) {
  return (
    <Card widget="insight" variant="note" area={area}>
      <div className="vl-card-top"><span className="vl-cap">Margin note</span><span className="vl-quote-mark">“</span></div>
      <p className="vl-quote">Protect the first two hours; the rest of the day keeps its promise.</p>
      <div className="vl-card-foot"><span>Week 51 reflection</span><span>100% directed</span></div>
    </Card>
  );
}

function renderSlot(slot: VSlot, slug: string) {
  const [area, widget, variant] = slot;
  const p = { area, variant, slug };
  switch (widget) {
    case "timer": return <TimerWidget key={area} {...p} />;
    case "total": return <TotalWidget key={area} {...p} />;
    case "chart": return <ChartWidget key={area} {...p} />;
    case "schedule": return <ScheduleWidget key={area} {...p} />;
    case "projects": return <ProjectsWidget key={area} {...p} />;
    case "habits": return <HabitsWidget key={area} {...p} />;
    case "stats": return <StatsWidget key={area} {...p} />;
    case "focus": return <FocusWidget key={area} {...p} />;
    case "insight": return <InsightWidget key={area} {...p} />;
    default: return null;
  }
}

export function VariationDashboard({ spec }: { spec: VSpec }) {
  const t = useLabTimer(D.timerStart);
  const base = `/labs/${spec.slug}`;
  const vars = {
    "--v-bg": spec.bg,
    "--v-panel": spec.panel,
    "--v-panel2": spec.panel2,
    "--v-ink": spec.ink,
    "--v-muted": spec.muted,
    "--v-line": spec.line,
    "--v-accent": spec.accent,
    "--v-accent-ink": spec.accentInk,
    "--v-accent-2": spec.accent2,
    "--v-radius": `${spec.radius}px`,
  } as CSSProperties;

  return (
    <div className={`vl vl-${spec.slug} vl-m-${spec.motif} vl-f-${spec.font}`} style={vars}>
      <header className="vl-top">
        <Link prefetch={false} href={base} className="vl-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <b>KAIROS</b><em>{spec.name}</em>
        </Link>
        <nav className="vl-nav">
          {NAV.map(([label, suffix], i) => (
            <Link prefetch={false} key={label} href={`${base}${suffix}`} className={i === 0 ? "is-on" : ""}>{label}</Link>
          ))}
        </nav>
        <div className="vl-top-r">
          <span className="vl-live"><i />{t.clock}<span>· {D.project}</span></span>
          <Link prefetch={false} href={`${base}/settings`} className="vl-avatar">{D.user.initials}</Link>
        </div>
      </header>

      <main className="vl-main">
        <div className={`vl-head vl-head--${spec.head}`}>
          <div className="vl-head-main">
            <div className="vl-kicker">{spec.kicker}</div>
            <h1>{spec.headline}</h1>
          </div>
          <div className="vl-head-meta">
            <span>{D.date} · Week 51</span>
            <b>42h 45m accounted</b>
          </div>
        </div>

        <section
          className="vl-grid"
          style={{
            gridTemplateColumns: spec.cols,
            gridTemplateRows: spec.rows,
            gridTemplateAreas: spec.areas.map((a) => `"${a}"`).join(" "),
          }}
        >
          {spec.slots.map((slot) => renderSlot(slot, spec.slug))}
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

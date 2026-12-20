"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Pause,
  Play,
  Plus,
  Search,
  Square,
  Target,
} from "lucide-react";
import {
  LAB_AREAS,
  LAB_DATA as D,
  LAB_HISTORY,
  LAB_SECTIONS,
  type LabSectionSlug,
} from "@/lib/labs";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const MONO = "var(--font-geist-mono), monospace";
const HEAT_LEVELS = ["#eef2f8", "#e3eaff", "#b8c8ff", "#7c97ff", "#4769f5", "#2444d6"];
const HEAT = [
  [1, 2, 3, 3, 2, 0, 2, 3, 2, 1, 0, 0],
  [2, 3, 4, 3, 3, 1, 2, 4, 3, 2, 0, 0],
  [1, 2, 3, 2, 2, 0, 1, 3, 2, 1, 0, 0],
  [3, 4, 5, 4, 4, 2, 3, 5, 4, 3, 1, 0],
  [2, 3, 3, 2, 3, 1, 2, 4, 3, 2, 1, 0],
  [0, 1, 2, 2, 1, 0, 1, 2, 1, 0, 0, 0],
  [0, 1, 2, 2, 2, 1, 1, 2, 3, 2, 1, 0],
];

const SECTION_META: Record<
  LabSectionSlug,
  { kicker: string; title: string; note: string }
> = {
  timer: {
    kicker: "Timer · one click, no ceremony",
    title: "Start. Pause. Keep the receipt.",
    note: "A timer that gets out of the way — switch projects later, keep the truth now.",
  },
  calendar: {
    kicker: "Calendar · editable week",
    title: "The week, shaped by hand.",
    note: "Move a block. Stretch a session. Every change recalculates the totals.",
  },
  projects: {
    kicker: "Projects · areas and work",
    title: "Every hour has a home.",
    note: "Areas, projects and the goals attached to them — everything one level down.",
  },
  goals: {
    kicker: "Goals & habits · patterns",
    title: "Keep the good ones.",
    note: "Goals that roll up across projects. Habits counted in minutes, not checkboxes.",
  },
  analytics: {
    kicker: "Analytics · the calm record",
    title: "See what the week is telling you.",
    note: "Filters, ranges and honest charts — without turning your time into a scoreboard.",
  },
  history: {
    kicker: "Time history · the full paper trail",
    title: "Every entry, accounted for.",
    note: "Search, scan and export the record. Nothing is hidden and nothing is shouting.",
  },
  settings: {
    kicker: "Settings · workspace & preferences",
    title: "Make the workspace yours.",
    note: "Week rhythm, notifications, profile and data — kept deliberately simple.",
  },
};

function pageTitle(section: LabSectionSlug) {
  const label = LAB_SECTIONS.find((s) => s.slug === section)?.label ?? "Home";
  return label;
}

function TimerPage() {
  const t = useLabTimer(D.timerStart);
  const [mode, setMode] = useState<"Focus" | "Break">("Focus");
  const [project, setProject] = useState(D.project);
  const projects = ["Startup Work", "Client A", "Deep Work", "Fitness", "Learning"];
  return (
    <>
      <div className="tfp-grid tfp-grid--timer">
        <section className="tfp-card tfp-timer-stage">
          <div className="tfp-timer-top">
            <span className="tfp-pill tfp-pill--live">
              <i /> {t.running ? "Tracking now" : t.seconds > 0 ? "Paused" : "Stopped"}
            </span>
            <div className="tfp-seg" role="tablist" aria-label="Timer mode">
              {(["Focus", "Break"] as const).map((m) => (
                <button key={m} type="button" className={mode === m ? "is-on" : ""} onClick={() => setMode(m)}>
                  {m === "Focus" ? "Focus 25" : "Break 5"}
                </button>
              ))}
            </div>
          </div>
          <div className="tfp-timer-clock" aria-live="polite">{t.clock}</div>
          <div className="tfp-timer-meta">
            <span className="tfp-timer-pj"><i />{project}</span>
            <span>{project === D.project ? D.task : `${project} session`}</span>
          </div>
          <div className="tfp-timer-controls">
            <button className="tfp-btn is-primary is-lg" type="button" onClick={t.toggle}>
              {t.running ? <Pause size={15} /> : <Play size={15} />}
              {t.running ? "Pause" : "Resume"}
            </button>
            <button className="tfp-btn is-lg" type="button" onClick={t.stop}><Square size={12} /> Stop</button>
            <button className="tfp-btn is-ghost is-lg" type="button"><Plus size={14} /> Add manual entry</button>
          </div>
          <div className="tfp-timer-picker">
            <span className="tfp-cap">Working on</span>
            <div className="tfp-project-chips">
              {projects.map((p, i) => (
                <button key={p} type="button" className={`tfp-project-chip ${project === p ? "is-on" : ""}`} onClick={() => setProject(p)}>
                  <i style={{ background: ["#ff7a45", "#6b8cff", "#4ed1a2", "#e0b45c", "#b99cff"][i] }} />
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="tfp-timer-foot">
            <span>Session target <b>2h 00m</b></span>
            <span>Elapsed <b>26%</b></span>
            <span>Started <b>15:00</b></span>
          </div>
        </section>

        <div className="tfp-stack">
          <section className="tfp-card">
            <div className="tfp-card-h">
              <div><div className="tfp-cap">Today</div><div className="tfp-big">{D.today}</div></div>
              <span className="tfp-delta">↑ 73% vs yesterday</span>
            </div>
            <div className="tfp-progress" style={{ marginTop: 12 }}><i style={{ width: "82%" }} /></div>
            <div className="tfp-meta-row"><span>49m of 1h daily target</span><span>82%</span></div>
          </section>

          <section className="tfp-card">
            <div className="tfp-card-h">
              <div><div className="tfp-cap">Pomodoro</div><div className="tfp-h3" style={{ marginTop: 4 }}>{mode === "Focus" ? "25:00 focus block" : "5:00 breathing room"}</div></div>
              <Target size={16} />
            </div>
            <p className="tfp-muted" style={{ marginTop: 8 }}>Four cycles of focus and rest. Break cycles are saved to history just like sessions.</p>
            <div className="tfp-cycle-dots">
              {[1, 2, 3, 4].map((n) => <i key={n} className={n === 1 ? "is-on" : ""} />)}
            </div>
          </section>

          <section className="tfp-card">
            <div className="tfp-card-h">
              <div className="tfp-h3">Recent sessions</div>
              <span className="tfp-link">History →</span>
            </div>
            <div className="tfp-mini-list">
              {D.sessions.slice(0, 4).map((s) => (
                <div className="tfp-mini-row" key={s.time + s.name}>
                  <i style={{ background: s.color }} />
                  <div><b>{s.name}</b><span>{s.project} · {s.time}</span></div>
                  <em>{s.dur}</em>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function CalendarPage() {
  const [selected, setSelected] = useState<(typeof D.weekEvents)[number]>(D.weekEvents[D.weekEvents.length - 1]);
  const [day, setDay] = useState(6);
  const [weekLabel, setWeekLabel] = useState("Dec 14 – 20, 2026");
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dates = [14, 15, 16, 17, 18, 19, 20];
  const totals = ["5h 10m", "6h 20m", "5h 30m", "8h 06m", "6h 00m", "3h 45m", "4h 49m"];
  const topPct = (h: number) => ((h - 8) / 12) * 100;
  const fmt = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${Math.round((h % 1) * 60).toString().padStart(2, "0")}`;
  return (
    <div className="tfp-cal-layout">
      <section className="tfp-card tfp-cal-card">
        <div className="tfp-cal-tools">
          <div className="tfp-weeknav">
            <button className="tfp-icon-btn" type="button" aria-label="Previous week" onClick={() => setWeekLabel("Dec 7 – 13, 2026")}><ChevronLeft size={14} /></button>
            <span className="tfp-week-label">{weekLabel}</span>
            <button className="tfp-icon-btn" type="button" aria-label="Next week" onClick={() => setWeekLabel("Dec 14 – 20, 2026")}><ChevronRight size={14} /></button>
            <button className="tfp-btn is-sm" type="button" onClick={() => { setWeekLabel("Dec 14 – 20, 2026"); setDay(6); }}>Today</button>
          </div>
          <div className="tfp-seg">
            {["Day", "Week", "Month"].map((v) => <button key={v} type="button" className={v === "Week" ? "is-on" : ""}>{v}</button>)}
          </div>
        </div>
        <div className="tfp-days">
          <div />
          {days.map((d, i) => (
            <button key={d} type="button" className={`tfp-dh ${day === i ? "is-sel" : ""}`} onClick={() => setDay(i)}>
              <span className="n">{d}</span><span className="d">{dates[i]}</span><span className="h">{totals[i]}</span>
            </button>
          ))}
        </div>
        <div className="tfp-gridcal">
          <div className="tfp-times">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} style={{ top: `${(i / 11) * 100}%`, transform: i === 0 ? "translateY(0)" : i === 11 ? "translateY(-100%)" : "translateY(-50%)" }}>{String(i + 8).padStart(2, "0")}:00</span>
            ))}
          </div>
          {days.map((_, di) => (
            <div key={di} className={`tfp-cal-col ${day === di ? "is-sel" : ""}`} onClick={() => setDay(di)}>
              {D.weekEvents.filter((e) => e.day === di).map((e) => {
                const top = topPct(e.start);
                const h = Math.max(5, topPct(e.end) - top);
                const isSel = selected === e;
                return (
                  <button key={e.title + e.start} type="button" className={`tfp-cal-ev tfp-cal-ev--${e.color} ${e.live ? "is-live" : ""} ${isSel ? "is-sel" : ""}`} style={{ top: `${top}%`, height: `calc(${h}% - 2px)` }} onClick={(ev) => { ev.stopPropagation(); setSelected(e); setDay(e.day); }}>
                    <b>{e.title}</b><span>{e.project} · {fmt(e.start)}</span>
                  </button>
                );
              })}
            </div>
          ))}
          <div className="tfp-cal-now" style={{ top: `${topPct(15 + 28 / 60)}%` }}><span>15:28</span></div>
        </div>
      </section>

      <aside className="tfp-stack">
        <section className="tfp-card">
          <div className="tfp-cap">Selected block</div>
          <div className="tfp-h3" style={{ marginTop: 6 }}>{selected.title}</div>
          <div className="tfp-sel-meta"><i style={{ background: selected.live ? "#e7532c" : "currentColor" }} />{selected.project} · {fmt(selected.start)}–{fmt(selected.end)}</div>
          <div className="tfp-btn-row" style={{ marginTop: 14 }}>
            <button className="tfp-btn is-primary" type="button">{selected.live ? "Stop block" : "Edit block"}</button>
            <button className="tfp-btn" type="button">Duplicate</button>
          </div>
        </section>
        <section className="tfp-card">
          <div className="tfp-cap">This week</div>
          <div className="tfp-big" style={{ fontSize: 34 }}>42h 45m</div>
          <div className="tfp-kv-grid">
            <div><span>Today</span><b>{D.today}</b></div>
            <div><span>Goal-directed</span><b>100%</b></div>
            <div><span>Best streak</span><b>9 days</b></div>
            <div><span>On track</span><b>6/10</b></div>
          </div>
          <div className="tfp-weekbars">
            {D.hours.map((v, i) => <i key={i} className={i === 6 ? "is-on" : ""} style={{ height: `${(v / 10) * 100}%` }} />)}
          </div>
        </section>
        <section className="tfp-card">
          <div className="tfp-card-h"><div className="tfp-h3">Legend</div><span className="tfp-cap">5 areas</span></div>
          <div className="tfp-legend-list">
            {D.projects.slice(0, 5).map((p) => (
              <div key={p.name}><i style={{ background: p.color }} /><span>{p.name}</span><b>{p.time}</b></div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}

function ProjectsPage() {
  const [selected, setSelected] = useState(LAB_AREAS[0].name);
  const active = LAB_AREAS.find((a) => a.name === selected) ?? LAB_AREAS[0];
  return (
    <div className="tfp-grid tfp-grid--projects">
      <section className="tfp-card">
        <div className="tfp-card-h">
          <div><div className="tfp-cap">Areas</div><div className="tfp-h3" style={{ marginTop: 4 }}>5 areas · 21 projects</div></div>
          <button className="tfp-btn is-sm" type="button"><Plus size={12} /> New area</button>
        </div>
        <div className="tfp-area-list">
          {LAB_AREAS.map((a) => (
            <button key={a.name} type="button" className={`tfp-area-row ${selected === a.name ? "is-on" : ""}`} onClick={() => setSelected(a.name)}>
              <span className="tfp-area-dot" style={{ background: a.color }} />
              <span className="tfp-area-name">{a.name}</span>
              <span className="tfp-area-count">{a.children.length} projects · {a.goals} goals</span>
              <span className="tfp-area-time">{a.time}</span>
              <span className="tfp-area-arrow"><ArrowRight size={13} /></span>
            </button>
          ))}
        </div>
      </section>

      <div className="tfp-stack">
        <section className="tfp-card">
          <div className="tfp-card-h">
            <div><div className="tfp-cap">Area detail</div><div className="tfp-h3" style={{ marginTop: 4 }}>{active.name}</div></div>
            <button className="tfp-btn is-primary is-sm" type="button"><Play size={11} /> Start timer</button>
          </div>
          <div className="tfp-area-summary">
            <div><span>All-time</span><b>{active.time}</b></div>
            <div><span>Share of week</span><b>{D.projects.find((p) => p.name === active.name)?.pct ?? 0}%</b></div>
            <div><span>Goals</span><b>{active.goals} active</b></div>
          </div>
          <div className="tfp-progress" style={{ marginTop: 12 }}><i style={{ width: `${D.projects.find((p) => p.name === active.name)?.pct ?? 12}%`, background: active.color }} /></div>
          <div className="tfp-sub-list">
            {active.children.map((c) => (
              <div className="tfp-sub-row" key={c.name}>
                <div><b>{c.name}</b><span>{c.pct}% of {active.name}</span></div>
                <div className="tfp-sub-bar"><i style={{ width: `${c.pct}%`, background: active.color }} /></div>
                <em>{c.time}</em>
              </div>
            ))}
          </div>
        </section>
        <section className="tfp-card">
          <div className="tfp-card-h"><div className="tfp-h3">Where it went</div><span className="tfp-cap">All-time share</span></div>
          <div className="tfp-mini-list">
            {D.projects.map((p) => (
              <div className="tfp-mini-row" key={p.name}>
                <i style={{ background: p.color }} />
                <div><b>{p.name}</b><span>{p.pct}% of tracked time</span></div>
                <em>{p.time}</em>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function GoalsPage() {
  const [filter, setFilter] = useState<"All" | "Daily" | "Weekly">("All");
  const [selected, setSelected] = useState(D.habits[0].name);
  const habits = filter === "All" ? D.habits : filter === "Daily" ? D.habits.slice(0, 3) : D.habits.slice(2);
  return (
    <>
      <div className="tfp-grid tfp-grid--goals-top">
        <section className="tfp-card tfp-verdict-card">
          <div className="tfp-verdict-ring">
            <svg width="116" height="116" viewBox="0 0 116 116" aria-hidden>
              <circle cx="58" cy="58" r="47" fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="11" />
              <circle cx="58" cy="58" r="47" fill="none" stroke="var(--tf-accent)" strokeWidth="11" strokeLinecap="round" strokeDasharray="295.3 295.3" transform="rotate(-90 58 58)" />
              <text x="58" y="62" textAnchor="middle" fontSize="24" fontWeight="800" fill="currentColor" fontFamily={MONO}>100%</text>
            </svg>
          </div>
          <div>
            <div className="tfp-cap">The verdict · this week</div>
            <div className="tfp-h3" style={{ fontSize: 24, marginTop: 6 }}>Every tracked hour went toward a goal.</div>
            <p className="tfp-muted" style={{ marginTop: 6 }}>42h 45m directed across 6 of 10 active goals. No stray time.</p>
          </div>
        </section>
        <section className="tfp-card">
          <div className="tfp-card-h">
            <div className="tfp-h3">Goal pacing</div>
            <div className="tfp-seg">
              {(["All", "Daily", "Weekly"] as const).map((f) => <button key={f} type="button" className={filter === f ? "is-on" : ""} onClick={() => setFilter(f)}>{f}</button>)}
            </div>
          </div>
          <div className="tfp-pacing-list">
            {D.habits.slice(0, 4).map((h) => (
              <div className="tfp-pacing-row" key={h.name}>
                <span>{h.name}</span><b>{h.pct}%</b>
                <div className="tfp-progress"><i style={{ width: `${h.pct}%`, background: h.color }} /></div>
                <em>{h.pace} / {h.target}</em>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="tfp-card">
        <div className="tfp-card-h">
          <div><div className="tfp-cap">Habits · December 2026</div><div className="tfp-h3" style={{ marginTop: 4 }}>Minutes, not checkboxes</div></div>
          <span className="tfp-cap">6/10 on track · best streak 9 days</span>
        </div>
        <div className="tfp-habit-days">{Array.from({ length: 30 }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
        {habits.map((h) => (
          <button key={h.name} type="button" className={`tfp-habit-row ${selected === h.name ? "is-on" : ""}`} onClick={() => setSelected(h.name)}>
            <span className="tfp-habit-info"><b>{h.name}</b><em>{h.area} · {h.pace}</em></span>
            <span className="tfp-habit-cells">
              {h.cells.map((v, i) => <i key={i} style={{ background: v > 0 ? h.color : "var(--tf-line)", opacity: v > 0 ? 0.25 + v * 0.18 : 1 }} />)}
            </span>
            <span className="tfp-habit-score"><b>{h.streak}d</b> · {h.pct}%</span>
          </button>
        ))}
      </section>
    </>
  );
}

const ANALYTICS_RANGES = {
  Week: { labels: D.days, values: D.hours, total: "42h 45m", note: "7 days" },
  Month: { labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"], values: [34.2, 39.8, 41.5, 36.9], total: "152h 24m", note: "4 weeks" },
  Quarter: { labels: ["Oct", "Nov", "Dec"], values: [132, 148, 152.4], total: "432h 12m", note: "3 months" },
};

function AnalyticsPage() {
  const [range, setRange] = useState<keyof typeof ANALYTICS_RANGES>("Week");
  const [metric, setMetric] = useState<"Tracked" | "Goal-directed">("Tracked");
  const data = ANALYTICS_RANGES[range];
  const max = Math.max(...data.values) * 1.15;
  return (
    <>
      <div className="tfp-kpi-row">
        {[
          { l: "Today", v: D.today, m: "↑ 73% vs yesterday" },
          { l: "This week", v: D.week, m: "↑ 202% vs last week" },
          { l: "Goal-directed", v: "100%", m: "6/10 on track" },
          { l: "Best streak", v: "9 days", m: "Move the startup forward" },
        ].map((k) => (
          <div className="tfp-card tfp-kpi" key={k.l}>
            <span className="tfp-cap">{k.l}</span>
            <b>{k.v}</b>
            <em>{k.m}</em>
          </div>
        ))}
      </div>

      <div className="tfp-grid tfp-grid--analytics">
        <section className="tfp-card">
          <div className="tfp-card-h">
            <div><div className="tfp-cap">Hours over time</div><div className="tfp-big" style={{ fontSize: 32, marginTop: 4 }}>{data.total}</div></div>
            <div className="tfp-seg">
              {(["Week", "Month", "Quarter"] as const).map((r) => <button key={r} type="button" className={range === r ? "is-on" : ""} onClick={() => setRange(r)}>{r}</button>)}
            </div>
          </div>
          <div className="tfp-chart">
            {data.values.map((v, i) => (
              <div className="tfp-barcol" key={data.labels[i]}>
                <span className="v">{v}h</span>
                <span className="b" style={{ height: `${(v / max) * 100}%`, opacity: i === data.values.indexOf(Math.max(...data.values)) ? 1 : 0.45 }} />
                <span className="l">{data.labels[i]}</span>
              </div>
            ))}
          </div>
          <div className="tfp-card-foot"><span>Range · {data.note}</span><span>Click a range to compare</span></div>
        </section>

        <div className="tfp-stack">
          <section className="tfp-card">
            <div className="tfp-card-h"><div className="tfp-h3">Where it went</div><span className="tfp-cap">All-time</span></div>
            <div className="tfp-mini-list">
              {D.projects.slice(0, 4).map((p) => (
                <div className="tfp-mini-row" key={p.name}><i style={{ background: p.color }} /><div><b>{p.name}</b><span>{p.pct}% share</span></div><em>{p.time}</em></div>
              ))}
            </div>
          </section>
          <section className="tfp-card">
            <div className="tfp-card-h"><div className="tfp-h3">Goal-directed</div><span className="tfp-cap">This week</span></div>
            <div className="tfp-ring-line">
              <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden>
                <circle cx="36" cy="36" r="28" fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="7" />
                <circle cx="36" cy="36" r="28" fill="none" stroke="var(--tf-accent)" strokeWidth="7" strokeLinecap="round" strokeDasharray="175.9 175.9" transform="rotate(-90 36 36)" />
                <text x="36" y="40" textAnchor="middle" fontSize="15" fontWeight="800" fill="currentColor" fontFamily={MONO}>100%</text>
              </svg>
              <div><b>No stray hours.</b><span>42h 45m directed across active goals.</span></div>
            </div>
          </section>
        </div>
      </div>

      <div className="tfp-grid tfp-grid--analytics-bottom">
        <section className="tfp-card">
          <div className="tfp-card-h"><div className="tfp-h3">Focus by day &amp; hour</div><span className="tfp-cap">When the work happens</span></div>
          <div className="tfp-heat">
            <div />
            {["8a", "9a", "10a", "11a", "12p", "1p", "2p", "3p", "4p", "5p", "6p", "7p"].map((h) => <span key={h} className="tfp-heat-h">{h}</span>)}
            {D.days.map((d, di) => (
              <div key={d} style={{ display: "contents" }}>
                <span className="tfp-heat-d">{d.slice(0, 3)}</span>
                {HEAT[di].map((v, ci) => <i key={ci} className="tfp-heat-c" style={{ background: HEAT_LEVELS[v] }} />)}
              </div>
            ))}
          </div>
        </section>
        <section className="tfp-card">
          <div className="tfp-card-h">
            <div className="tfp-h3">Metric breakdown</div>
            <div className="tfp-seg">
              {(["Tracked", "Goal-directed"] as const).map((m) => <button key={m} type="button" className={metric === m ? "is-on" : ""} onClick={() => setMetric(m)}>{m}</button>)}
            </div>
          </div>
          <div className="tfp-metric-list">
            {D.projects.slice(0, 4).map((p) => (
              <div key={p.name} className="tfp-metric-row">
                <span>{p.name}</span>
                <div className="tfp-progress"><i style={{ width: `${metric === "Tracked" ? p.pct : Math.min(100, p.pct + 18)}%`, background: p.color }} /></div>
                <b>{metric === "Tracked" ? `${p.pct}%` : `${Math.min(100, p.pct + 18)}%`}</b>
              </div>
            ))}
          </div>
        </section>
        <section className="tfp-card">
          <div className="tfp-card-h"><div className="tfp-h3">Sessions</div><span className="tfp-cap">Last 24h</span></div>
          <div className="tfp-mini-list">
            {D.sessions.slice(0, 4).map((s) => (
              <div className="tfp-mini-row" key={s.time + s.name}><i style={{ background: s.color }} /><div><b>{s.name}</b><span>{s.project} · {s.time}</span></div><em>{s.dur}</em></div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function HistoryPage() {
  const [q, setQ] = useState("");
  const [project, setProject] = useState("All projects");
  const groups = useMemo(() => {
    return LAB_HISTORY.map((g) => ({
      ...g,
      sessions: g.sessions.filter((s) => {
        const okQ = !q || `${s.name} ${s.project}`.toLowerCase().includes(q.toLowerCase());
        const okP = project === "All projects" || s.project === project;
        return okQ && okP;
      }),
    })).filter((g) => g.sessions.length > 0);
  }, [q, project]);

  const exportCsv = () => {
    const rows = [["Date", "Time", "Project", "Session", "Duration"]];
    LAB_HISTORY.forEach((g) => g.sessions.forEach((s) => rows.push([g.day, s.time, s.project, s.name, s.dur])));
    const blob = new Blob([rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kairos-time-history.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="tfp-toolbar">
        <div className="tfp-search">
          <Search size={14} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sessions or projects…" aria-label="Search sessions" />
        </div>
        <select className="tfp-select" value={project} onChange={(e) => setProject(e.target.value)} aria-label="Filter project">
          <option>All projects</option>
          {D.projects.map((p) => <option key={p.name}>{p.name}</option>)}
        </select>
        <button className="tfp-btn" type="button" onClick={exportCsv}><Download size={13} /> Export CSV</button>
      </div>
      <div className="tfp-stack">
        {groups.length === 0 && <div className="tfp-card tfp-empty">No sessions match that search. Try another project or phrase.</div>}
        {groups.map((g) => (
          <section className="tfp-card" key={g.day}>
            <div className="tfp-card-h">
              <div className="tfp-cap">{g.day}</div>
              <div className="tfp-cap">{g.total} · {g.sessions.length} entries</div>
            </div>
            <div className="tfp-history-table">
              {g.sessions.map((s) => (
                <div className="tfp-history-row" key={s.time + s.name}>
                  <span className="tfp-history-time">{s.time}</span>
                  <span className="tfp-history-dot" style={{ background: D.projects.find((p) => p.name === s.project)?.color ?? "#999" }} />
                  <span className="tfp-history-name">{s.name}</span>
                  <span className="tfp-history-proj">{s.project}</span>
                  <span className="tfp-history-dur">{s.dur}</span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [weekStart, setWeekStart] = useState<"Monday" | "Sunday">("Monday");
  const [timeFormat, setTimeFormat] = useState<"24-hour" | "12-hour">("24-hour");
  const [notifications, setNotifications] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [pomodoroSound, setPomodoroSound] = useState(false);
  const [workspace, setWorkspace] = useState("Startup Work");
  const [name, setName] = useState(D.user.name);
  const [timezone, setTimezone] = useState("Europe/London");
  const save = () => { setSaved(true); window.setTimeout(() => setSaved(false), 1800); };
  return (
    <div className="tfp-grid tfp-grid--settings">
      <section className="tfp-card">
        <div className="tfp-cap">Profile &amp; workspace</div>
        <div className="tfp-form">
          <label><span>Name</span><input className="tfp-input" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label><span>Email</span><input className="tfp-input" value={D.user.email} readOnly /></label>
          <label><span>Workspace name</span><input className="tfp-input" value={workspace} onChange={(e) => setWorkspace(e.target.value)} /></label>
          <label><span>Timezone</span>
            <select className="tfp-input" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
              <option>Europe/London</option><option>Europe/Berlin</option><option>America/New_York</option><option>Asia/Dhaka</option>
            </select>
          </label>
        </div>
        <div className="tfp-form-foot">
          <span className="tfp-muted">Changes apply across web, macOS, Windows and Android.</span>
          <button className="tfp-btn is-primary" type="button" onClick={save}>{saved ? <Check size={13} /> : null}{saved ? "Saved" : "Save changes"}</button>
        </div>
      </section>

      <div className="tfp-stack">
        <section className="tfp-card">
          <div className="tfp-cap">Week &amp; time</div>
          <div className="tfp-setting-row">
            <div><b>Week starts on</b><span>Used in calendar and week totals</span></div>
            <div className="tfp-seg">
              {(["Monday", "Sunday"] as const).map((v) => <button key={v} type="button" className={weekStart === v ? "is-on" : ""} onClick={() => setWeekStart(v)}>{v}</button>)}
            </div>
          </div>
          <div className="tfp-setting-row">
            <div><b>Time format</b><span>Applies to timer, history and receipts</span></div>
            <div className="tfp-seg">
              {(["24-hour", "12-hour"] as const).map((v) => <button key={v} type="button" className={timeFormat === v ? "is-on" : ""} onClick={() => setTimeFormat(v)}>{v}</button>)}
            </div>
          </div>
        </section>
        <section className="tfp-card">
          <div className="tfp-cap">Notifications</div>
          {[
            { label: "Session reminders", note: "A quiet nudge when a timer is still running", value: notifications, set: setNotifications },
            { label: "Weekly digest", note: "Sunday evening summary of the week", value: weeklyDigest, set: setWeeklyDigest },
            { label: "Pomodoro chime", note: "Soft chime when a focus block ends", value: pomodoroSound, set: setPomodoroSound },
          ].map((row) => (
            <div className="tfp-setting-row" key={row.label}>
              <div><b>{row.label}</b><span>{row.note}</span></div>
              <button type="button" className={`tfp-toggle ${row.value ? "is-on" : ""}`} onClick={() => row.set(!row.value)} aria-pressed={row.value}><i /></button>
            </div>
          ))}
        </section>
        <section className="tfp-card">
          <div className="tfp-card-h"><div><b>Export data</b><span className="tfp-muted" style={{ display: "block", marginTop: 3 }}>Sessions, projects, goals and habits as CSV.</span></div><button className="tfp-btn" type="button"><Download size={13} /> Export all</button></div>
        </section>
      </div>
    </div>
  );
}

const SECTION_PAGES: Record<LabSectionSlug, () => React.JSX.Element> = {
  timer: TimerPage,
  calendar: CalendarPage,
  projects: ProjectsPage,
  goals: GoalsPage,
  analytics: AnalyticsPage,
  history: HistoryPage,
  settings: SettingsPage,
};

export function FeaturePage({ slug, section }: { slug: string; section: LabSectionSlug }) {
  const meta = SECTION_META[section];
  const Page = SECTION_PAGES[section];
  const sectionLabel = pageTitle(section);
  return (
    <div className={`tfp tfp-${slug}`}>
      <header className="tfp-head">
        <div>
          <div className="tfp-kicker">{meta.kicker}</div>
          <h1>{meta.title}</h1>
          <p>{meta.note}</p>
        </div>
        <div className="tfp-head-actions">
          <span className="tfp-chip"><Clock3 size={12} /> {sectionLabel}</span>
          <span className="tfp-chip">{D.date} · {D.weekLabel}</span>
        </div>
      </header>
      <Page />
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Clock3,
  Flame,
  FolderKanban,
  History,
  Home,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  Square,
  Target,
  Timer,
  TrendingUp,
} from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const mono = "var(--font-geist-mono), monospace";

function curve(points: { x: number; y: number }[]) {
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1];
    const c = points[i];
    const cx = ((p.x + c.x) / 2).toFixed(1);
    d += ` C ${cx} ${p.y.toFixed(1)}, ${cx} ${c.y.toFixed(1)}, ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
  }
  return d;
}

const WEEK_SETS = {
  week: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    values: D.hours,
    caption: "42h 45m across seven days · average 6h 06m",
    footLeft: "Peak Thu · 8h 06m",
  },
  month: {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    values: [34.2, 39.8, 41.5, 36.9],
    caption: "152h 24m across four weeks · average 38h 06m",
    footLeft: "Best week · Week 3",
  },
};

function WeekChart({ labels, values }: { labels: string[]; values: number[] }) {
  const W = 620;
  const H = 204;
  const padX = 18;
  const padY = 26;
  const max = Math.max(...values) * 1.22;
  const points = values.map((v, i) => ({
    x: padX + (i / (values.length - 1 || 1)) * (W - padX * 2),
    y: padY + (1 - v / max) * (H - padY * 2),
  }));
  const line = curve(points);
  const area = `${line} L ${points[points.length - 1].x.toFixed(1)} ${H - padY} L ${points[0].x.toFixed(1)} ${H - padY} Z`;
  const peak = values.indexOf(Math.max(...values));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="ap-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff6a3d" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ff6a3d" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line
          key={f}
          x1={padX}
          x2={W - padX}
          y1={padY + (1 - f) * (H - padY * 2)}
          y2={padY + (1 - f) * (H - padY * 2)}
          stroke="rgba(23,23,18,.075)"
          strokeDasharray="3 5"
        />
      ))}
      <path d={area} fill="url(#ap-area)" />
      <path d={line} fill="none" stroke="#ff5b2e" strokeWidth="2.6" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={labels[i]}>
          {i === peak && (
            <>
              <line x1={p.x} x2={p.x} y1={p.y} y2={H - padY} stroke="rgba(255,91,46,.28)" strokeDasharray="3 4" />
              <rect x={p.x - 57} y={padY - 24} width="114" height="20" rx="6" fill="#1a1914" />
              <text x={p.x} y={padY - 10} textAnchor="middle" fill="#f8f3e8" fontSize="8.5" fontFamily={mono}>
                Thu · 8h 06m
              </text>
            </>
          )}
          <circle cx={p.x} cy={p.y} r={i === peak ? 5 : 3.6} fill="#fbf9f4" stroke="#ff5b2e" strokeWidth={i === peak ? 3 : 2} />
        </g>
      ))}
      {points.map((p, i) => (
        <text key={`l-${labels[i]}`} x={p.x} y={H - 4} textAnchor="middle" fill={i === peak ? "#d94a20" : "#948d7f"} fontSize="9" fontWeight={600} fontFamily={mono}>
          {labels[i]}
        </text>
      ))}
    </svg>
  );
}

function Spark({ values }: { values: number[] }) {
  const W = 112;
  const H = 46;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values
    .map((v, i) => ({
      x: 4 + (i / (values.length - 1)) * (W - 8),
      y: H - 4 - ((v - min) / (max - min || 1)) * (H - 10),
    }))
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden>
      <polygon points={`4,${H - 4} ${pts} ${W - 4},${H - 4}`} fill="#ff5b2e" opacity="0.12" />
      <polyline points={pts} fill="none" stroke="#ff5b2e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Aperture() {
  const t = useLabTimer(D.timerStart);
  const [range, setRange] = useState<"week" | "month">("week");
  const set = WEEK_SETS[range];
  const habits = useMemo(() => D.habits.slice(0, 4), []);
  return (
    <div className="ap">
      <aside className="ap-rail">
        <div className="ap-logo">
          <img src="/brand/kairos-mark.png" alt="Kairos" />
        </div>
        <span className="ap-rail-btn is-on" title="Home"><Home size={17} /></span>
        <span className="ap-rail-btn" title="Timer"><Timer size={17} /></span>
        <span className="ap-rail-btn" title="Calendar"><CalendarDays size={17} /></span>
        <span className="ap-rail-btn" title="Projects"><FolderKanban size={17} /></span>
        <span className="ap-rail-btn" title="Goals"><Target size={17} /></span>
        <span className="ap-rail-btn" title="Analytics"><BarChart3 size={17} /></span>
        <span className="ap-rail-btn" title="History"><History size={17} /></span>
        <span className="ap-rail-sp" />
        <span className="ap-rail-btn" title="Settings"><Settings size={17} /></span>
        <span className="ap-avatar">{D.user.initials}</span>
      </aside>

      <main className="ap-main">
        <header className="ap-head">
          <div>
            <div className="ap-kicker">{D.date} · {D.weekLabel}</div>
            <h1>Good morning, <em>Alex.</em></h1>
          </div>
          <div className="ap-head-r">
            <div className="ap-search">
              <Search size={14} />
              Search anything
              <kbd>⌘K</kbd>
            </div>
            <button className="ap-icon-btn" title="Quick add" type="button"><Plus size={15} /></button>
            <button className="ap-icon-btn" title="Add time" type="button"><Clock3 size={15} /></button>
          </div>
        </header>

        <section className="ap-hero">
          <div className="ap-now">
            <div className="ap-now-top">
              <div className="ap-now-label"><span className="ap-pulse" />Now tracking</div>
              <div className="ap-now-auto">Auto-saved · 2s ago</div>
            </div>
            <div className="ap-clock" aria-live="polite">
              {t.clock.slice(0, 2)}<span className="ap-colon">:</span>{t.clock.slice(3, 5)}<span className="ap-colon">:</span>{t.clock.slice(6)}
            </div>
            <div className="ap-now-meta">
              <span className="ap-now-proj"><span className="ap-dot" />{D.project}</span>
              <span className="ap-now-task">— {D.task}</span>
            </div>
            <div className="ap-now-actions">
              <button className="ap-btn ap-btn--primary" type="button" onClick={t.toggle}>
                {t.running ? <Pause size={14} /> : <Play size={14} />}
                {t.running ? "Pause" : "Resume"}
              </button>
              <button className="ap-btn ap-btn--ghost" type="button" onClick={t.stop}>
                <Square size={11} /> Stop
              </button>
              <button className="ap-btn ap-btn--icon" type="button" title="More"><MoreHorizontal size={16} /></button>
            </div>
            <div className="ap-now-facts">
              <div className="ap-fact"><b>42h 45m</b><span>this week</span></div>
              <div className="ap-fact"><b>100%</b><span>goal-directed</span></div>
              <div className="ap-fact"><b>9 days</b><span>best streak</span></div>
              <div className="ap-fact"><b>{D.today}</b><span>today</span></div>
            </div>
          </div>

          <div className="ap-side">
            <div className="ap-today">
              <div className="ap-today-head">
                <span className="ap-cap">Today</span>
                <span className="ap-delta"><TrendingUp size={11} /> {D.todayDelta}</span>
              </div>
              <div className="ap-today-body">
                <div>
                  <div className="ap-today-val">{D.today}</div>
                  <div className="ap-today-sub">vs 28m yesterday</div>
                </div>
                <div className="ap-today-spark"><Spark values={[1.1, 2.2, 1.8, 3.2, 2.8, 3.8, 4.1]} /></div>
              </div>
            </div>

            <div className="ap-next">
              <div className="ap-next-head">
                <span className="ap-cap">Today, in order</span>
                <a className="ap-next-more" href="#today">Full day →</a>
              </div>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="ap-next-row" key={s.start + s.name}>
                  <span className="ap-next-time">{s.start}</span>
                  <span className="ap-dot" style={{ background: s.color, width: 6, height: 6, borderRadius: 2 }} />
                  <span className="ap-next-name">{s.name}</span>
                  {s.live ? (
                    <span className="ap-next-live"><span className="ap-pulse" style={{ width: 4, height: 4 }} />live</span>
                  ) : (
                    <span className="ap-next-time" style={{ width: "auto", textAlign: "right" }}>{s.end}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ap-lower">
          <article className="ap-card ap-week">
            <div className="ap-card-h">
              <div>
                <h2 className="ap-h3">The week in hours</h2>
                <div className="ap-sub">{set.caption}</div>
              </div>
              <div className="ap-tabs" role="tablist" aria-label="Range">
                <button className={`ap-tab ${range === "week" ? "is-on" : ""}`} onClick={() => setRange("week")} type="button">Week</button>
                <button className={`ap-tab ${range === "month" ? "is-on" : ""}`} onClick={() => setRange("month")} type="button">Month</button>
              </div>
            </div>
            <div className="ap-week-chart">
              <WeekChart labels={set.labels} values={set.values} />
            </div>
            <div className="ap-week-footer">
              <span><b>{set.footLeft}</b></span>
              <span className="ap-ann">Live from your sessions</span>
            </div>
          </article>

          <article className="ap-card">
            <div className="ap-card-h">
              <div>
                <h2 className="ap-h3">Where it went</h2>
                <div className="ap-sub">All-time share</div>
              </div>
              <span className="ap-cap" style={{ color: "#d94a20" }}>All →</span>
            </div>
            <div style={{ marginTop: 8 }}>
              {D.projects.slice(0, 5).map((p) => (
                <div className="ap-where-row" key={p.name}>
                  <div className="ap-where-top">
                    <span className="ap-where-name"><span className="ap-dot" style={{ background: p.color }} />{p.name}</span>
                    <span className="ap-where-time">{p.time}</span>
                  </div>
                  <div className="ap-where-bar"><i style={{ width: `${p.pct}%`, background: p.color }} /></div>
                </div>
              ))}
            </div>
          </article>

          <article className="ap-card">
            <div className="ap-card-h">
              <div>
                <h2 className="ap-h3">Habits</h2>
                <div className="ap-sub">Last 14 days · minutes, not checkboxes</div>
              </div>
              <Flame size={15} color="#d94a20" />
            </div>
            <div style={{ marginTop: 8 }}>
              {habits.map((h) => (
                <div className="ap-habit-row" key={h.name}>
                  <span className="ap-habit-n">{h.name}</span>
                  <div className="ap-habit-dots">
                    {h.cells.slice(-10).map((v, i) => (
                      <i key={i} style={{ background: v > 0 ? h.color : "rgba(23,23,18,.08)", opacity: v > 0 ? 0.25 + v * 0.18 : 1 }} />
                    ))}
                  </div>
                  <span className="ap-habit-streak">{h.streak}d</span>
                </div>
              ))}
            </div>
            <div className="ap-week-footer" style={{ marginTop: "auto" }}>
              <span><b>6/10 on track</b></span>
              <span className="ap-ann">Open goals →</span>
            </div>
          </article>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

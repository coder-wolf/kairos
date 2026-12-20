"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Download,
  Filter,
  FolderKanban,
  Pause,
  Play,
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

const RANGES = {
  Week: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    values: D.hours,
    total: "42h 45m",
    delta: "↑ 202%",
    sub: "This week · 7 days",
    note: "Thu · 8h 06m",
  },
  Month: {
    labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    values: [34.2, 39.8, 41.5, 36.9],
    total: "152h 24m",
    delta: "↑ 18%",
    sub: "December · 4 weeks",
    note: "Wk 3 · 41h 30m",
  },
  Quarter: {
    labels: ["Oct", "Nov", "Dec"],
    values: [132, 148, 152.4],
    total: "432h 12m",
    delta: "↑ 12%",
    sub: "Q4 · 12 weeks",
    note: "Dec leads",
  },
};

const HEAT = [
  [1, 2, 3, 3, 2, 0, 2, 3, 2, 1, 0, 0],
  [2, 3, 4, 3, 3, 1, 2, 4, 3, 2, 0, 0],
  [1, 2, 3, 2, 2, 0, 1, 3, 2, 1, 0, 0],
  [3, 4, 5, 4, 4, 2, 3, 5, 4, 3, 1, 0],
  [2, 3, 3, 2, 3, 1, 2, 4, 3, 2, 1, 0],
  [0, 1, 2, 2, 1, 0, 1, 2, 1, 0, 0, 0],
  [0, 1, 2, 2, 2, 1, 1, 2, 3, 2, 1, 0],
];
const HEAT_COLORS = ["#eef2f8", "#e3eaff", "#b8c8ff", "#7c97ff", "#4769f5", "#2444d6"];

function Spark({ values, color }: { values: number[]; color: string }) {
  const w = 84;
  const h = 36;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values
    .map((v, i) => `${(4 + (i / (values.length - 1)) * (w - 8)).toFixed(1)},${(h - 4 - ((v - min) / (max - min || 1)) * (h - 10)).toFixed(1)}`)
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <polygon points={`4,${h - 4} ${pts} ${w - 4},${h - 4}`} fill={color} opacity="0.12" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RangeChart({ range }: { range: keyof typeof RANGES }) {
  const { labels, values, note } = RANGES[range];
  const W = 760;
  const H = 180;
  const padX = 14;
  const padTop = 28;
  const padBottom = 24;
  const max = Math.max(...values) * 1.18;
  const points = values.map((v, i) => ({
    x: padX + (i / (values.length - 1 || 1)) * (W - padX * 2),
    y: padTop + (1 - v / max) * (H - padTop - padBottom),
  }));
  const line = curve(points);
  const area = `${line} L ${points[points.length - 1].x.toFixed(1)} ${H - padBottom} L ${points[0].x.toFixed(1)} ${H - padBottom} Z`;
  const peak = values.indexOf(Math.max(...values));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="pr-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3558ff" stopOpacity="0.24" />
          <stop offset="1" stopColor="#3558ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.2, 0.4, 0.6, 0.8].map((f) => (
        <line key={f} x1={padX} x2={W - padX} y1={padTop + f * (H - padTop - padBottom)} y2={padTop + f * (H - padTop - padBottom)} stroke="#e8ecf4" strokeDasharray="3 5" />
      ))}
      <path d={area} fill="url(#pr-area)" />
      <path d={line} fill="none" stroke="#3558ff" strokeWidth="2.6" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={labels[i]}>
          {i === peak && (
            <>
              <line x1={p.x} x2={p.x} y1={p.y} y2={H - padBottom} stroke="rgba(53,88,255,.25)" strokeDasharray="3 4" />
              <rect x={Math.min(W - 96, Math.max(4, p.x - 45))} y={2} width="90" height="19" rx="6" fill="#121827" />
              <text x={Math.min(W - 96, Math.max(4, p.x - 45)) + 45} y={15} textAnchor="middle" fill="#fff" fontSize="8.5" fontWeight="700" fontFamily={mono}>{note}</text>
            </>
          )}
          <circle cx={p.x} cy={p.y} r={i === peak ? 5 : 3.4} fill="#fff" stroke="#3558ff" strokeWidth={i === peak ? 3 : 2} />
          <text x={p.x} y={H - 4} textAnchor="middle" fill={i === peak ? "#3558ff" : "#8f99a8"} fontSize="9" fontWeight="600" fontFamily={mono}>{labels[i]}</text>
        </g>
      ))}
    </svg>
  );
}

function RhythmChart() {
  const W = 330;
  const H = 138;
  const max = 10;
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const n = D.hours.length;
  const slot = W / n;
  const bw = slot * 0.54;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden>
      {[0.33, 0.66, 1].map((f) => (
        <line key={f} x1="0" x2={W} y1={12 + (1 - f) * (H - 44)} y2={12 + (1 - f) * (H - 44)} stroke="#eef1f6" />
      ))}
      {D.hours.map((v, i) => {
        const bh = (v / max) * (H - 44);
        const x = i * slot + (slot - bw) / 2;
        const y = 12 + (H - 44) - bh;
        return (
          <g key={labels[i]}>
            <rect x={x} y={y} width={bw} height={bh} rx="4" fill={i === 3 ? "#3558ff" : "#cdd9ff"} />
            <text x={x + bw / 2} y={y - 5} textAnchor="middle" fill="#5f6b7c" fontSize="8" fontWeight="700" fontFamily={mono}>{v}h</text>
            <text x={x + bw / 2} y={H - 6} textAnchor="middle" fill="#929caa" fontSize="8.5" fontWeight="600" fontFamily={mono}>{labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Prism() {
  const t = useLabTimer(D.timerStart);
  const [range, setRange] = useState<keyof typeof RANGES>("Week");
  const data = RANGES[range];
  const topProjects = useMemo(() => D.projects.slice(0, 4), []);
  return (
    <div className="pr">
      <header className="pr-top">
        <div className="pr-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <b>KAIROS</b>
        </div>
        <nav className="pr-nav">
          <span>Home</span><span>Timer</span><span>Calendar</span><span>Goals</span><span className="is-on">Analytics</span><span>History</span>
        </nav>
        <div className="pr-top-r">
          <button className="pr-live" type="button" onClick={t.toggle}>
            <i /> {t.clock} · {D.project} {t.running ? <Pause size={10} /> : <Play size={10} />}
          </button>
          <button className="pr-chip" type="button"><CalendarDays size={12} /> Dec 14 – 20, 2026 <ChevronDown size={11} /></button>
          <button className="pr-chip" type="button"><FolderKanban size={12} /> All projects <ChevronDown size={11} /></button>
          <button className="pr-chip is-blue" type="button"><Download size={12} /> Export</button>
          <span className="pr-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="pr-main">
        <div className="pr-head">
          <div>
            <h1>Analytics overview</h1>
            <p>Where the hours went — live from your workspace</p>
          </div>
          <div style={{ display: "flex", gap: 7 }}>
            <button className="pr-chip" type="button">{rangesLabel(range)}</button>
            <button className="pr-chip" type="button"><Filter size={12} /> Filters</button>
          </div>
        </div>

        <section className="pr-kpis">
          <div className="pr-kpi">
            <div><div className="pr-kpi-l">Today</div><div className="pr-kpi-v">{D.today}</div><div className="pr-kpi-m"><b>↑ 73%</b> vs yesterday</div></div>
            <div className="pr-kpi-sp"><Spark values={[1.1, 2.2, 1.8, 3.2, 2.8, 3.8, 4.1]} color="#ff6a3d" /></div>
          </div>
          <div className="pr-kpi">
            <div><div className="pr-kpi-l">This week</div><div className="pr-kpi-v">{D.week}</div><div className="pr-kpi-m"><b>↑ 202%</b> vs last week</div></div>
            <div className="pr-kpi-sp"><Spark values={D.hours} color="#3558ff" /></div>
          </div>
          <div className="pr-kpi">
            <div><div className="pr-kpi-l">Goal-directed</div><div className="pr-kpi-v">100%</div><div className="pr-kpi-m">{D.goalMeta} · 42h 45m</div></div>
            <div className="pr-kpi-sp"><Spark values={[72, 80, 76, 85, 90, 94, 100]} color="#17936b" /></div>
          </div>
          <div className="pr-kpi">
            <div><div className="pr-kpi-l">Best streak</div><div className="pr-kpi-v">9 <small>days</small></div><div className="pr-kpi-m">Move the startup forward</div></div>
            <div className="pr-kpi-sp"><Spark values={[2, 3, 4, 5, 5, 7, 9]} color="#d59c2e" /></div>
          </div>
        </section>

        <section className="pr-mid">
          <article className="pr-card pr-chart-card">
            <div className="pr-card-h">
              <div>
                <div className="pr-card-t">Time tracked over time</div>
                <div className="pr-card-s">{data.sub} · all projects combined</div>
              </div>
              <div className="pr-tabs">
                {(["Week", "Month", "Quarter"] as const).map((r) => (
                  <button key={r} type="button" className={range === r ? "is-on" : ""} onClick={() => setRange(r)}>{r}</button>
                ))}
              </div>
            </div>
            <div className="pr-chart-headline">
              <b>{data.total}</b>
              <span>{data.delta}</span>
              <span style={{ color: "#7b8594", background: "transparent", fontFamily: "inherit" }}>vs previous period</span>
            </div>
            <div className="pr-chart">
              <RangeChart range={range} />
            </div>
            <div className="pr-chart-legend">
              <span><i style={{ background: "#3558ff" }} /> Tracked hours</span>
              <span><i style={{ background: "#cdd9ff" }} /> Goal-directed</span>
              <span style={{ marginLeft: "auto", color: "#3558ff" }}>Click a range to compare ↗</span>
            </div>
          </article>

          <div className="pr-mid-r">
            <article className="pr-card pr-goal">
              <svg width="118" height="118" viewBox="0 0 118 118" aria-hidden style={{ flexShrink: 0 }}>
                <circle cx="59" cy="59" r="48" fill="none" stroke="#eef1f7" strokeWidth="12" />
                <circle cx="59" cy="59" r="48" fill="none" stroke="#3558ff" strokeWidth="12" strokeLinecap="round" strokeDasharray="301.6 301.6" transform="rotate(-90 59 59)" />
                <text x="59" y="64" textAnchor="middle" fontSize="25" fontWeight="800" fill="#121827" fontFamily={mono}>100%</text>
              </svg>
              <div className="pr-goal-txt">
                <div className="k">Goal-directed week</div>
                <div className="big">No stray hours.</div>
                <div className="sm">42h 45m went toward active goals. {D.goalMeta} this week.</div>
                <a className="lk" href="#goals">See breakdown →</a>
              </div>
            </article>

            <article className="pr-card pr-projects">
              <div className="pr-card-h">
                <div><div className="pr-card-t">Top projects</div><div className="pr-card-s">All-time share of tracked time</div></div>
                <a className="pr-link" href="#projects">All →</a>
              </div>
              <div style={{ marginTop: 6 }}>
                {topProjects.map((p) => (
                  <div className="pr-pr-row" key={p.name}>
                    <div className="pr-pr-top">
                      <span className="pr-pr-n"><i style={{ background: p.color }} />{p.name}</span>
                      <span className="pr-pr-v">{p.time}</span>
                    </div>
                    <div className="pr-pr-bar"><i style={{ width: `${p.pct}%`, background: p.color }} /></div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section className="pr-bottom">
          <article className="pr-card">
            <div className="pr-card-h">
              <div><div className="pr-card-t">Focus by day &amp; hour</div><div className="pr-card-s">When your best work actually happens</div></div>
              <a className="pr-link" href="#focus">Details →</a>
            </div>
            <div className="pr-heat">
              <div />
              {["8a", "9a", "10a", "11a", "12p", "1p", "2p", "3p", "4p", "5p", "6p", "7p"].map((h) => <div key={h} className="pr-heat-h">{h}</div>)}
              {D.days.map((d, di) => (
                <div key={d} style={{ display: "contents" }}>
                  <div className="pr-heat-d">{d.slice(0, 3)}</div>
                  {HEAT[di].map((v, ci) => (
                    <div key={ci} className="pr-heat-c" style={{ background: HEAT_COLORS[v] }} />
                  ))}
                </div>
              ))}
            </div>
            <div className="pr-heat-legend">
              <span>Quiet</span>
              <span>{HEAT_COLORS.map((c) => <i key={c} style={{ background: c }} />)}</span>
              <span>Deep focus</span>
            </div>
          </article>

          <article className="pr-card">
            <div className="pr-card-h">
              <div><div className="pr-card-t">Week rhythm</div><div className="pr-card-s">Hours per day · target 30h</div></div>
              <span className="pr-link" style={{ color: "#17936b" }}>avg 6h 06m</span>
            </div>
            <div className="pr-rhythm"><RhythmChart /></div>
          </article>

          <article className="pr-card">
            <div className="pr-card-h">
              <div><div className="pr-card-t">Recent sessions</div><div className="pr-card-s">Today&apos;s entries &amp; last 24 hours</div></div>
              <a className="pr-link" href="#history">Full history →</a>
            </div>
            <div className="pr-sessions">
              {D.sessions.slice(0, 4).map((s) => (
                <div className="pr-srow" key={s.time + s.name}>
                  <span className="pr-sdot" style={{ background: s.color }} />
                  <div style={{ minWidth: 0 }}>
                    <div className="pr-sname">{s.name}</div>
                    <div className="pr-sproj">{s.project} · {s.time}</div>
                  </div>
                  <span className="pr-sdur">{s.dur}</span>
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

function rangesLabel(r: keyof typeof RANGES) {
  return r === "Week" ? "This week" : r === "Month" ? "This month" : "This quarter";
}

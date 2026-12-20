"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  Clock3,
  FolderKanban,
  History,
  Home,
  Pause,
  Play,
  Plus,
  Settings,
  Square,
  Target,
  Timer,
} from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const NAV = [
  { label: "Overview", href: "/labs/meridian", icon: Home },
  { label: "Timer", href: "/labs/meridian/timer", icon: Timer },
  { label: "Calendar", href: "/labs/meridian/calendar", icon: CalendarDays },
  { label: "Projects", href: "/labs/meridian/projects", icon: FolderKanban },
  { label: "Goals & habits", href: "/labs/meridian/goals", icon: Target },
  { label: "Analytics", href: "/labs/meridian/analytics", icon: BarChart3 },
  { label: "Time history", href: "/labs/meridian/history", icon: History },
];

function curve(points: { x: number; y: number }[]) {
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1];
    const tp = points[i];
    const cx = ((p.x + tp.x) / 2).toFixed(1);
    d += ` C ${cx} ${p.y.toFixed(1)}, ${cx} ${tp.y.toFixed(1)}, ${tp.x.toFixed(1)} ${tp.y.toFixed(1)}`;
  }
  return d;
}

function MdChart() {
  const W = 730;
  const H = 156;
  const padX = 12;
  const padY = 22;
  const max = 10;
  const pts = D.hours.map((v, i) => ({
    x: padX + (i / (D.hours.length - 1)) * (W - padX * 2),
    y: padY + (1 - v / max) * (H - padY * 2),
  }));
  const line = curve(pts);
  const area = `${line} L ${pts[pts.length - 1].x} ${H - padY} L ${pts[0].x} ${H - padY} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="md-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9cc1f2" stopOpacity=".28" />
          <stop offset="1" stopColor="#9cc1f2" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={padX} x2={W - padX} y1={padY + f * (H - padY * 2)} y2={padY + f * (H - padY * 2)} stroke="rgba(190,215,245,.1)" strokeDasharray="2 5" />
      ))}
      <path d={area} fill="url(#md-area)" />
      <path d={line} fill="none" stroke="#bcd7f6" strokeWidth="2" strokeLinecap="round" />
      {pts.map((p, i) => (
        <g key={D.days[i]}>
          <circle cx={p.x} cy={p.y} r={i === 3 ? 4.5 : 3} fill="#0a1627" stroke={i === 3 ? "#d7b27a" : "#bcd7f6"} strokeWidth="2" />
          <text x={p.x} y={H - 3} textAnchor="middle" fill={i === 3 ? "#d7b27a" : "#6f86a2"} fontSize="8" fontWeight="600" fontFamily="var(--font-geist-mono), monospace">{D.days[i].slice(0, 3).toUpperCase()}</text>
        </g>
      ))}
      <g>
        <rect x={pts[3].x - 46} y={2} width="92" height="18" rx="4" fill="#d7b27a" />
        <text x={pts[3].x} y={14} textAnchor="middle" fill="#08111f" fontSize="8" fontWeight="700" fontFamily="var(--font-geist-mono), monospace">THU · 8h 06m</text>
      </g>
    </svg>
  );
}

export default function Meridian() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="md">
      <aside className="md-side">
        <Link href="/labs/meridian" className="md-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <div><b>KAIROS</b><span>Private ledger</span></div>
        </Link>
        <div className="md-nav-label">Navigation</div>
        <nav className="md-nav">
          {NAV.map((item, i) => (
            <Link key={item.label} href={item.href} className={i === 0 ? "is-on" : ""}>
              <item.icon size={15} /><span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="md-side-sp" />
        <div className="md-mini">
          <div className="md-mini-top"><i />{D.project} <span>{t.clock}</span></div>
          <div className="md-mini-sub">{D.task}</div>
        </div>
        <div className="md-user">
          <span>{D.user.initials}</span>
          <div><b>{D.user.name}</b><em>{D.user.email}</em></div>
          <Link href="/labs/meridian/settings" style={{ marginLeft: "auto", color: "#667b95" }}><Settings size={14} /></Link>
        </div>
      </aside>

      <div className="md-main">
        <header className="md-top">
          <div className="md-top-crumb"><span>Overview</span><span>/</span><b>Week 51</b></div>
          <div className="md-top-r"><span>{D.date}</span><b>Week 51</b></div>
        </header>

        <div className="md-content">
          <div className="md-head">
            <div>
              <div className="md-kicker">{D.date} · {D.weekLabel} · Meridian</div>
              <h1>Good morning, <em>Alex.</em></h1>
            </div>
            <div className="md-head-r">
              <Link href="/labs/meridian/timer" className="md-btn" style={{ textDecoration: "none" }}><Clock3 size={12} /> Add time</Link>
              <Link href="/labs/meridian/projects" className="md-btn is-gold" style={{ textDecoration: "none" }}><Plus size={12} /> New project</Link>
            </div>
          </div>

          <section className="md-hero">
            <article className="md-card md-week-card">
              <div className="md-week-top">
                <div>
                  <div className="md-cap">This week, accounted</div>
                  <div className="md-week-total">42h 45m</div>
                  <div className="md-week-sub"><b>↑ 202%</b> vs last week · average 6h 06m per day</div>
                </div>
                <div className="md-cap" style={{ textAlign: "right" }}>Week 51<br />Dec 14 — 20</div>
              </div>
              <div className="md-week-chart"><MdChart /></div>
            </article>

            <article className="md-card md-now">
              <div className="md-now-top">
                <div className="md-live-lab"><i />Tracking now</div>
                <span className="md-cap">Auto-saved</span>
              </div>
              <div className="md-now-clock">{t.clock}</div>
              <div className="md-now-pj"><i />{D.project}</div>
              <div className="md-now-task">{D.task} · started 15:00</div>
              <div className="md-now-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
              </div>
            </article>
          </section>

          <section className="md-lower">
            <article className="md-card">
              <div className="md-card-h">
                <div className="md-h3">Where it went</div>
                <Link className="md-link" href="/labs/meridian/analytics">Analytics →</Link>
              </div>
              <div style={{ marginTop: 8 }}>
                {D.projects.map((p, i) => (
                  <div className="md-area-row" key={p.name}>
                    <span className="md-area-num">0{i + 1}</span>
                    <span className="md-area-n">{p.name} <i style={{ background: p.color }} /></span>
                    <span className="md-area-v">{p.time}</span>
                    <span className="md-area-bar"><i style={{ width: `${p.pct}%` }} /></span>
                  </div>
                ))}
              </div>
              <div className="md-card-foot"><span>4 areas · 42h 45m</span><span>Open ledger →</span></div>
            </article>

            <article className="md-card">
              <div className="md-card-h">
                <div className="md-h3">Habits &amp; streaks</div>
                <Link className="md-link" href="/labs/meridian/goals">Goals →</Link>
              </div>
              <div style={{ marginTop: 8 }}>
                {D.habits.slice(0, 4).map((h) => (
                  <div className="md-habit-row" key={h.name}>
                    <span className="md-habit-n">{h.name}</span>
                    <span className="md-habit-cells">
                      {h.cells.slice(-10).map((v, i) => (
                        <i key={i} style={{ background: v > 0 ? "#d7b27a" : "rgba(190,215,245,.14)", opacity: v > 0 ? 0.35 + v * 0.16 : 1 }} />
                      ))}
                    </span>
                    <span className="md-habit-s"><b>{h.streak}d</b> · {h.pct}%</span>
                  </div>
                ))}
              </div>
              <div className="md-card-foot"><span>6/10 on track</span><span>Best streak 9 days</span></div>
            </article>

            <article className="md-card">
              <div className="md-card-h">
                <div className="md-h3">Today, in order</div>
                <Link className="md-link" href="/labs/meridian/calendar">Calendar →</Link>
              </div>
              <div style={{ marginTop: 8 }}>
                {D.schedule.slice(1, 5).map((s) => (
                  <div className="md-day-row" key={s.start + s.name}>
                    <span className="md-day-time">{s.start}</span>
                    <span className="md-day-dot" style={{ background: s.color }} />
                    <span className="md-day-name">{s.name}</span>
                    {s.live ? <span className="md-link">live</span> : <span className="md-day-end">{s.end}</span>}
                  </div>
                ))}
              </div>
              <div className="md-card-foot"><span>49m tracked today</span><span>↑ 73%</span></div>
            </article>
          </section>
        </div>
      </div>
      <LabSwitcher />
    </div>
  );
}

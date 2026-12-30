"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  Compass,
  FolderKanban,
  History,
  Home,
  Moon,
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
  { icon: Home, label: "Overview", href: "/labs/observatory" },
  { icon: Timer, label: "Timer", href: "/labs/observatory/timer" },
  { icon: CalendarDays, label: "Calendar", href: "/labs/observatory/calendar" },
  { icon: FolderKanban, label: "Projects", href: "/labs/observatory/projects" },
  { icon: Target, label: "Goals", href: "/labs/observatory/goals" },
  { icon: BarChart3, label: "Analytics", href: "/labs/observatory/analytics" },
  { icon: History, label: "History", href: "/labs/observatory/history" },
];

const STARS: { x: number; y: number; r: number }[] = [
  { x: 6, y: 12, r: 1.2 }, { x: 14, y: 30, r: 0.9 }, { x: 22, y: 8, r: 1.4 },
  { x: 31, y: 22, r: 0.8 }, { x: 40, y: 14, r: 1.1 }, { x: 48, y: 36, r: 0.9 },
  { x: 56, y: 10, r: 1.3 }, { x: 64, y: 26, r: 0.8 }, { x: 72, y: 16, r: 1.2 },
  { x: 80, y: 34, r: 0.9 }, { x: 88, y: 12, r: 1.4 }, { x: 94, y: 28, r: 0.8 },
  { x: 10, y: 52, r: 0.9 }, { x: 35, y: 58, r: 1.1 }, { x: 60, y: 54, r: 0.8 },
  { x: 84, y: 56, r: 1.2 }, { x: 18, y: 70, r: 1 }, { x: 46, y: 74, r: 0.9 },
  { x: 70, y: 68, r: 1.1 }, { x: 92, y: 72, r: 0.8 }, { x: 28, y: 84, r: 1.2 },
  { x: 54, y: 88, r: 0.9 }, { x: 78, y: 86, r: 1.3 },
];

function AstroChart() {
  const W = 780;
  const H = 258;
  const padX = 34;
  const padY = 34;
  const max = 10;
  const pts = D.hours.map((v, i) => ({
    x: padX + (i / (D.hours.length - 1)) * (W - padX * 2),
    y: padY + (1 - v / max) * (H - padY * 2),
  }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <radialGradient id="ob-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#d9a84e" stopOpacity=".35" />
          <stop offset="1" stopColor="#d9a84e" stopOpacity="0" />
        </radialGradient>
      </defs>
      {STARS.map((s, i) => <circle key={i} cx={(s.x / 100) * W} cy={(s.y / 100) * H} r={s.r} fill="#cfe0f5" opacity={0.55} />)}
      {[0.33, 0.66].map((f) => (
        <line key={f} x1={padX} x2={W - padX} y1={padY + f * (H - padY * 2)} y2={padY + f * (H - padY * 2)} stroke="rgba(190,210,240,.12)" strokeDasharray="2 6" />
      ))}
      <ellipse cx={pts[3].x} cy={pts[3].y} rx="54" ry="34" fill="url(#ob-glow)" />
      <path d={path} fill="none" stroke="#e8c881" strokeWidth="1.8" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <g key={D.days[i]}>
          {i === 3 && <circle cx={p.x} cy={p.y} r="11" fill="none" stroke="#d9a84e" strokeWidth="1" opacity=".65" />}
          {i === 3 && <circle cx={p.x} cy={p.y} r="18" fill="none" stroke="#d9a84e" strokeWidth="0.8" strokeDasharray="3 4" opacity=".45" />}
          <circle cx={p.x} cy={p.y} r={i === 3 ? 5 : 3.4} fill={i === 3 ? "#e8c881" : "#dce9fa"} stroke="#0b1020" strokeWidth="1.4" />
          <text x={p.x} y={p.y - 14} textAnchor="middle" fill={i === 3 ? "#e8c881" : "#8fa5c4"} fontSize="10" fontWeight="700" fontFamily="var(--font-geist-mono), monospace">{D.hours[i]}h</text>
          <text x={p.x} y={H - 8} textAnchor="middle" fill={i === 3 ? "#e8c881" : "#7288a8"} fontSize="9" fontWeight="600" fontFamily="var(--font-geist-mono), monospace" letterSpacing="1">{D.days[i].slice(0, 3).toUpperCase()} · {14 + i}</text>
        </g>
      ))}
      <text x={padX} y={16} fill="#63799b" fontSize="8" fontFamily="var(--font-geist-mono), monospace" letterSpacing="1.5">ALT 62°</text>
      <text x={W - padX} y={16} textAnchor="end" fill="#63799b" fontSize="8" fontFamily="var(--font-geist-mono), monospace" letterSpacing="1.5">DEC −18°</text>
    </svg>
  );
}

export default function Observatory() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="ob">
      <header className="ob-top">
        <Link prefetch={false} href="/labs/observatory" className="ob-brand" style={{ textDecoration: "none" }}>
          <img src="/brand/kairos-mark.png" alt="" />
          <div><b>KAIROS</b><span>Observatory · Week 51</span></div>
        </Link>
        <div className="ob-topmid">LAT 51.4772° N · LON 0.0000° · Greenwich meridian of time</div>
        <div className="ob-top-r">
          <span className="ob-live"><Moon size={11} /> {t.clock}</span>
          <span className="ob-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="ob-main">
        <aside className="ob-side">
          <nav className="ob-nav">
            {NAV.map((n, i) => (
              <Link prefetch={false} key={n.label} href={n.href} className={i === 0 ? "is-on" : ""}>
                <n.icon size={14} /><span>{n.label}</span>
              </Link>
            ))}
          </nav>
          <div className="ob-side-sp" />
          <div className="ob-mini">
            <div className="ob-mini-top"><i />{D.project} <span>{t.clock}</span></div>
            <div className="ob-mini-sub">{D.task}</div>
          </div>
          <Link prefetch={false} href="/labs/observatory/settings" className="ob-setlink"><Settings size={13} /> Settings</Link>
        </aside>

        <div className="ob-content">
          <div className="ob-head">
            <div>
              <div className="ob-kicker">{D.date} · {D.weekLabel} · Night watch</div>
              <h1>The week, <em>charted.</em></h1>
            </div>
            <div className="ob-head-r">
              <span className="ob-chip"><Compass size={11} /> 42h 45m observed</span>
              <Link prefetch={false} href="/labs/observatory/timer" className="ob-btn is-brass"><Play size={11} /> Start timer</Link>
            </div>
          </div>

          <section className="ob-hero">
            <article className="ob-card ob-chart-card">
              <div className="ob-chart-head">
                <div>
                  <div className="ob-cap">Celestial plot · hours by day</div>
                  <div className="ob-chart-total">42h 45m <b>↑ 202%</b></div>
                </div>
                <div className="ob-cap" style={{ textAlign: "right" }}>RA 06h 00m<br />DEC −18° · Peak Thu</div>
              </div>
              <div className="ob-chart"><AstroChart /></div>
              <div className="ob-chart-foot">
                <span>Peak <b>Thu · 8h 06m</b></span>
                <span>Average <b>6h 06m</b> / day</span>
                <span>Today <b>4h 49m</b></span>
              </div>
            </article>

            <article className="ob-card ob-now">
              <div className="ob-now-top">
                <span className="ob-live-lab"><i />Now tracking</span>
                <span className="ob-cap">Sidereal 15:00</span>
              </div>
              <div className="ob-now-clock">{t.clock}</div>
              <div className="ob-now-pj"><i />{D.project}</div>
              <div className="ob-now-task">{D.task}</div>
              <div className="ob-now-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
              </div>
              <div className="ob-now-foot"><span>Today <b>{D.today}</b></span><span>Streak <b>9 days</b></span><span>Directed <b>100%</b></span></div>
            </article>
          </section>

          <section className="ob-lower">
            <article className="ob-card">
              <div className="ob-card-h"><div className="ob-h3">Fixed stars · where it went</div><Link prefetch={false} className="ob-link" href="/labs/observatory/analytics">Analytics →</Link></div>
              <div style={{ marginTop: 10 }}>
                {D.projects.map((p, i) => (
                  <div className="ob-proj-row" key={p.name}>
                    <span className="ob-proj-no">✦ {i + 1}</span>
                    <span className="ob-proj-n"><i style={{ background: p.color }} />{p.name}</span>
                    <span className="ob-proj-bar"><i style={{ width: `${p.pct}%`, background: p.color }} /></span>
                    <span className="ob-proj-v">{p.time}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="ob-card">
              <div className="ob-card-h"><div className="ob-h3">Habits &amp; streaks</div><Link prefetch={false} className="ob-link" href="/labs/observatory/goals">Goals →</Link></div>
              <div style={{ marginTop: 10 }}>
                {D.habits.slice(0, 4).map((h) => (
                  <div className="ob-habit-row" key={h.name}>
                    <span className="ob-habit-n">{h.name}</span>
                    <span className="ob-habit-stars">
                      {h.cells.slice(-10).map((v, i) => <i key={i} className={v > 0 ? "on" : ""} style={{ opacity: v > 0 ? 0.35 + v * 0.15 : 0.25 }} />)}
                    </span>
                    <span className="ob-habit-s"><b>{h.streak}d</b> · {h.pct}%</span>
                  </div>
                ))}
              </div>
              <div className="ob-card-foot"><span>6/10 on track</span><span>Best streak <b>9 days</b></span></div>
            </article>

            <article className="ob-card">
              <div className="ob-card-h"><div className="ob-h3">Today, in order</div><Link prefetch={false} className="ob-link" href="/labs/observatory/calendar">Calendar →</Link></div>
              <div style={{ marginTop: 10 }}>
                {D.schedule.slice(1, 5).map((s) => (
                  <div className="ob-day-row" key={s.start + s.name}>
                    <span className="ob-day-t">{s.start}</span>
                    <i style={{ background: s.color }} />
                    <span className="ob-day-n">{s.name}</span>
                    {s.live ? <span className="ob-day-live"><i />live</span> : <span className="ob-day-e">{s.end}</span>}
                  </div>
                ))}
              </div>
              <div className="ob-newproject">
                <Link prefetch={false} href="/labs/observatory/projects" className="ob-btn"><Plus size={12} /> New project</Link>
                <span className="ob-cap">49m today · ↑ 73%</span>
              </div>
            </article>
          </section>
        </div>
      </main>
      <LabSwitcher />
    </div>
  );
}

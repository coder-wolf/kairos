"use client";

import Link from "next/link";
import { Pause, Play, Plus, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const NAV = [
  { label: "Home", href: "/labs/neon" },
  { label: "Timer", href: "/labs/neon/timer" },
  { label: "Calendar", href: "/labs/neon/calendar" },
  { label: "Projects", href: "/labs/neon/projects" },
  { label: "Goals", href: "/labs/neon/goals" },
  { label: "Analytics", href: "/labs/neon/analytics" },
  { label: "History", href: "/labs/neon/history" },
  { label: "Settings", href: "/labs/neon/settings" },
];

export default function Neon() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="ne ne2">
      <div className="ne-horizon" aria-hidden />
      <div className="ne-scan" aria-hidden />
      <header className="ne-top">
        <Link prefetch={false} href="/labs/neon" className="ne-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS<span>_DISTRICT</span></b></Link>
        <nav className="ne-nav">{NAV.slice(0, 7).map((n, i) => <Link prefetch={false} key={n.label} href={n.href} className={i === 0 ? "is-on" : ""}>{n.label}</Link>)}</nav>
        <div className="ne-top-r">
          <span className="ne-live"><i />{t.clock} · {D.project}</span>
          <Link prefetch={false} href="/labs/neon/settings" className="ne-iconbtn" title="Settings"><span style={{ fontSize: 13 }}>⚙</span></Link>
          <span className="ne-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="ne-main ne2-main">
        <div className="ne-head">
          <div>
            <div className="ne-kicker">Sunday, December 20 · Week 51 · Sector 51</div>
            <h1>Your week, <span>lit up.</span></h1>
          </div>
          <div className="ne-head-r">
            <Link prefetch={false} href="/labs/neon/projects" className="ne-btn"><Plus size={12} /> New project</Link>
            <Link prefetch={false} href="/labs/neon/timer" className="ne-btn is-magenta"><Play size={11} /> Start timer</Link>
          </div>
        </div>

        <section className="ne2-deck">
          <div className="ne2-col">
            <div className="ne-panel ne2-panel ne2-daysig">
              <div className="ne-panel-h"><div><span className="ne-cap">01 // Day signal</span><div className="ne-h3" style={{ marginTop: 4 }}>Hours, day by day</div></div><span className="ne-cap">42h 45m · ↑202%</span></div>
              {D.hours.map((v, i) => (
                <div key={D.days[i]} className={`ne2-sigrow ${i === 6 ? "is-today" : ""}`}>
                  <span className="ne2-sigday">{D.days[i].slice(0, 3).toUpperCase()}</span>
                  <span className="ne2-sigtrack"><i style={{ width: `${(v / 10) * 100}%` }} /></span>
                  <span className="ne2-sigval">{v}h</span>
                </div>
              ))}
            </div>
            <div className="ne-panel ne2-panel ne2-habits">
              <div className="ne-panel-h"><div className="ne-h3">02 // Habits</div><Link prefetch={false} href="/labs/neon/goals" className="ne-link">Goals →</Link></div>
              {D.habits.slice(0, 4).map((h) => (
                <div className="ne-habit-row" key={h.name}>
                  <span className="ne-habit-n">{h.name}</span>
                  <span className="ne-habit-bars">{h.cells.slice(-10).map((v, i) => <i key={i} style={{ height: `${28 + v * 16}%`, background: v > 0 ? "#22d3ee" : "rgba(255,255,255,.12)", opacity: v > 0 ? 0.4 + v * 0.14 : 1 }} />)}</span>
                  <span className="ne-habit-s"><b>{h.streak}d</b> · {h.pct}%</span>
                </div>
              ))}
              <div className="ne-panel-foot"><span>6/10 on track</span><span>Best streak <b>9 days</b></span></div>
            </div>
          </div>

          <div className="ne2-core">
            <div className="ne2-ring ne-panel">
              <div className="ne-panel-h">
                <span className="ne-live-lab"><i />LIVE // {D.project}</span>
                <span className="ne-cap">AUTO-SAVED</span>
              </div>
              <div className="ne2-ring-wrap">
                <svg className="ne2-ring-svg" viewBox="0 0 320 320" aria-hidden>
                  <defs>
                    <linearGradient id="ne-ring" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#22d3ee" />
                      <stop offset="0.55" stopColor="#7c5cff" />
                      <stop offset="1" stopColor="#ff2ea6" />
                    </linearGradient>
                  </defs>
                  <circle cx="160" cy="160" r="138" fill="none" stroke="rgba(142,163,200,.15)" strokeWidth="6" />
                  <circle cx="160" cy="160" r="118" fill="none" stroke="rgba(34,211,238,.22)" strokeWidth="1.5" strokeDasharray="3 7" />
                  <circle cx="160" cy="160" r="138" fill="none" stroke="url(#ne-ring)" strokeWidth="6" strokeLinecap="round" strokeDasharray="867 867" strokeDashoffset={867 * 0.74} transform="rotate(-90 160 160)" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
                    const rad = (a * Math.PI) / 180;
                    return <line key={a} x1={160 + Math.cos(rad) * 146} y1={160 + Math.sin(rad) * 146} x2={160 + Math.cos(rad) * 154} y2={160 + Math.sin(rad) * 154} stroke="#22d3ee" strokeWidth="2" opacity=".6" />;
                  })}
                </svg>
                <div className="ne2-ring-center">
                  <div className="ne2-ring-cap">NOW TRACKING</div>
                  <div className="ne2-clock">{t.clock}</div>
                  <div className="ne2-pj">{D.project}</div>
                  <div className="ne2-task">{D.task}</div>
                </div>
              </div>
              <div className="ne2-ring-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
              </div>
              <div className="ne2-ring-facts">
                <div><span>TODAY</span><b>{D.today}</b></div>
                <div><span>WEEK</span><b>42h 45m</b></div>
                <div><span>STREAK</span><b>9d</b></div>
                <div><span>DIRECTED</span><b>100%</b></div>
              </div>
            </div>
          </div>

          <div className="ne2-col">
            <div className="ne-panel ne2-panel">
              <div className="ne-panel-h"><div><span className="ne-cap">03 // Where it went</span><div className="ne-h3" style={{ marginTop: 4 }}>Projects, ranked</div></div><Link prefetch={false} href="/labs/neon/analytics" className="ne-link">Analytics →</Link></div>
              {D.projects.map((p, i) => (
                <div className="ne-proj-row" key={p.name}>
                  <span className="ne-proj-no">0{i + 1}</span>
                  <span className="ne-proj-n"><i style={{ background: ["#22d3ee", "#ff2ea6", "#b6ff3c", "#ffd23c", "#9b7bff"][i] }} />{p.name}</span>
                  <span className="ne-proj-bar"><i style={{ width: `${p.pct}%`, background: ["#22d3ee", "#ff2ea6", "#b6ff3c", "#ffd23c", "#9b7bff"][i] }} /></span>
                  <span className="ne-proj-v">{p.time}</span>
                </div>
              ))}
            </div>
            <div className="ne-panel ne2-panel ne2-queue">
              <div className="ne-panel-h"><div className="ne-h3">04 // Today queue</div><Link prefetch={false} href="/labs/neon/calendar" className="ne-link">Calendar →</Link></div>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="ne-day-row" key={s.start + s.name}>
                  <span className="ne-day-t">{s.start}</span>
                  <i style={{ background: s.color }} />
                  <span className="ne-day-n">{s.name}</span>
                  {s.live ? <span className="ne-day-live"><i />live</span> : <span className="ne-day-e">{s.end}</span>}
                </div>
              ))}
              <div className="ne-panel-foot"><span>49m tracked today</span><span className="ne-foot-link">Full day →</span></div>
            </div>
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

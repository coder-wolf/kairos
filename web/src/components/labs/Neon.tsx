"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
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
  { icon: Home, label: "Home", href: "/labs/neon" },
  { icon: Timer, label: "Timer", href: "/labs/neon/timer" },
  { icon: CalendarDays, label: "Calendar", href: "/labs/neon/calendar" },
  { icon: FolderKanban, label: "Projects", href: "/labs/neon/projects" },
  { icon: Target, label: "Goals", href: "/labs/neon/goals" },
  { icon: BarChart3, label: "Analytics", href: "/labs/neon/analytics" },
  { icon: History, label: "History", href: "/labs/neon/history" },
];

export default function Neon() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="ne">
      <div className="ne-horizon" aria-hidden />
      <div className="ne-scan" aria-hidden />
      <header className="ne-top">
        <Link href="/labs/neon" className="ne-brand" style={{ textDecoration: "none" }}>
          <img src="/brand/kairos-mark.png" alt="" />
          <b>KAIROS<span>_DISTRICT</span></b>
        </Link>
        <nav className="ne-nav">
          {NAV.map((n, i) => (
            <Link key={n.label} href={n.href} className={i === 0 ? "is-on" : ""}>{n.label}</Link>
          ))}
        </nav>
        <div className="ne-top-r">
          <span className="ne-live"><i />{t.clock} · {D.project}</span>
          <Link href="/labs/neon/settings" className="ne-iconbtn" title="Settings"><Settings size={14} /></Link>
          <span className="ne-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="ne-main">
        <div className="ne-head">
          <div>
            <div className="ne-kicker">{D.date} · {D.weekLabel} · Sector 51</div>
            <h1>Your week, <span>lit up.</span></h1>
          </div>
          <div className="ne-head-r">
            <Link href="/labs/neon/projects" className="ne-btn"><Plus size={12} /> New project</Link>
            <Link href="/labs/neon/timer" className="ne-btn is-magenta"><Play size={11} /> Start timer</Link>
          </div>
        </div>

        <section className="ne-hero">
          <div className="ne-chart ne-panel">
            <div className="ne-panel-h">
              <div>
                <span className="ne-cap">Week signal // Hours by day</span>
                <div className="ne-chart-total">42h 45m <b>↑ 202%</b></div>
              </div>
              <div className="ne-legend">
                {["Startup Work", "Client A", "Deep Work", "Fitness"].map((n, i) => (
                  <span key={n}><i style={{ background: ["#22d3ee", "#ff2ea6", "#b6ff3c", "#ffd23c"][i] }} />{n}</span>
                ))}
              </div>
            </div>
            <div className="ne-bars">
              {D.hours.map((v, i) => {
                const segs = D.stack[i];
                const total = segs.reduce((a, b) => a + b, 0);
                return (
                  <div key={D.days[i]} className={`ne-barcol ${i === 6 ? "is-today" : ""}`}>
                    <span className="ne-barval">{total.toFixed(1)}h</span>
                    <div className="ne-stack" style={{ height: `${(total / 10) * 100}%` }}>
                      {segs.map((sv, j) => (
                        <span key={j} style={{ height: `${(sv / total) * 100}%`, background: ["#22d3ee", "#ff2ea6", "#b6ff3c", "#ffd23c"][j] }} />
                      ))}
                    </div>
                    <span className="ne-barlab">{D.days[i].slice(0, 3).toUpperCase()}</span>
                  </div>
                );
              })}
            </div>
            <div className="ne-panel-foot">
              <span>Peak <b>Thu · 8h 06m</b></span>
              <span>Average <b>6h 06m</b> / day</span>
              <span className="ne-foot-link">Open analytics →</span>
            </div>
          </div>

          <div className="ne-livepanel ne-panel">
            <div className="ne-panel-h">
              <span className="ne-live-lab"><i />Now tracking</span>
              <span className="ne-cap">Auto-saved</span>
            </div>
            <div className="ne-live-clock">{t.clock.slice(0, 2)}<span className="c">:</span>{t.clock.slice(3, 5)}<span className="c">:</span>{t.clock.slice(6)}</div>
            <div className="ne-live-pj"><i />{D.project}</div>
            <div className="ne-live-task">{D.task} · started 15:00</div>
            <div className="ne-live-btns">
              <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}</button>
              <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
            </div>
            <div className="ne-live-foot"><span>Today <b>{D.today}</b></span><span>Week <b>42h 45m</b></span><span>Streak <b>9d</b></span></div>
          </div>
        </section>

        <section className="ne-lower">
          <div className="ne-panel">
            <div className="ne-panel-h">
              <div className="ne-h3">Where it went</div>
              <span className="ne-cap">All-time share</span>
            </div>
            <div className="ne-proj-list">
              {D.projects.map((p, i) => (
                <div className="ne-proj-row" key={p.name}>
                  <span className="ne-proj-no">0{i + 1}</span>
                  <span className="ne-proj-n"><i style={{ background: ["#22d3ee", "#ff2ea6", "#b6ff3c", "#ffd23c", "#9b7bff"][i] }} />{p.name}</span>
                  <span className="ne-proj-bar"><i style={{ width: `${p.pct}%`, background: ["#22d3ee", "#ff2ea6", "#b6ff3c", "#ffd23c", "#9b7bff"][i] }} /></span>
                  <span className="ne-proj-v">{p.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="ne-panel">
            <div className="ne-panel-h">
              <div className="ne-h3">Today, in order</div>
              <Link href="/labs/neon/calendar" className="ne-link">Calendar →</Link>
            </div>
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

          <div className="ne-panel">
            <div className="ne-panel-h">
              <div className="ne-h3">Habits &amp; streaks</div>
              <Link href="/labs/neon/goals" className="ne-link">Goals →</Link>
            </div>
            {D.habits.slice(0, 4).map((h) => (
              <div className="ne-habit-row" key={h.name}>
                <span className="ne-habit-n">{h.name}</span>
                <span className="ne-habit-bars">
                  {h.cells.slice(-10).map((v, i) => <i key={i} style={{ height: `${28 + v * 16}%`, background: v > 0 ? "#22d3ee" : "rgba(255,255,255,.12)", opacity: v > 0 ? 0.4 + v * 0.14 : 1 }} />)}
                </span>
                <span className="ne-habit-s"><b>{h.streak}d</b> · {h.pct}%</span>
              </div>
            ))}
            <div className="ne-panel-foot"><span>6/10 on track</span><span>Best streak <b>9 days</b></span></div>
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

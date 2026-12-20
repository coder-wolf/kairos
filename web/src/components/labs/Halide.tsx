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
import { useState } from "react";

const NAV = [
  { label: "Home", href: "/labs/halide" },
  { label: "Timer", href: "/labs/halide/timer" },
  { label: "Calendar", href: "/labs/halide/calendar" },
  { label: "Projects", href: "/labs/halide/projects" },
  { label: "Goals", href: "/labs/halide/goals" },
  { label: "Analytics", href: "/labs/halide/analytics" },
  { label: "History", href: "/labs/halide/history" },
  { label: "Settings", href: "/labs/halide/settings" },
];

export default function Halide() {
  const t = useLabTimer(D.timerStart);
  const [unit, setUnit] = useState<"Hours" | "Percent">("Hours");
  const peak = D.hours.indexOf(Math.max(...D.hours));
  return (
    <div className="hl">
      <header className="hl-top">
        <Link href="/labs/halide" className="hl-brand">
          <span className="hl-mark"><img src="/brand/kairos-mark.png" alt="" /></span>
          <b>KAIROS</b><em>HALIDE / 06</em>
        </Link>
        <nav className="hl-nav">
          {NAV.map((n, i) => <Link key={n.label} href={n.href} className={i === 0 ? "is-on" : ""}>{n.label}</Link>)}
        </nav>
        <div className="hl-top-r">
          <span className="hl-status"><i />{t.clock}</span>
          <span className="hl-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="hl-main">
        <div className="hl-head">
          <div>
            <div className="hl-kicker">Sunday, December 20 · Week 51</div>
            <h1>Time, <span>measured.</span></h1>
          </div>
          <div className="hl-head-r">
            <div className="hl-meta"><b>Good morning, Alex</b>Week 51 · Dec 14–20<br />42h 45m accounted</div>
            <Link href="/labs/halide/timer" className="hl-btn"><Clock3 size={12} /> Timer</Link>
            <Link href="/labs/halide/projects" className="hl-btn is-fill"><Plus size={12} /> New project</Link>
          </div>
        </div>

        <section className="hl-hero">
          <div className="hl-week">
            <div className="hl-modtop">
              <span><b>01</b> / WEEK RHYTHM</span>
              <div className="hl-seg">
                {(["Hours", "Percent"] as const).map((u) => <button key={u} type="button" className={unit === u ? "is-on" : ""} onClick={() => setUnit(u)}>{u}</button>)}
              </div>
            </div>
            <div className="hl-week-head">
              <div className="hl-week-total"><b>{unit === "Hours" ? "42h 45m" : "100%"}</b><span>{unit === "Hours" ? "↑ 202% vs last week" : "goal-directed · 6/10 on track"}</span></div>
              <div className="hl-meta" style={{ textAlign: "right" }}><b>Mon — Sun</b>7 days · avg 6h 06m</div>
            </div>
            <div className="hl-chart">
              {D.hours.map((v, i) => (
                <div key={D.days[i]} className={`hl-barcol ${i === peak ? "is-peak" : ""} ${i === 6 ? "is-today" : ""}`}>
                  <span className="v">{unit === "Hours" ? `${v}h` : `${Math.round((v / 42.75) * 100)}%`}</span>
                  <span className="b" style={{ height: `${(v / 10) * 68}%` }} />
                  <span className="l">{D.days[i]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hl-now">
            <div className="hl-modtop"><span><b>NOW</b> / TRACKING</span><span>AUTO-SAVED</span></div>
            <div className="hl-now-clock">{t.clock}</div>
            <div className="hl-now-pj"><i />{D.project}</div>
            <div className="hl-now-task">{D.task} · started 15:00</div>
            <div className="hl-now-btns">
              <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}</button>
              <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
            </div>
          </div>
        </section>

        <section className="hl-lower">
          <div className="hl-mod">
            <div className="hl-modtop"><span><b>02</b> / WHERE IT WENT</span><span>ALL-TIME</span></div>
            <div className="hl-mod-title">Five areas, one week.</div>
            <div style={{ marginTop: 6 }}>
              {D.projects.map((p) => (
                <div className="hl-proj-row" key={p.name}>
                  <div className="hl-proj-top">
                    <span className="hl-proj-n"><i style={{ background: p.color }} />{p.name}</span>
                    <span className="hl-proj-v">{p.time}</span>
                  </div>
                  <div className="hl-proj-bar"><i style={{ width: `${p.pct}%` }} /></div>
                </div>
              ))}
            </div>
            <div className="hl-mod-foot"><span>4 AREAS · 42H 45M</span><span>PROJECTS →</span></div>
          </div>

          <div className="hl-mod">
            <div className="hl-modtop"><span><b>03</b> / HABITS &amp; STREAKS</span><span>LAST 12 DAYS</span></div>
            <div className="hl-mod-title">Minutes, not checkboxes.</div>
            <div style={{ marginTop: 6 }}>
              {D.habits.slice(0, 4).map((h) => (
                <div className="hl-habit-row" key={h.name}>
                  <span className="hl-habit-n">{h.name}</span>
                  <span className="hl-habit-cells">
                    {h.cells.slice(-12).map((v, i) => <i key={i} style={{ background: v > 0 ? "#111110" : "rgba(17,17,16,.12)", opacity: v > 0 ? 0.35 + v * 0.16 : 1 }} />)}
                  </span>
                  <span className="hl-habit-s"><b>{h.streak}d</b> · {h.pct}%</span>
                </div>
              ))}
            </div>
            <div className="hl-mod-foot"><span>6/10 ON TRACK</span><span>BEST STREAK 9 DAYS</span></div>
          </div>

          <div className="hl-mod">
            <div className="hl-modtop"><span><b>04</b> / TODAY, IN ORDER</span><span>49M</span></div>
            <div className="hl-mod-title">Five entries.</div>
            <div style={{ marginTop: 6 }}>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="hl-day-row" key={s.start + s.name}>
                  <span className="hl-day-time">{s.start}</span>
                  <span className="hl-day-dot" style={{ background: s.color }} />
                  <span className="hl-day-n">{s.name}</span>
                  <span className="hl-day-e" style={{ color: s.live ? "#111110" : undefined, fontWeight: s.live ? 700 : 400 }}>{s.live ? "LIVE" : s.end}</span>
                </div>
              ))}
            </div>
            <div className="hl-mod-foot"><span>↑ 73% VS YESTERDAY</span><span>CALENDAR →</span></div>
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

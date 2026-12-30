"use client";

import Link from "next/link";
import { Pause, Play, Plus, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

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
  return (
    <div className="hl hl2">
      <header className="hl-top">
        <Link prefetch={false} href="/labs/halide" className="hl-brand"><span className="hl-mark"><img src="/brand/kairos-mark.png" alt="" /></span><b>KAIROS</b><em>HALIDE / 06</em></Link>
        <nav className="hl-nav">{NAV.map((n, i) => <Link prefetch={false} key={n.label} href={n.href} className={i === 0 ? "is-on" : ""}>{n.label}</Link>)}</nav>
        <div className="hl-top-r"><span className="hl-status"><i />{t.clock}</span><span className="hl-av">{D.user.initials}</span></div>
      </header>

      <div className="hl2-body">
        <aside className="hl2-slab">
          <div className="hl2-slab-top">
            <span className="hl2-slab-lab"><i />NOW / TRACKING</span>
            <span className="hl2-slab-auto">AUTO-SAVED</span>
          </div>
          <div className="hl2-clock">{t.clock}</div>
          <div className="hl2-pj"><i />{D.project}</div>
          <div className="hl2-task">{D.task}</div>
          <div className="hl2-progress"><i /></div>
          <div className="hl2-progress-meta"><span>Started 15:00</span><span>26% of 2h</span><span>17:00</span></div>
          <div className="hl2-btns">
            <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={14} /> : <Play size={14} />} {t.running ? "PAUSE" : "RESUME"}</button>
            <button className="s" type="button" onClick={t.stop}><Square size={11} /> STOP</button>
          </div>
          <div className="hl2-slab-grid">
            <div><span>TODAY</span><b>{D.today}</b></div>
            <div><span>WEEK</span><b>42h 45m</b></div>
            <div><span>DIRECTED</span><b>100%</b></div>
            <div><span>STREAK</span><b>9 DAYS</b></div>
          </div>
          <div className="hl2-slab-mark">HALIDE<span>06</span></div>
        </aside>

        <main className="hl2-main">
          <div className="hl2-headline">
            <div>
              <div className="hl-kicker">Sunday, December 20 · Week 51 · Studio view</div>
              <h1>Time, <span>measured.</span></h1>
            </div>
            <div className="hl2-headmeta">
              <span>Good morning, Alex</span>
              <b>42h 45m accounted</b>
              <Link prefetch={false} href="/labs/halide/projects" className="hl-btn is-fill" style={{ marginTop: 8 }}><Plus size={12} /> New project</Link>
            </div>
          </div>

          <div className="hl2-contact">
            {D.days.map((d, i) => (
              <div key={d} className={`hl2-tile ${i === 6 ? "is-today" : ""} ${i === 3 ? "is-peak" : ""}`}>
                <div className="hl2-tile-top"><span>{String(i + 1).padStart(2, "0")} / {d.toUpperCase()}</span><span>{14 + i} DEC</span></div>
                <div className="hl2-tile-hrs">{D.hours[i]}<em>h</em></div>
                <div className="hl2-tile-bar"><i style={{ width: `${(D.hours[i] / 10) * 100}%` }} /></div>
                <div className="hl2-tile-foot"><span>{i === 3 ? "PEAK" : i === 6 ? "TODAY · LIVE" : "CLOSED"}</span><span>{Math.round((D.hours[i] / 42.75) * 100)}%</span></div>
              </div>
            ))}
            <div className="hl2-tile hl2-tile--flag">
              <div className="hl2-tile-top"><span>08 / HABIT</span><span>STREAK</span></div>
              <div className="hl2-tile-hrs">9<em>days</em></div>
              <div className="hl2-tile-foot" style={{ borderTopColor: "#111" }}><span>MOVE THE STARTUP</span><span>6/10 ON TRACK</span></div>
            </div>
          </div>

          <div className="hl2-bottom">
            <section className="hl2-panel">
              <div className="hl2-panel-h"><span><b>WHERE IT WENT</b> / ALL-TIME</span><Link prefetch={false} href="/labs/halide/analytics">ANALYTICS →</Link></div>
              {D.projects.map((p) => (
                <div className="hl2-prow" key={p.name}>
                  <span className="hl2-pn"><i style={{ background: p.color }} />{p.name}</span>
                  <span className="hl2-pbar"><i style={{ width: `${p.pct}%` }} /></span>
                  <span className="hl2-pv">{p.time}</span>
                </div>
              ))}
            </section>
            <section className="hl2-panel">
              <div className="hl2-panel-h"><span><b>TODAY, IN ORDER</b> / {D.today}</span><Link prefetch={false} href="/labs/halide/calendar">CALENDAR →</Link></div>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="hl2-drow" key={s.start + s.name}>
                  <span className="hl2-dt">{s.start}</span>
                  <i style={{ background: s.color }} />
                  <span className="hl2-dn">{s.name}</span>
                  <span className="hl2-de">{s.live ? "LIVE" : s.end}</span>
                </div>
              ))}
            </section>
          </div>
        </main>
      </div>
      <LabSwitcher />
    </div>
  );
}

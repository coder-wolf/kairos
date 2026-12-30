"use client";

import Link from "next/link";
import { Pause, Play, Plus, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";
import { useState } from "react";

const NAV = [
  { label: "Home", href: "/labs/aperture", icon: "◉" },
  { label: "Timer", href: "/labs/aperture/timer", icon: "◷" },
  { label: "Calendar", href: "/labs/aperture/calendar", icon: "▦" },
  { label: "Projects", href: "/labs/aperture/projects", icon: "▤" },
  { label: "Goals & habits", href: "/labs/aperture/goals", icon: "◎" },
  { label: "Analytics", href: "/labs/aperture/analytics", icon: "▥" },
  { label: "Time history", href: "/labs/aperture/history", icon: "↺" },
];

export default function Aperture() {
  const t = useLabTimer(D.timerStart);
  const [range, setRange] = useState<"Week" | "Month">("Week");
  const total = range === "Week" ? "42h 45m" : "152h 24m";
  const sub = range === "Week" ? "Seven days · average 6h 06m" : "Four weeks · average 38h 06m";
  return (
    <div className="ap ap2">
      <aside className="ap-rail">
        <Link prefetch={false} href="/labs/aperture" className="ap-logo"><img src="/brand/kairos-mark.png" alt="Kairos" /></Link>
        {NAV.map((n, i) => (
          <Link prefetch={false} key={n.label} href={n.href} className={`ap-rail-btn ${i === 0 ? "is-on" : ""}`} title={n.label}><span style={{ fontSize: 16, lineHeight: 1 }}>{n.icon}</span></Link>
        ))}
        <span className="ap-rail-sp" />
        <Link prefetch={false} href="/labs/aperture/settings" className="ap-rail-btn" title="Settings"><span style={{ fontSize: 15 }}>⚙</span></Link>
        <span className="ap-avatar">{D.user.initials}</span>
      </aside>

      <main className="ap-main ap2-main">
        <header className="ap-head">
          <div>
            <div className="ap-kicker">{D.date} · {D.weekLabel}</div>
            <h1>Good morning, <em>Alex.</em></h1>
          </div>
          <div className="ap-head-r">
            <div className="ap2-seg">
              {(["Week", "Month"] as const).map((r) => <button key={r} type="button" className={range === r ? "is-on" : ""} onClick={() => setRange(r)}>{r}</button>)}
            </div>
            <Link prefetch={false} href="/labs/aperture/projects" className="ap-btn" style={{ background: "#1b1a15", color: "#f8f4ea", height: 38, borderRadius: 999, textDecoration: "none", padding: "0 14px" }}><Plus size={14} /> New project</Link>
          </div>
        </header>

        <section className="ap2-book">
          <div className="ap2-book-main">
            <div className="ap2-statement">
              <div className="ap-cap">This {range === "Week" ? "week" : "month"}, accounted</div>
              <div className="ap2-total">{total}<span>.</span></div>
              <div className="ap2-sub">{sub} · <b>↑ {range === "Week" ? "202" : "18"}%</b> vs previous {range === "Week" ? "week" : "month"}</div>
            </div>

            <div className="ap2-weeklist">
              <div className="ap2-list-h"><span>Day</span><span>Shape of the day</span><span>Hours</span></div>
              {D.days.map((d, i) => (
                <div key={d} className={`ap2-dayrow ${i === 6 ? "is-today" : ""}`}>
                  <span className="ap2-dayname">{d} <em>{14 + i}</em></span>
                  <span className="ap2-track">
                    <i style={{ width: `${(D.hours[i] / 10) * 100}%` }} />
                    {i === 3 && <b>peak</b>}
                    {i === 6 && <b className="today">today</b>}
                  </span>
                  <span className="ap2-dayhrs">{D.hours[i]}h</span>
                </div>
              ))}
            </div>
          </div>

          <aside className="ap2-side">
            <section className="ap2-timer">
              <div className="ap2-timer-top">
                <span className="ap2-live"><i />Now tracking</span>
                <span className="ap2-auto">AUTO-SAVED</span>
              </div>
              <div className="ap2-clock">{t.clock}</div>
              <div className="ap2-pj"><i />{D.project}</div>
              <div className="ap2-task">{D.task}</div>
              <div className="ap2-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={14} /> : <Play size={14} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
              </div>
              <div className="ap2-timer-facts"><span>Today <b>{D.today}</b></span><span>Streak <b>9d</b></span><span>Directed <b>100%</b></span></div>
            </section>

            <section className="ap2-nowcard">
              <div className="ap2-card-h"><span className="ap-cap">Today, in order</span><Link prefetch={false} href="/labs/aperture/calendar" className="ap2-link">Full day →</Link></div>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="ap2-nowrow" key={s.start + s.name}>
                  <span className="ap2-nowtime">{s.start}</span>
                  <i style={{ background: s.color }} />
                  <span className="ap2-nown">{s.name}</span>
                  {s.live ? <span className="ap2-nowlive">live</span> : <span className="ap2-nowend">{s.end}</span>}
                </div>
              ))}
            </section>
          </aside>
        </section>

        <section className="ap2-band">
          <div className="ap2-band-h"><span className="ap-cap">Where it went</span><Link prefetch={false} href="/labs/aperture/analytics" className="ap2-link">Open analytics →</Link></div>
          <div className="ap2-projects">
            {D.projects.map((p) => (
              <div className="ap2-proj" key={p.name}>
                <div className="ap2-proj-top"><span className="ap2-proj-n"><i style={{ background: p.color }} />{p.name}</span><span className="ap2-proj-pct">{p.pct}%</span></div>
                <div className="ap2-proj-time">{p.time}</div>
                <div className="ap2-proj-bar"><i style={{ width: `${p.pct}%`, background: p.color }} /></div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

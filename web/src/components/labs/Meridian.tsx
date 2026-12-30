"use client";

import Link from "next/link";
import { Pause, Play, Plus, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const NAV = [
  { label: "Overview", href: "/labs/meridian", icon: "◈" },
  { label: "Timer", href: "/labs/meridian/timer", icon: "◷" },
  { label: "Calendar", href: "/labs/meridian/calendar", icon: "▦" },
  { label: "Projects", href: "/labs/meridian/projects", icon: "▤" },
  { label: "Goals & habits", href: "/labs/meridian/goals", icon: "◎" },
  { label: "Analytics", href: "/labs/meridian/analytics", icon: "▥" },
  { label: "Time history", href: "/labs/meridian/history", icon: "↺" },
];

export default function Meridian() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="md md2">
      <aside className="md-side">
        <Link prefetch={false} href="/labs/meridian" className="md-brand"><img src="/brand/kairos-mark.png" alt="" /><div><b>KAIROS</b><span>Private ledger</span></div></Link>
        <div className="md-nav-label">Navigation</div>
        <nav className="md-nav">
          {NAV.map((item, i) => (
            <Link prefetch={false} key={item.label} href={item.href} className={i === 0 ? "is-on" : ""}>
              <span style={{ width: 15, textAlign: "center", fontSize: 13 }}>{item.icon}</span><span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="md-side-sp" />
        <div className="md-mini">
          <div className="md-mini-top"><i />{D.project} <span>{t.clock}</span></div>
          <div className="md-mini-sub">{D.task}</div>
        </div>
        <div className="md-user"><span>{D.user.initials}</span><div><b>{D.user.name}</b><em>{D.user.email}</em></div></div>
      </aside>

      <div className="md-main">
        <header className="md-top">
          <div className="md-top-crumb"><span>Overview</span><span>/</span><b>Week 51</b></div>
          <div className="md-top-r"><span>{D.date}</span><b>Week 51</b></div>
        </header>

        <div className="md2-content">
          <section className="md2-mast">
            <div className="md2-mast-k">
              <span>Sunday, December 20</span>
              <span>Private ledger · Week 51</span>
            </div>
            <div className="md2-mast-c">
              <span>This week, accounted for</span>
              <b>42h 45m</b>
            </div>
            <div className="md2-mast-r">
              <span>↑ 202% vs last week</span>
              <span>6h 06m daily average</span>
            </div>
          </section>

          <section className="md2-cols">
            <div className="md2-card md2-now">
              <div className="md2-card-cap"><span className="md-live-lab"><i />Now tracking</span><span>AUTO-SAVED</span></div>
              <div className="md2-now-clock">{t.clock}</div>
              <div className="md2-now-pj"><i />{D.project}</div>
              <div className="md2-now-task">{D.task}</div>
              <div className="md2-now-prog"><i /></div>
              <div className="md2-now-prog-meta"><span>Started 15:00</span><span>26% of 2h</span><span>Target 17:00</span></div>
              <div className="md2-now-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
              </div>
              <div className="md2-now-facts">
                <div><span>Today</span><b>{D.today}</b></div>
                <div><span>Streak</span><b>9 days</b></div>
                <div><span>Directed</span><b>100%</b></div>
              </div>
            </div>

            <div className="md2-card md2-ledger">
              <div className="md2-card-cap"><span>The week, itemised</span><span>Hours / status</span></div>
              <div className="md2-table">
                <div className="md2-tr md2-tr--h"><span>Day</span><span>Hours</span><span>Share</span><span>Status</span></div>
                {D.days.map((d, i) => (
                  <div className={`md2-tr ${i === 6 ? "is-today" : ""}`} key={d}>
                    <span className="md2-td-day">{d} <em>{14 + i}</em></span>
                    <span className="md2-td-hrs">{D.hours[i]}h</span>
                    <span className="md2-td-bar"><i style={{ width: `${(D.hours[i] / 10) * 100}%` }} /></span>
                    <span className="md2-td-st">{i === 3 ? "Peak" : i === 6 ? "On record" : "Closed"}</span>
                  </div>
                ))}
              </div>
              <div className="md2-ledger-foot"><span>Total entered</span><b>42h 45m</b><span>7 days</span></div>
            </div>

            <div className="md2-card md2-right">
              <div className="md2-right-block">
                <div className="md2-card-cap"><span>Today, in order</span><Link prefetch={false} href="/labs/meridian/calendar">Calendar →</Link></div>
                {D.schedule.slice(1, 5).map((s) => (
                  <div className="md2-drow" key={s.start + s.name}>
                    <span className="md2-dt">{s.start}</span>
                    <i style={{ background: s.color }} />
                    <span className="md2-dn">{s.name}</span>
                    {s.live ? <span className="md2-dlive">live</span> : <span className="md2-de">{s.end}</span>}
                  </div>
                ))}
              </div>
              <div className="md2-right-block md2-right-block--bottom">
                <div className="md2-card-cap"><span>Habits &amp; streaks</span><Link prefetch={false} href="/labs/meridian/goals">Goals →</Link></div>
                {D.habits.slice(0, 4).map((h) => (
                  <div className="md2-hrow" key={h.name}>
                    <span className="md2-hn">{h.name}</span>
                    <span className="md2-hcells">{h.cells.slice(-10).map((v, i) => <i key={i} style={{ background: v > 0 ? "#d7b27a" : "rgba(190,215,245,.14)", opacity: v > 0 ? 0.35 + v * 0.16 : 1 }} />)}</span>
                    <span className="md2-hs"><b>{h.streak}d</b> · {h.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
      <LabSwitcher />
    </div>
  );
}

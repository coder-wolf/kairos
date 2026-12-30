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
  { icon: Home, label: "Home", href: "/labs/carbon" },
  { icon: Timer, label: "Timer", href: "/labs/carbon/timer" },
  { icon: CalendarDays, label: "Calendar", href: "/labs/carbon/calendar" },
  { icon: FolderKanban, label: "Projects", href: "/labs/carbon/projects" },
  { icon: Target, label: "Goals", href: "/labs/carbon/goals" },
  { icon: BarChart3, label: "Analytics", href: "/labs/carbon/analytics" },
  { icon: History, label: "History", href: "/labs/carbon/history" },
];

export default function Carbon() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="cb">
      <div className="cb-under" aria-hidden />
      <aside className="cb-side">
        <Link prefetch={false} href="/labs/carbon" className="cb-brand" style={{ textDecoration: "none" }}>
          <img src="/brand/kairos-mark.png" alt="" />
          <div>
            <b>KAIROS</b>
            <span>Carbon copy · Form 51-A</span>
          </div>
        </Link>
        <nav className="cb-nav">
          {NAV.map((n, i) => (
            <Link prefetch={false} key={n.label} href={n.href} className={i === 0 ? "is-on" : ""}>
              <n.icon size={14} />
              <span>{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className="cb-side-foot">
          <div className="cb-mini">
            <div className="cb-mini-top"><i />{D.project} <span>{t.clock}</span></div>
            <div className="cb-mini-sub">{D.task}</div>
            <div className="cb-mini-btns">
              <button className="is-p" type="button" onClick={t.toggle}>{t.running ? <Pause size={11} /> : <Play size={11} />} {t.running ? "Pause" : "Resume"}</button>
              <button type="button" onClick={t.stop}><Square size={9} /> Stop</button>
            </div>
          </div>
          <Link prefetch={false} href="/labs/carbon/settings" className="cb-setlink"><Settings size={13} /> Settings</Link>
          <div className="cb-user">
            <span>{D.user.initials}</span>
            <div><b>{D.user.name}</b><em>{D.user.email}</em></div>
          </div>
        </div>
      </aside>

      <main className="cb-main">
        <header className="cb-top">
          <div className="cb-top-l">
            <span className="cb-formno">FORM K-51 · WEEKLY TIME LEDGER</span>
            <h1>Good morning, Alex.</h1>
          </div>
          <div className="cb-top-r">
            <span className="cb-dateline">{D.date} · In triplicate</span>
            <Link prefetch={false} href="/labs/carbon/projects" className="cb-btn"><Plus size={12} /> New project</Link>
            <Link prefetch={false} href="/labs/carbon/timer" className="cb-btn is-red"><Play size={11} /> Start timer</Link>
          </div>
        </header>

        <section className="cb-sheet">
          <div className="cb-holes" aria-hidden><i /><i /><i /></div>

          <div className="cb-sheet-head">
            <div className="cb-field">
              <span>Employee</span>
              <b>{D.user.name}</b>
            </div>
            <div className="cb-field cb-field--center">
              <span>Week ending</span>
              <b>Sunday, December 20 · Week 51</b>
            </div>
            <div className="cb-field" style={{ textAlign: "right" }}>
              <span>Form K-51 · Rev. 2026</span>
              <b>Original — White page</b>
            </div>
          </div>

          <div className="cb-live">
            <div className="cb-live-l">
              <div className="cb-live-k"><i />Now on the clock</div>
              <div className="cb-live-clock">{t.clock}</div>
              <div className="cb-live-pj">{D.project} <span>— {D.task}</span></div>
            </div>
            <div className="cb-live-r">
              <div className="cb-live-fact"><span>Today</span><b>{D.today}</b></div>
              <div className="cb-live-fact"><span>This week</span><b>42h 45m</b></div>
              <div className="cb-live-fact"><span>Goal-directed</span><b>100%</b></div>
              <div className="cb-live-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
              </div>
            </div>
          </div>

          <div className="cb-cols">
            <div className="cb-col">
              <div className="cb-sec-title"><span>Itemized hours · Week 51</span><span>42h 45m</span></div>
              <table className="cb-table">
                <thead><tr><th>No.</th><th>Area / project</th><th style={{ textAlign: "right" }}>Hours</th></tr></thead>
                <tbody>
                  {D.projects.map((p, i) => (
                    <tr key={p.name}>
                      <td className="cb-no">{String(i + 1).padStart(2, "0")}</td>
                      <td><b>{p.name}</b><span className="cb-bar"><i style={{ width: `${p.pct}%` }} /></span></td>
                      <td className="cb-hrs">{p.time}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot><tr><td /><td className="cb-total-l">Total hours entered</td><td className="cb-total-v">42h 45m</td></tr></tfoot>
              </table>

              <div className="cb-chart">
                <div className="cb-sec-title"><span>Hours by day</span><span>Mon — Sun</span></div>
                <div className="cb-bars">
                  {D.hours.map((v, i) => (
                    <div key={D.days[i]} className={`cb-barcol ${i === 6 ? "is-today" : ""} ${i === 3 ? "is-peak" : ""}`}>
                      <span className="v">{v}h</span>
                      <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
                      <span className="l">{D.days[i]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="cb-col-r">
              <div className="cb-sec-title"><span>Habits &amp; streaks</span><span>December</span></div>
              {D.habits.slice(0, 4).map((h) => (
                <div className="cb-habit" key={h.name}>
                  <span className="cb-habit-n">{h.name}</span>
                  <span className="cb-habit-cells">
                    {h.cells.slice(-10).map((v, i) => (
                      <i key={i} style={{ background: v > 0 ? h.color : "rgba(43,38,32,.12)", opacity: v > 0 ? 0.35 + v * 0.15 : 1 }} />
                    ))}
                  </span>
                  <span className="cb-habit-s"><b>{h.streak}d</b> · {h.pct}%</span>
                </div>
              ))}

              <div className="cb-dash" />
              <div className="cb-sec-title"><span>Today’s entries</span><span>49m</span></div>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="cb-day-row" key={s.start + s.name}>
                  <span className="cb-day-time">{s.start}</span>
                  <i style={{ background: s.color }} />
                  <span className="cb-day-n">{s.name}</span>
                  <span className="cb-day-e">{s.live ? "LIVE" : s.end}</span>
                </div>
              ))}

              <div className="cb-sign">
                <div>
                  <div className="cb-sign-name">Alex Rivera</div>
                  <div className="cb-sign-line" />
                  <span>SIGNATURE · WORKER</span>
                </div>
                <div className="cb-stamp">FILED<br />DEC 20</div>
              </div>
              <div className="cb-copies">White — Office · Canary — Worker · Pink — Archive</div>
            </div>
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

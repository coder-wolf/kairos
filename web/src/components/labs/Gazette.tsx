"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  Clock3,
  FolderKanban,
  History,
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
  { label: "Front page", href: "/labs/gazette" },
  { label: "Timer", href: "/labs/gazette/timer" },
  { label: "Calendar", href: "/labs/gazette/calendar" },
  { label: "Projects", href: "/labs/gazette/projects" },
  { label: "Goals", href: "/labs/gazette/goals" },
  { label: "Analytics", href: "/labs/gazette/analytics" },
  { label: "History", href: "/labs/gazette/history" },
  { label: "Settings", href: "/labs/gazette/settings" },
];

export default function Gazette() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="gz">
      <div className="gz-mast">
        <div className="gz-mast-l">
          <span>Vol. LI · No. 51</span>
          <b>Sunday Edition</b>
        </div>
        <div className="gz-title">
          <img src="/brand/kairos-mark.png" alt="" />
          <h1>The Kairos Gazette</h1>
          <p>All the hours that’s fit to print · Est. for focus</p>
        </div>
        <div className="gz-mast-r">
          <span>Dec 14 — 20, 2026</span>
          <b>42h 45m accounted</b>
        </div>
      </div>

      <nav className="gz-bar">
        <div className="gz-nav">
          {NAV.map((n, i) => <Link prefetch={false} key={n.label} href={n.href} className={i === 0 ? "is-on" : ""}>{n.label}</Link>)}
        </div>
        <div className="gz-bar-r">
          <span className="gz-live"><i />{t.clock} · {D.project}</span>
          <button className="gz-bbtn" type="button" onClick={t.toggle}>{t.running ? <Pause size={11} /> : <Play size={11} />} {t.running ? "Pause" : "Resume"}</button>
        </div>
      </nav>

      <main className="gz-main">
        <div className="gz-headline">
          <div className="gz-byline">By Alex Rivera · Staff Correspondent · Sunday, December 20</div>
          <h2>Where the week <em>went.</em></h2>
          <p className="gz-deck">
            Forty-two hours and forty-five minutes entered the record this week — every hour
            assigned, every project named, and not a stray minute left unaccounted for.
          </p>
        </div>

        <div className="gz-cols">
          <article className="gz-lead">
            <p>
              <span className="gz-drop">F</span>or the second consecutive week, the record is
              settled: deep work held the front page, client work took the column beside it, and
              the evenings stayed — by all accounts — quiet. Thursday, at eight hours and six
              minutes, was the deepest day of the week.
            </p>
            <p>
              Goals told the simpler story. One hundred percent of tracked time went toward an
              active goal, six of ten goals remain on pace, and the longest streak holds at nine
              days. The week, in short, went where it was meant to.
            </p>
            <div className="gz-chart-box">
              <div className="gz-chart-cap"><span>Fig. 1 — Hours by day</span><span>Mon — Sun</span></div>
              <div className="gz-chart">
                {D.hours.map((v, i) => (
                  <div key={D.days[i]} className={`gz-barcol ${i === 3 ? "is-peak" : ""} ${i === 6 ? "is-today" : ""}`}>
                    <span className="v">{v}h</span>
                    <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
                    <span className="l">{D.days[i]}</span>
                  </div>
                ))}
              </div>
              <div className="gz-chart-cap" style={{ borderTop: "1px solid rgba(18,17,14,.25)" }}>
                <span>Average 6h 06m per day</span><span>Peak Thu · 8h 06m</span>
              </div>
            </div>
          </article>

          <aside className="gz-rail">
            <div className="gz-box gz-clockbox">
              <div className="gz-boxcap"><span>Now tracking</span><span>Auto-saved</span></div>
              <div className="gz-clock">{t.clock}</div>
              <div className="gz-clock-pj">{D.project}</div>
              <div className="gz-clock-task">{D.task} — started 15:00</div>
              <div className="gz-clock-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
              </div>
            </div>

            <div className="gz-box">
              <div className="gz-boxcap"><span>Index · Where it went</span><span>All-time</span></div>
              {D.projects.map((p, i) => (
                <div className="gz-idx-row" key={p.name}>
                  <span className="gz-idx-no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="gz-idx-n"><i style={{ background: p.color }} />{p.name}</span>
                  <span className="gz-idx-v">{p.time}</span>
                </div>
              ))}
              <div className="gz-box-foot"><span>Total entered</span><b>42h 45m</b></div>
            </div>

            <div className="gz-box">
              <div className="gz-boxcap"><span>Habits &amp; streaks</span><span>December</span></div>
              {D.habits.slice(0, 4).map((h) => (
                <div className="gz-habit-row" key={h.name}>
                  <span className="gz-habit-n">{h.name}</span>
                  <span className="gz-habit-cells">
                    {h.cells.slice(-10).map((v, i) => <i key={i} style={{ background: v > 0 ? "#12110e" : "rgba(18,17,14,.12)", opacity: v > 0 ? 0.35 + v * 0.15 : 1 }} />)}
                  </span>
                  <span className="gz-habit-s"><b>{h.streak}d</b> · {h.pct}%</span>
                </div>
              ))}
              <div className="gz-box-foot"><span>6/10 on track</span><b>Best streak 9 days</b></div>
            </div>
          </aside>

          <aside className="gz-side2">
            <div className="gz-box">
              <div className="gz-boxcap"><span>Today’s edition</span><span>49m</span></div>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="gz-day-row" key={s.start + s.name}>
                  <span className="gz-day-t">{s.start}</span>
                  <i style={{ background: s.color }} />
                  <span className="gz-day-n">{s.name}</span>
                  <span className="gz-day-e">{s.live ? "LIVE" : s.end}</span>
                </div>
              ))}
              <div className="gz-box-foot"><span>5 entries filed</span><b>↑ 73%</b></div>
            </div>

            <div className="gz-box gz-verdict">
              <div className="gz-boxcap"><span>The verdict</span><span>This week</span></div>
              <div className="gz-verdict-big">No stray hours.</div>
              <p>Every tracked hour went toward an active goal — 42h 45m directed, 100% goal-directed.</p>
              <div className="gz-verdict-links">
                <Link prefetch={false} href="/labs/gazette/analytics">Read the analytics →</Link>
                <Link prefetch={false} href="/labs/gazette/history">Open the archive →</Link>
              </div>
            </div>

            <div className="gz-box gz-ad">
              <div className="gz-boxcap"><span>Notice</span><span>Free forever</span></div>
              <div className="gz-ad-t">Kairos is free forever.<br />No ads. No nonsense.</div>
              <div className="gz-ad-s">Start tracking free at kairos-app.live — one click starts the receipt.</div>
              <Link prefetch={false} href="/labs/gazette/timer" className="gz-ad-btn">Start tracking free →</Link>
            </div>
          </aside>
        </div>

        <footer className="gz-foot">
          <span>The Kairos Gazette · Vol. LI · No. 51</span>
          <span>Printed from your sessions · Sunday, December 20, 2026</span>
          <span>Page 1 of 1 · Kairos-app.live</span>
        </footer>
      </main>
      <LabSwitcher />
    </div>
  );
}

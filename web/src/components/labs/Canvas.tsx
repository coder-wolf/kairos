"use client";

import { Pause, Play, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

export default function Canvas() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="cv">
      <header className="cv-top">
        <div className="cv-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <b>KAIROS</b>
        </div>
        <div className="cv-issue">Lab 09 · The weekly ledger · Vol. 51</div>
        <div className="cv-top-r">
          <span className="cv-date">{D.date} · {D.weekLabel}</span>
          <span className="cv-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="cv-main">
        <div className="cv-head">
          <div>
            <div className="cv-kicker">{D.date} · one week, itemized without judgement</div>
            <h1>Where the week <em>went.</em></h1>
          </div>
          <div className="cv-total">
            <div className="k">This week · accounted for</div>
            <div className="v">42h 45m</div>
          </div>
        </div>

        <section className="cv-hero">
          <div className="cv-week">
            <div className="cv-sec-h">
              <div className="cv-sec-t">The week in hours</div>
              <div className="cv-sec-k">Hours per day · Mon — Sun</div>
            </div>
            <div className="cv-chart">
              {D.hours.map((v, i) => (
                <div key={D.days[i]} className={`cv-barcol ${i === 3 ? "is-peak" : ""} ${i === 6 ? "is-today" : ""}`}>
                  <span className="val">{v}h</span>
                  <span className="bar" style={{ height: `${(v / 10) * 76}%` }} />
                  <span className="day">{D.days[i]}</span>
                </div>
              ))}
            </div>
            <div className="cv-week-foot">
              <span>Peak <b>Thu · 8h 06m</b></span>
              <span>Average <b>6h 06m</b> / day</span>
              <span>Today <b>4h 49m</b></span>
            </div>
          </div>

          <div className="cv-now">
            <div className="cv-now-top">
              <div className="cv-now-lab"><i />Tracking now</div>
              <span style={{ fontFamily: "var(--font-geist-mono), monospace", fontSize: 8, letterSpacing: ".1em", color: "rgba(244,240,230,.55)" }}>AUTO-SAVED</span>
            </div>
            <div className="cv-now-clock">{t.clock}</div>
            <div className="cv-now-pj"><i />{D.project}</div>
            <div className="cv-now-task">{D.task} — started 15:00</div>
            <div className="cv-now-btns">
              <button className="p" type="button" onClick={t.toggle}>
                {t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}
              </button>
              <button type="button" onClick={t.stop}><Square size={10} /> Stop</button>
            </div>
          </div>
        </section>

        <section className="cv-lower">
          <div className="cv-col">
            <div className="cv-sec-h">
              <div className="cv-sec-t">Where it went</div>
              <div className="cv-sec-k">All-time share</div>
            </div>
            {D.projects.map((p, i) => (
              <div className="cv-proj-row" key={p.name}>
                <span className="cv-proj-num">0{i + 1}</span>
                <span className="cv-proj-n"><i style={{ background: p.color }} />{p.name}</span>
                <span className="cv-proj-time">{p.time}</span>
                <span className="cv-proj-bar"><i style={{ width: `${p.pct}%`, background: p.color }} /></span>
              </div>
            ))}
            <div className="cv-foot-row"><span>04 areas · 42h 45m</span><span>Open projects →</span></div>
          </div>

          <div className="cv-col">
            <div className="cv-sec-h">
              <div className="cv-sec-t">Habits &amp; streaks</div>
              <div className="cv-sec-k">Last 12 days</div>
            </div>
            {D.habits.slice(0, 4).map((h) => (
              <div className="cv-habit-row" key={h.name}>
                <span className="cv-habit-n">{h.name}</span>
                <span className="cv-habit-sq">
                  {h.cells.slice(-12).map((v, i) => (
                    <i key={i} style={{ background: v > 0 ? h.color : "rgba(18,19,15,.1)", opacity: v > 0 ? 0.3 + v * 0.17 : 1 }} />
                  ))}
                </span>
                <span className="cv-habit-s"><b>{h.streak}d</b> · {h.pct}%</span>
              </div>
            ))}
            <div className="cv-foot-row"><span>6/10 on track</span><span>Open goals →</span></div>
          </div>

          <div className="cv-col">
            <div className="cv-sec-h">
              <div className="cv-sec-t">Today, in order</div>
              <div className="cv-sec-k">{D.today} tracked</div>
            </div>
            {D.schedule.slice(1, 5).map((s) => (
              <div className="cv-day-row" key={s.start + s.name}>
                <span className="cv-day-time">{s.start}</span>
                <span className="cv-day-dot" style={{ background: s.color }} />
                <span className="cv-day-name">{s.name}</span>
                {s.live ? <span className="cv-day-live"><i />live</span> : <span className="cv-day-end">{s.end}</span>}
              </div>
            ))}
            <div className="cv-foot-row"><span>Kairos — time well spent</span><span>09 / 10</span></div>
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Maximize2, Minimize2, Pause, Play, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

export default function Pulse() {
  const t = useLabTimer(D.timerStart);
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (e.key.toLowerCase() === "f" && !e.metaKey && !e.ctrlKey && !e.altKey) setFocus((f) => !f);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={`pl ${focus ? "is-focus" : ""}`}>
      <header className="pl-top">
        <div className="pl-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <b>KAIROS</b>
        </div>
        <div className="pl-topmid">{D.date} · {D.weekLabel}</div>
        <div className="pl-top-r">
          <button className={`pl-focus-toggle ${focus ? "is-on" : ""}`} type="button" onClick={() => setFocus((f) => !f)}>
            {focus ? <Minimize2 size={11} /> : <Maximize2 size={11} />} Focus mode <span style={{ opacity: 0.6 }}>F</span>
          </button>
          <span className="pl-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="pl-main">
        <aside className="pl-side">
          <div className="pl-cap">Today, in order <span>5 entries</span></div>
          <div className="pl-agenda">
            {D.schedule.map((s) => (
              <div className={`pl-agenda-item ${s.live ? "is-on" : ""}`} key={s.start + s.name}>
                <span className="t">{s.start}</span>
                <span className="d" style={{ background: s.color }} />
                <span className="n">{s.name}</span>
              </div>
            ))}
          </div>
          <div className="pl-left-foot">
            <div className="pl-cap">This week</div>
            <div className="v">42h 45m</div>
            <div className="m"><span style={{ color: "#d6ff3f" }}>↑ 202%</span> vs last week · 6h 06m avg</div>
          </div>
        </aside>

        <section className="pl-center">
          <div className="pl-glow" />
          <div className="pl-kick"><i />Tracking now · {D.project}</div>
          <div className="pl-clock" aria-live="polite">
            {t.clock.slice(0, 2)}<span className="c">:</span>{t.clock.slice(3, 5)}<span className="c">:</span>{t.clock.slice(6)}
          </div>
          <div className="pl-task">
            <span className="pj"><i />{D.project}</span>
            <span className="ts">— {D.task}</span>
          </div>
          <div className="pl-btns">
            <button className="pl-btn p" type="button" onClick={t.toggle}>
              {t.running ? <Pause size={15} /> : <Play size={15} />} {t.running ? "Pause" : "Resume"}
            </button>
            <button className="pl-btn s" type="button" onClick={t.stop}><Square size={11} /> Stop</button>
            <button className="pl-btn g" type="button">Start something else →</button>
          </div>
          <div className="pl-prog">
            <div className="pl-prog-bar"><i /></div>
            <div className="pl-prog-meta">
              <span>15:00 — started</span>
              <span>Session 26% of 2h</span>
              <span>17:00 — target</span>
            </div>
          </div>
        </section>

        <aside className="pl-side pl-right">
          <div className="pl-stat">
            <div className="l">Today</div>
            <div className="v">{D.today}</div>
            <div className="m"><b>↑ 73%</b> · a quiet start</div>
          </div>
          <div className="pl-stat">
            <div className="l">Goal-directed</div>
            <div className="v">100%</div>
            <div className="m">{D.goalMeta} · 42h 45m</div>
          </div>
          <div className="pl-stat">
            <div className="l">Best streak</div>
            <div className="v">{D.streak} <small>days</small></div>
            <div className="m">Move the startup forward</div>
          </div>
          <div className="pl-stat">
            <div className="l">Week pulse</div>
            <div className="pl-pulsebars">
              {D.hours.map((h, i) => (
                <i key={i} className={i === 6 ? "on" : ""} style={{ height: `${(h / 10) * 100}%` }} />
              ))}
            </div>
          </div>
        </aside>
      </main>
      <LabSwitcher />
    </div>
  );
}

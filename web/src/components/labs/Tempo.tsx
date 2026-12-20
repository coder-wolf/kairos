"use client";

import { useState } from "react";
import {
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Home,
  Pause,
  Play,
  Settings,
  Square,
  Target,
  Timer,
} from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DATES = [14, 15, 16, 17, 18, 19, 20];
const TOTALS = ["5h 10m", "6h 20m", "5h 30m", "8h 06m", "6h 00m", "3h 45m", "4h 49m"];

type Ev = (typeof D.weekEvents)[number];

export default function Tempo() {
  const t = useLabTimer(D.timerStart);
  const [selected, setSelected] = useState<Ev>(D.weekEvents[D.weekEvents.length - 1]);
  const topPct = (h: number) => ((h - 8) / 12) * 100;
  const fmtStart = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${Math.round((h % 1) * 60).toString().padStart(2, "0")}`;

  return (
    <div className="te">
      <header className="te-top">
        <div className="te-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <b>KAIROS</b>
        </div>
        <div className="te-weeknav">
          <button className="navbtn" type="button" aria-label="Previous week"><ChevronLeft size={14} /></button>
          <span className="label">Dec 14 – 20, 2026</span>
          <button className="navbtn" type="button" aria-label="Next week"><ChevronRight size={14} /></button>
          <button className="todaybtn" type="button">Today</button>
        </div>
        <div className="te-top-r">
          <button className="te-livepill" type="button" onClick={t.toggle}>
            <i />{t.clock} · {D.project} {t.running ? <Pause size={10} /> : <Play size={10} />}
          </button>
          <span className="te-av">{D.user.initials}</span>
        </div>
      </header>

      <div className="te-body">
        <aside className="te-rail">
          <div className="te-rbtn"><Home size={16} /></div>
          <div className="te-rbtn is-on"><CalendarDays size={16} /></div>
          <div className="te-rbtn"><Timer size={16} /></div>
          <div className="te-rbtn"><FolderKanban size={16} /></div>
          <div className="te-rbtn"><Target size={16} /></div>
          <div className="te-rbtn"><BarChart3 size={16} /></div>
          <div className="te-rail-sp" />
          <div className="te-rbtn"><Settings size={16} /></div>
        </aside>

        <main className="te-cal">
          <div className="te-cal-top">
            <div>
              <h1>The week, shaped by hand</h1>
              <p>Click a block to inspect · drag to move · right-click to edit</p>
            </div>
            <span className="te-cap" style={{ color: "#c85527" }}>Week 51 · {D.week}</span>
          </div>
          <div className="te-days">
            <div />
            {DAYS.map((d, i) => (
              <div className={`te-dh ${i === 6 ? "today" : ""}`} key={d}>
                <span className="n">{d}</span>
                <span className="d">{DATES[i]}</span>
                <span className="h">{TOTALS[i]}</span>
              </div>
            ))}
          </div>
          <div className="te-grid">
            <div className="te-times">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} style={{ top: `${(i / 11) * 100}%`, transform: i === 0 ? "translateY(0)" : i === 11 ? "translateY(-100%)" : "translateY(-50%)" }}>
                  {String(i + 8).padStart(2, "0")}:00
                </span>
              ))}
            </div>
            {DAYS.map((_, di) => (
              <div className={`te-col ${di === 6 ? "today" : ""}`} key={di}>
                {D.weekEvents
                  .filter((e) => e.day === di)
                  .map((e) => {
                    const top = topPct(e.start);
                    const height = Math.max(5, topPct(e.end) - top);
                    const isSel = selected === e;
                    return (
                      <button
                        key={e.title + e.start}
                        type="button"
                        className={`te-ev ${e.color} ${e.live ? "live" : ""} ${isSel ? "is-sel" : ""}`}
                        style={{ top: `${top}%`, height: `calc(${height}% - 2px)` }}
                        onClick={() => setSelected(e)}
                        title={`${e.title} · ${e.project}`}
                      >
                        <b>{e.title}</b>
                        <span>{e.project} · {fmtStart(e.start)}</span>
                      </button>
                    );
                  })}
              </div>
            ))}
            <div className="te-nowline" style={{ top: `${topPct(15 + 28 / 60)}%` }} />
            <div className="te-nowtag" style={{ top: `${topPct(15 + 28 / 60)}%` }}>15:28</div>
          </div>
        </main>

        <aside className="te-side">
          <section className="te-card te-focus">
            <div className="te-focus-k">
              <span className="l"><i />Tracking now</span>
              <span className="te-cap" style={{ color: "rgba(242,240,232,.38)" }}>Auto-saved</span>
            </div>
            <div className="te-focus-clock">{t.clock}</div>
            <div className="te-focus-pj"><i />{D.project}</div>
            <div className="te-focus-task">{D.task}</div>
            <div className="te-focus-btns">
              <button className="p" type="button" onClick={t.toggle}>
                {t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}
              </button>
              <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
            </div>
          </section>

          <section className="te-card te-selected">
            <div className="te-sec-h">
              <span className="te-cap">Selected block</span>
              <span className="te-cap" style={{ color: "#c85527" }}>{selected.live ? "Live" : "Week 51"}</span>
            </div>
            <div className="te-sel-title">{selected.title}</div>
            <div className="te-sel-meta">
              <i style={{ background: selected.live ? "#e7532c" : undefined }} />
              {selected.project} · {fmtStart(selected.start)}–{fmtStart(selected.end)}
            </div>
            <div className="te-sel-btns">
              <button className="is-primary" type="button">{selected.live ? "Stop block" : "Edit block"}</button>
              <button type="button">Duplicate</button>
              <button type="button">More</button>
            </div>
          </section>

          <section className="te-card te-summary">
            <div className="te-sec-h">
              <span className="te-cap">This week</span>
              <span className="te-cap" style={{ color: "#2b8463" }}>↑ 202%</span>
            </div>
            <div className="te-sumgrid">
              <div className="te-sum"><div className="l">Total</div><div className="v">{D.week}</div><div className="m"><b>↑ 202%</b> vs last week</div></div>
              <div className="te-sum"><div className="l">Today</div><div className="v">{D.today}</div><div className="m"><b>↑ 73%</b> vs yesterday</div></div>
              <div className="te-sum"><div className="l">Goal-directed</div><div className="v">100<span>%</span></div><div className="m">{D.goalMeta}</div></div>
              <div className="te-sum"><div className="l">Best streak</div><div className="v">9 <small>days</small></div><div className="m">Move the startup forward</div></div>
            </div>
            <div className="te-mini-goals">
              {D.habits.slice(0, 3).map((h) => (
                <div className="te-mini-goal" key={h.name}>
                  <span className="n">{h.name}</span><span className="v">{h.pct}%</span>
                  <span className="b"><i style={{ width: `${h.pct}%`, background: h.color }} /></span>
                </div>
              ))}
            </div>
            <div className="te-weekbar">
              {D.hours.map((v, i) => (
                <i key={i} style={{ height: `${(v / 10) * 100}%` }} className={i === 6 ? "on" : ""} />
              ))}
            </div>
          </section>
        </aside>
      </div>
      <LabSwitcher />
    </div>
  );
}

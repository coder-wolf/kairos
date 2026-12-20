"use client";

import { useState } from "react";
import {
  Bell,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Search,
  Square,
} from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const DAY_TOTALS = ["5h 10m", "6h 20m", "5h 30m", "8h 06m", "6h 00m", "3h 45m", "4h 49m"];
const DAY_DATES = [14, 15, 16, 17, 18, 19, 20];
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Atlas() {
  const t = useLabTimer(D.timerStart);
  const [day, setDay] = useState(6);
  const topPct = (hour: number) => ((hour - 8) / 12) * 100;

  return (
    <div className="at">
      <header className="at-top">
        <div className="at-brand">
          <span className="at-brand-mark"><img src="/brand/kairos-mark.png" alt="" /></span>
          <b>KAIROS</b>
        </div>
        <nav className="at-nav" aria-label="Primary">
          <a href="#home" className="is-on">Home</a>
          <a href="#timer">Timer</a>
          <a href="#calendar">Calendar</a>
          <a href="#goals">Goals</a>
          <a href="#analytics">Analytics</a>
        </nav>
        <div className="at-top-r">
          <span className="at-livepill"><i />{t.clock} · {D.project}</span>
          <button className="at-livepill" type="button" title="Search" style={{ padding: "0 10px" }}><Search size={13} /></button>
          <button className="at-livepill" type="button" title="Notifications" style={{ padding: "0 10px" }}><Bell size={13} /></button>
          <span className="at-av">{D.user.initials}</span>
        </div>
      </header>

      <section className="at-head">
        <div>
          <div className="at-kicker">{D.date} · {D.weekLabel} · a stretchy view of the week</div>
          <h1>The week, <em>at a glance.</em></h1>
        </div>
        <div className="at-stats">
          <div className="at-stat"><span>This week</span><b>42h 45m <small>↑202%</small></b></div>
          <div className="at-stat"><span>Today</span><b>{D.today} <small>↑73%</small></b></div>
          <div className="at-stat"><span>Goal-directed</span><b>100%</b></div>
          <div className="at-stat"><span>Best streak</span><b>9 days</b></div>
        </div>
      </section>

      <section className="at-ribbon">
        <div className="at-ribbon-top">
          <div className="at-ribbon-title">
            <h2>The week, shaped by hand</h2>
            <span>Drag to move · right-click to edit</span>
          </div>
          <div className="at-ribbon-tools">
            <span className="at-selected-pill"><CalendarRange size={11} /> Selected · {DAY_NAMES[day]} {DAY_DATES[day]} · {DAY_TOTALS[day]}</span>
            <button className="at-livepill" type="button" style={{ border: "1px solid rgba(18,25,35,.1)" }}><ChevronLeft size={13} /></button>
            <button className="at-livepill" type="button" style={{ border: "1px solid rgba(18,25,35,.1)" }}><ChevronRight size={13} /></button>
          </div>
        </div>

        <div className="at-days">
          <div />
          {DAY_NAMES.map((n, i) => (
            <button key={n} type="button" className={`at-dh ${day === i ? "is-sel" : ""}`} onClick={() => setDay(i)}>
              <span className="n">{n}</span>
              <span className="d">{DAY_DATES[i]}</span>
              <span className="h">{DAY_TOTALS[i]}</span>
            </button>
          ))}
        </div>

        <div className="at-grid">
          <div className="at-times">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} style={{ top: `${(i / 11) * 100}%`, transform: i === 0 ? "translateY(0)" : i === 11 ? "translateY(-100%)" : "translateY(-50%)" }}>{String(i + 8).padStart(2, "0")}:00</span>
            ))}
          </div>
          {DAY_NAMES.map((_, di) => (
            <div key={di} className={`at-col ${day === di ? "is-sel" : ""}`} onClick={() => setDay(di)}>
              {D.weekEvents
                .filter((e) => e.day === di)
                .map((e) => {
                  const top = topPct(e.start);
                  const height = Math.max(4.5, topPct(e.end) - top);
                  return (
                    <div
                      key={e.title + e.start}
                      className={`at-ev ${e.color} ${e.live ? "live" : ""}`}
                      style={{ top: `${top}%`, height: `calc(${height}% - 2px)` }}
                      title={`${e.title} · ${e.project}`}
                    >
                      <b>{e.title}</b>
                      <span>{e.project} · {String(Math.floor(e.start)).padStart(2, "0")}:{Math.round((e.start % 1) * 60).toString().padStart(2, "0")}</span>
                    </div>
                  );
                })}
            </div>
          ))}
          <div className="at-nowline" style={{ top: `${topPct(15 + 28 / 60)}%` }} />
        </div>
      </section>

      <footer className="at-bottom">
        <div className="at-card is-live">
          <div className="at-live-row">
            <div>
              <div className="at-cap">Tracking now</div>
              <div className="at-live-clock">{t.clock}</div>
            </div>
            <div className="at-live-btns">
              <button className="p" type="button" onClick={t.toggle}>
                {t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}
              </button>
              <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
            </div>
          </div>
          <div className="at-live-proj"><i />{D.project} — {D.task}</div>
        </div>

        <div className="at-card">
          <div className="at-cap" style={{ display: "flex", justifyContent: "space-between" }}><span>Today</span><span style={{ color: "#1f9b6b" }}>↑ 73%</span></div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div className="at-big">{D.today}</div>
              <div className="at-card-sub">vs 28m yesterday · 5 entries</div>
            </div>
            <div className="at-mini-bars" style={{ width: 86 }}>
              {[18, 32, 26, 48, 38, 64, 70].map((h, i) => (
                <i key={i} style={{ height: `${h}%` }} className={i === 6 ? "on" : ""} />
              ))}
            </div>
          </div>
        </div>

        <div className="at-card">
          <div className="at-cap">Goal-directed week</div>
          <div className="at-ring-row">
            <svg width="58" height="58" viewBox="0 0 58 58" className="at-ring-svg" aria-hidden>
              <circle cx="29" cy="29" r="24" fill="none" stroke="rgba(18,25,35,.09)" strokeWidth="6" />
              <circle cx="29" cy="29" r="24" fill="none" stroke="#2f5bff" strokeWidth="6" strokeLinecap="round" strokeDasharray="150.8 150.8" transform="rotate(-90 29 29)" />
              <text x="29" y="32" textAnchor="middle" fontSize="11" fontWeight="800" fill="#121923" fontFamily="var(--font-manrope), sans-serif">100%</text>
            </svg>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: "-0.02em" }}>No stray hours.</div>
              <div className="at-card-sub">42h 45m toward active goals · 6/10 on track</div>
            </div>
          </div>
        </div>

        <div className="at-card">
          <div className="at-cap">Best streak</div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div className="at-big">{D.streak} <span style={{ fontSize: 14, fontWeight: 700, color: "#7d8897", letterSpacing: 0 }}>days</span></div>
              <div className="at-card-sub">Move the startup forward</div>
            </div>
            <div className="at-mini-bars" style={{ width: 66 }}>
              {[20, 30, 42, 55, 68, 80, 100].map((h, i) => (
                <i key={i} style={{ height: `${h}%`, background: i > 3 ? "#ff6a3d" : "#f4c8b9" }} />
              ))}
            </div>
          </div>
        </div>
      </footer>
      <LabSwitcher />
    </div>
  );
}

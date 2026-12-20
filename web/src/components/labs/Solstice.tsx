"use client";

import { Flame, Pause, Play, Sparkles, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const HABIT_COLORS = ["#ff9d75", "#8fb2ff", "#a6e38a", "#c1a6ff", "#f0cf7a"];

export default function Solstice() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="so">
      <header className="so-top">
        <div className="so-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <b>KAIROS</b>
          <span>patterns, not pressure</span>
        </div>
        <nav className="so-nav">
          <span>Home</span><span>Timer</span><span>Calendar</span><span className="is-on">Goals &amp; Habits</span><span>Analytics</span>
        </nav>
        <div className="so-top-r">
          <span className="so-date">{D.date} · {D.weekLabel}</span>
          <span className="so-av">{D.user.initials}</span>
        </div>
      </header>

      <div className="so-head">
        <div>
          <div className="so-kicker">{D.date} · one week, in patterns</div>
          <h1>Good morning, Alex. <span>Keep the good ones.</span></h1>
        </div>
        <div className="so-seg"><span className="is-on">Week</span><span>Month</span><span>Quarter</span></div>
      </div>

      <section className="so-hero">
        <div className="so-verdict">
          <svg width="144" height="144" viewBox="0 0 144 144" aria-hidden style={{ flexShrink: 0 }}>
            <circle cx="72" cy="72" r="58" fill="none" stroke="rgba(23,38,30,.1)" strokeWidth="14" />
            <circle cx="72" cy="72" r="58" fill="none" stroke="#e7532c" strokeWidth="14" strokeLinecap="round" strokeDasharray="364.4 364.4" transform="rotate(-90 72 72)" />
            <text x="72" y="77" textAnchor="middle" fontSize="33" fontWeight="800" fill="#17261f" fontFamily="var(--font-manrope), sans-serif" letterSpacing="-1.5">100%</text>
            <text x="72" y="95" textAnchor="middle" fontSize="8" fontWeight="700" fill="rgba(23,38,30,.55)" fontFamily="var(--font-geist-mono), monospace" letterSpacing="1.4">DIRECTED</text>
          </svg>
          <div className="so-verdict-copy">
            <div className="so-cap">The verdict · this week · goal-directed time</div>
            <h2>Every tracked hour went toward a goal.</h2>
            <p>42h 45m directed across 6 of 10 active goals. A clean week — no stray time.</p>
            <div className="so-chips">
              <span className="so-chip"><Flame size={11} /> Best streak <b>9 days</b></span>
              <span className="so-chip"><Sparkles size={11} /> Today <b>{D.today}</b></span>
              <span className="so-chip">6/10 on track</span>
            </div>
          </div>
        </div>

        <div className="so-now">
          <div className="so-now-top">
            <div className="so-live-lab"><i />Tracking now</div>
            <span className="so-cap" style={{ color: "rgba(243,238,226,.4)" }}>Auto-saved</span>
          </div>
          <div className="so-now-clock">{t.clock}</div>
          <div className="so-now-proj"><i />{D.project}</div>
          <div className="so-now-sub">{D.task} · started 15:00</div>
          <div className="so-now-btns">
            <button className="p" type="button" onClick={t.toggle}>
              {t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}
            </button>
            <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
          </div>
        </div>
      </section>

      <section className="so-lower">
        <article className="so-card">
          <div className="so-card-h">
            <div>
              <div className="so-card-t">Habits &amp; streaks</div>
              <div className="so-card-s">December 2026 · minutes, not checkboxes</div>
            </div>
            <a className="so-link" href="#goals">Open goals →</a>
          </div>
          <div className="so-days-h">
            <div />
            <div className="so-days-nums">{Array.from({ length: 30 }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
            <div />
          </div>
          {D.habits.map((h, i) => (
            <div className="so-hrow" key={h.name}>
              <div style={{ minWidth: 0 }}>
                <div className="so-hname">{h.name}</div>
                <div className="so-harea">{h.area}</div>
              </div>
              <div className="so-hcells">
                {h.cells.map((v, ci) => (
                  <i key={ci} style={{ background: v > 0 ? HABIT_COLORS[i] : "rgba(245,239,226,.08)", opacity: v > 0 ? 0.26 + v * 0.17 : 1 }} />
                ))}
              </div>
              <div className="so-hstreak"><b>{h.streak}d</b> · {h.pct}%</div>
            </div>
          ))}
          <div className="so-hfoot">
            <div className="q">the mornings you protected were the mornings that worked.</div>
            <div className="m">{D.goalMeta}</div>
          </div>
        </article>

        <div className="so-right">
          <article className="so-card">
            <div className="so-card-h">
              <div>
                <div className="so-card-t">Goal pacing</div>
                <div className="so-card-s">Updates with every session</div>
              </div>
              <a className="so-link" href="#manage">Manage →</a>
            </div>
            <div style={{ marginTop: 5 }}>
              {D.habits.slice(0, 4).map((h, i) => (
                <div className="so-prow" key={h.name}>
                  <div className="so-ptop"><span className="so-pn">{h.name}</span><span className="so-pv">{h.pct}%</span></div>
                  <div className="so-pbar"><i style={{ width: `${h.pct}%`, background: HABIT_COLORS[i] }} /></div>
                  <div className="so-pm"><span>{h.pace} / {h.target}</span><span>{h.pct >= 70 ? "On pace" : h.pct >= 50 ? "Steady" : "Quiet week"}</span></div>
                </div>
              ))}
            </div>
          </article>

          <article className="so-card">
            <div className="so-card-h">
              <div>
                <div className="so-card-t">Today, in order</div>
                <div className="so-card-s">{D.today} tracked · 5 entries</div>
              </div>
              <a className="so-link" href="#day">Full day →</a>
            </div>
            <div style={{ marginTop: 5 }}>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="so-drow" key={s.start + s.name}>
                  <span className="so-dtime">{s.start}</span>
                  <span className="so-ddot" style={{ background: s.color }} />
                  <span className="so-dname">{s.name}</span>
                  {s.live ? <span className="so-dlive"><i />live</span> : <span className="so-dtime" style={{ width: "auto", textAlign: "right" }}>{s.end}</span>}
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
      <LabSwitcher />
    </div>
  );
}

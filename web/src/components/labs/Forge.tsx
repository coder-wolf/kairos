"use client";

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

const WAVE = [5, 10, 7, 14, 9, 16, 8, 12, 6, 15, 11, 8, 13, 7, 10, 17, 9, 12, 6, 14, 8, 11, 15, 7, 10];

export default function Forge() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="fg">
      <header className="fg-top">
        <div className="fg-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <div><b>KAIROS</b><span>Operations console</span></div>
        </div>
        <div className="fg-ticker">
          <span>Week 51</span>
          <span><b>42h 45m</b> accounted</span>
          <span><b>6/10</b> goals on track</span>
          <span><b>0</b> stray hours</span>
        </div>
        <div className="fg-toplive"><i />REC {t.clock} {"//"} {D.project}</div>
      </header>

      <div className="fg-shell">
        <aside className="fg-rail">
          <div className="fg-rbtn is-on"><Home size={16} /></div>
          <div className="fg-rbtn"><Timer size={16} /></div>
          <div className="fg-rbtn"><CalendarDays size={16} /></div>
          <div className="fg-rbtn"><FolderKanban size={16} /></div>
          <div className="fg-rbtn"><Target size={16} /></div>
          <div className="fg-rbtn"><BarChart3 size={16} /></div>
          <div className="fg-rbtn"><History size={16} /></div>
          <div className="fg-rsp" />
          <div className="fg-rbtn"><Settings size={16} /></div>
          <span className="fg-av">{D.user.initials}</span>
        </aside>

        <main className="fg-main">
          <div className="fg-head">
            <div>
              <div className="fg-head-k">{D.date} {"//"} {D.weekLabel} {"//"} operator: Alex</div>
              <h1>GOOD MORNING, ALEX<span>_</span></h1>
            </div>
            <div className="fg-head-r">
              <button className="fg-btn" type="button"><Clock3 size={12} /> Add time</button>
              <button className="fg-btn" type="button"><Plus size={12} /> New project</button>
              <button className="fg-btn is-amber" type="button"><Play size={11} /> Start timer</button>
            </div>
          </div>

          <div className="fg-board">
            <div className="fg-col">
              <section className="fg-panel fg-live">
                <div className="fg-p-h">
                  <div className="fg-p-t"><b>LIVE</b> Current session</div>
                  <div className="fg-p-m">Auto-saved 14s ago · quality signal</div>
                </div>
                <div className="fg-live-body">
                  <div className="fg-live-l">
                    <div className="fg-live-clock">{t.clock}</div>
                    <div className="fg-live-pj"><i />{D.project}</div>
                    <div className="fg-live-task">{D.task} {"//"} started 15:00 · 26% of 2h block</div>
                    <div className="fg-live-btns">
                      <button className="p" type="button" onClick={t.toggle}>
                        {t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}
                      </button>
                      <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
                    </div>
                  </div>
                  <div className="fg-wire">
                    <div className="fg-wire-top">
                      <div>
                        <div className="fg-wire-big">{D.today}</div>
                        <div className="fg-wire-sub">Tracked today · +73%</div>
                      </div>
                      <div className="fg-wire-sub" style={{ color: "#ff9a66" }}>▲ 0.73×</div>
                    </div>
                    <div className="fg-wave">
                      {WAVE.map((h, i) => <i key={i} style={{ height: `${(h / 17) * 100}%` }} />)}
                    </div>
                    <div className="fg-wire-stats">
                      <span>Focus<b>98%</b></span>
                      <span>Breaks<b>0</b></span>
                      <span>Target<b>2h</b></span>
                      <span>Left<b>1h 29m</b></span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="fg-panel fg-today">
                <div className="fg-p-h">
                  <div className="fg-p-t"><b>02</b> Today log {"//"} one honest line at a time</div>
                  <div className="fg-p-m">{D.today} tracked · 5 entries</div>
                </div>
                {D.schedule.map((s) => (
                  <div className="fg-log-row" key={s.start + s.name}>
                    <span className="fg-log-t">{s.start} — {s.live ? "now" : s.end}</span>
                    <span className="fg-log-d" style={{ background: s.color }} />
                    <span className="fg-log-n">{s.name}</span>
                    <span className="fg-log-p">{s.project}</span>
                    <span className="fg-log-r">{s.live ? t.shortClock : ""}</span>
                  </div>
                ))}
                <div className="fg-insight">
                  <div>Deep work<b>3h 10m</b></div>
                  <div>Meetings<b>1h 30m</b></div>
                  <div>Admin<b>0h 25m</b></div>
                </div>
                <div className="fg-hourly">
                  {[0, 0, 38, 64, 52, 28, 0, 0, 0, 0, 88, 18].map((h, i) => (
                    <div className={`hb ${i === 10 ? "on" : ""}`} key={i}>
                      <i style={{ height: `${h}%` }} />
                      <span>{String(i + 8).padStart(2, "0")}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="fg-col">
              <section className="fg-panel fg-week">
                <div className="fg-p-h">
                  <div className="fg-p-t"><b>01</b> Week rhythm {"//"} hours per day</div>
                  <div className="fg-p-m">Mon — Sun · target 30h</div>
                </div>
                <div className="fg-week-chart">
                  {D.hours.map((v, i) => (
                    <div key={D.days[i]} className={`fg-wbar ${i === 3 ? "is-peak" : ""} ${i === 6 ? "is-today" : ""}`}>
                      <span className="v">{v}h</span>
                      <span className="b" style={{ height: `${(v / 10) * 82}%` }} />
                      <span className="l">{D.days[i]}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="fg-panel fg-goals">
                <div className="fg-p-h">
                  <div className="fg-p-t"><b>03</b> Goals {"//"} pacing</div>
                  <div className="fg-p-m">6/10 on track</div>
                </div>
                <div style={{ marginTop: 3 }}>
                  {D.habits.slice(0, 4).map((h) => (
                    <div className="fg-goal-row" key={h.name}>
                      <div className="fg-goal-top"><span className="fg-goal-n">{h.name}</span><span className="fg-goal-v">{h.pct}%</span></div>
                      <div className="fg-goal-bar"><i style={{ width: `${h.pct}%` }} /></div>
                      <div className="fg-goal-m"><span>{h.pace} / {h.target}</span><span>{h.streak} day streak</span></div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="fg-panel fg-feed">
                <div className="fg-p-h">
                  <div className="fg-p-t"><b>04</b> Recent activity</div>
                  <div className="fg-p-m">live feed</div>
                </div>
                <div style={{ marginTop: 2 }}>
                  <div className="fg-feed-row"><span className="fg-feed-t">13:18</span><span className="fg-feed-x"><b>Onboarding flow</b> saved · <em>+36m</em> to Startup Work</span></div>
                  <div className="fg-feed-row"><span className="fg-feed-t">11:40</span><span className="fg-feed-x"><b>Review notes</b> saved · <em>+35m</em> to Client A</span></div>
                  <div className="fg-feed-row"><span className="fg-feed-t">10:30</span><span className="fg-feed-x"><b>Analytics deep dive</b> saved · <em>+40m</em> to Deep Work</span></div>
                  <div className="fg-feed-row"><span className="fg-feed-t">09:10</span><span className="fg-feed-x"><b>Landing page copy</b> saved · <em>+40m</em> to Startup Work</span></div>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
      <LabSwitcher />
    </div>
  );
}

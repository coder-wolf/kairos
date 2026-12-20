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

export default function Ledger() {
  const t = useLabTimer(D.timerStart);
  return (
    <div className="lg">
      <aside className="lg-side">
        <div className="lg-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <div>
            <b>KAIROS</b>
            <span>Time well spent</span>
          </div>
        </div>
        <div className="lg-ws">
          <span className="lg-ws-ic"><Target size={13} /></span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <b>Startup Work</b>
            <span>Personal workspace</span>
          </div>
        </div>
        <a className="lg-ni is-on" href="#home"><Home size={15} />Home</a>
        <a className="lg-ni" href="#timer"><Timer size={15} />Timer</a>
        <a className="lg-ni" href="#calendar"><CalendarDays size={15} />Calendar</a>
        <div className="lg-ngl">Plan</div>
        <a className="lg-ni" href="#projects"><FolderKanban size={15} />Projects<span>21</span></a>
        <a className="lg-ni" href="#goals"><Target size={15} />Goals &amp; habits<span>10</span></a>
        <div className="lg-ngl">Insights</div>
        <a className="lg-ni" href="#analytics"><BarChart3 size={15} />Analytics</a>
        <a className="lg-ni" href="#history"><History size={15} />Time history</a>
        <div className="lg-sp" />
        <div className="lg-mini">
          <div className="lg-mini-top"><i />{D.project}</div>
          <div className="lg-mini-clock">{t.clock}</div>
          <div className="lg-mini-btns">
            <button className="is-p" type="button" onClick={t.toggle}>
              {t.running ? <Pause size={11} /> : <Play size={11} />} {t.running ? "Pause" : "Resume"}
            </button>
            <button type="button" onClick={t.stop}><Square size={9} /> Stop</button>
          </div>
        </div>
        <div className="lg-user">
          <span className="lg-av">{D.user.initials}</span>
          <div style={{ minWidth: 0 }}>
            <b>{D.user.name}</b>
            <span>{D.user.email}</span>
          </div>
          <Settings size={13} style={{ marginLeft: "auto", color: "rgba(245,239,226,.4)" }} />
        </div>
      </aside>

      <div className="lg-main">
        <header className="lg-top">
          <div>
            <div className="lg-kicker">{D.date} · {D.weekLabel}</div>
            <h1>Good morning, Alex.</h1>
          </div>
          <div className="lg-top-r">
            <button className="lg-tbtn" type="button"><Clock3 size={12} /> Add time</button>
            <button className="lg-tbtn" type="button"><Plus size={12} /> New project</button>
            <button className="lg-tbtn is-o" type="button"><Play size={11} /> Start timer</button>
          </div>
        </header>

        <section className="lg-sheet">
          <div className="lg-sheet-head">
            <div className="lg-head-side">No. 051<br />Sun, Dec 20</div>
            <div className="lg-head-center">
              <div className="t">KAIROS</div>
              <div className="s">WEEKLY TIME RECEIPT · DEC 14 — 20</div>
            </div>
            <div className="lg-head-side" style={{ textAlign: "right" }}>Free forever · no ads<br />Kairos-app.live</div>
          </div>
          <div className="lg-dash" style={{ margin: "10px 0 12px" }} />

          <div className="lg-cols">
            <div className="lg-col-l">
              <div className="lg-now">
                <div>
                  <div className="lg-now-k"><i />Now tracking</div>
                  <div className="lg-now-clock">{t.clock}</div>
                  <div className="lg-now-pj">Startup Work <span>— {D.task}</span></div>
                </div>
                <div className="lg-now-btns">
                  <button className="p" type="button" onClick={t.toggle}>
                    {t.running ? <Pause size={11} /> : <Play size={11} />} {t.running ? "Pause" : "Resume"}
                  </button>
                  <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
                </div>
              </div>

              <div className="lg-dash" style={{ margin: "11px 0 9px" }} />
              <div className="lg-sec-title"><span>This week, itemized</span><span>All hours accounted for</span></div>
              {D.projects.map((p) => (
                <div className="lg-item" key={p.name}>
                  <span>1 × {p.name}</span>
                  <span className="lead" />
                  <span>{p.time}</span>
                </div>
              ))}
              <div className="lg-item total">
                <span>Total tracked</span>
                <span className="lead" />
                <span>42h 45m</span>
              </div>

              <div className="lg-dash" style={{ margin: "10px 0 8px" }} />
              <div className="lg-sec-title"><span>Today&apos;s entries</span><span>{D.today} tracked</span></div>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="lg-today-row" key={s.start + s.name}>
                  <span className="tm">{s.start}{s.live ? "" : `–${s.end}`}</span>
                  <i style={{ background: s.color }} />
                  <span className="nm">{s.name}</span>
                  <span className="du">{s.live ? "live" : ""}</span>
                </div>
              ))}

              <div className="lg-dash" style={{ margin: "10px 0 8px" }} />
              <div className="lg-sec-title"><span>Note</span><span>No judgment</span></div>
              <div className="lg-note">This week stayed on the work that mattered. Keep the receipt — the next week starts clean.</div>

              <div className="lg-barcode">
                <div className="lg-barcode-bars" />
                <span>KEEP THIS RECEIPT · YOUR WEEK, ACCOUNTED FOR.</span>
              </div>
            </div>

            <div className="lg-col-r">
              <div className="lg-sec-title"><span>Habits &amp; streaks</span><span>Little by little</span></div>
              {D.habits.slice(0, 4).map((h) => (
                <div className="lg-habit" key={h.name}>
                  <span className="lg-habit-n">{h.name}</span>
                  <div className="lg-habit-dots">
                    {h.cells.slice(-10).map((v, i) => (
                      <i key={i} style={{ background: v > 0 ? h.color : "rgba(43,38,32,.1)", opacity: v > 0 ? 0.3 + v * 0.17 : 1 }} />
                    ))}
                  </div>
                  <span className="lg-habit-s"><b>{h.streak}d</b> · {h.pace}</span>
                </div>
              ))}

              <div className="lg-dash" style={{ margin: "11px 0 9px" }} />
              <div className="lg-sec-title"><span>Goal pacing</span><span>{D.goalMeta}</span></div>
              {D.habits.slice(0, 4).map((h) => (
                <div className="lg-item" key={h.name} style={{ fontSize: 12.5 }}>
                  <span>{h.name}</span>
                  <span className="lead" />
                  <span>{h.pct}%</span>
                </div>
              ))}

              <div className="lg-dash" style={{ margin: "11px 0 9px" }} />
              <div className="lg-totals">
                <div className="k">Total this week</div>
                <div className="big">42h 45m</div>
                <div className="lg-totals-row">
                  <div><b>{D.today}</b><span>Today</span></div>
                  <div><b>100%</b><span>Goal-directed</span></div>
                  <div><b>9 days</b><span>Best streak</span></div>
                </div>
              </div>

              <div className="lg-stamp-wrap">
                <div className="lg-cav">time well<br />spent.</div>
                <div className="lg-stamp">PAID IN FOCUS<br />NO EXPIRY</div>
              </div>
            </div>
          </div>
        </section>
      </div>
      <LabSwitcher />
    </div>
  );
}

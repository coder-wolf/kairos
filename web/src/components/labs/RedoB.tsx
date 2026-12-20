"use client";

import Link from "next/link";
import { Pause, Play, Plus, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const NAV = ["Timer", "Calendar", "Projects", "Goals", "Analytics", "History"];

/* ---------------- Railway — departure board timetable ---------------- */
export function Railway2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/railway";
  const parts = t.clock.split(":");
  return (
    <div className="xrw">
      <header className="xrw-sign">
        <Link href={base} className="xrw-brand"><img src="/brand/kairos-mark.png" alt="" /><span>KAIROS CENTRAL<b>Platform One · Week 51</b></span></Link>
        <div className="xrw-flap" aria-live="polite">
          {parts.map((p, i) => <span key={i} className="xrw-cell">{p}</span>)}
          <span className="xrw-flap-live">ON TIME</span>
        </div>
        <nav className="xrw-nav">
          {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
        </nav>
      </header>
      <main className="xrw-main">
        <div className="xrw-board-h">
          <span>DEPARTURES · WEEK 51</span>
          <span>42h 45m scheduled · ↑ 202% · All services on time</span>
        </div>
        <table className="xrw-table">
          <thead><tr><th>Day</th><th>Destination</th><th>Hours</th><th>Platform</th><th>Status</th></tr></thead>
          <tbody>
            {D.days.map((d, i) => (
              <tr key={d} className={i === 6 ? "is-today" : ""}>
                <td className="xrw-day">{d} {14 + i}</td>
                <td>{["Startup Work", "Client A", "Deep Work", "Launch Week", "Docs & Handoff", "Planning", "Onboarding"][i]}</td>
                <td className="xrw-hrs">{D.hours[i]}h</td>
                <td>Plat {i + 1}</td>
                <td className="xrw-status">{i === 3 ? "PEAK" : i === 6 ? "BOARDING" : i > 6 ? "" : "ON TIME"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="xrw-lower">
          <section className="xrw-live">
            <div className="xrw-live-h"><span>Now departing</span><span>{D.project}</span></div>
            <div className="xrw-live-task">{D.task}</div>
            <div className="xrw-live-row">
              <span>Started 15:00</span><span>Ends 17:00</span><span>Today {D.today}</span>
            </div>
            <div className="xrw-btns">
              <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause service" : "Resume"}</button>
              <button className="s" type="button" onClick={t.stop}><Square size={10} /> Terminate</button>
            </div>
          </section>
          <section className="xrw-conn">
            <div className="xrw-live-h"><span>Connections · Habits</span><Link href={`${base}/goals`}>All services →</Link></div>
            {D.habits.slice(0, 4).map((h) => (
              <div className="xrw-conn-row" key={h.name}>
                <span className="xrw-conn-n">{h.name}</span>
                <span className="xrw-conn-bar"><i style={{ width: `${h.pct}%` }} /></span>
                <span className="xrw-conn-s">{h.streak}d run</span>
              </div>
            ))}
          </section>
          <section className="xrw-conn">
            <div className="xrw-live-h"><span>Today’s departures</span><Link href={`${base}/calendar`}>Timetable →</Link></div>
            {D.schedule.slice(1, 5).map((s) => (
              <div className="xrw-dep-row" key={s.start + s.name}>
                <span className="xrw-dep-t">{s.start}</span>
                <span className="xrw-dep-n">{s.name}</span>
                <span className="xrw-dep-status">{s.live ? "BOARDING" : "ON TIME"}</span>
              </div>
            ))}
          </section>
        </div>
      </main>
      <LabSwitcher />
    </div>
  );
}

/* ---------------- Kyoto Ink — single quiet column ---------------- */
export function Zen2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/zen";
  return (
    <div className="xzn">
      <div className="xzn-vert" aria-hidden>TIME WELL SPENT — KAIROS</div>
      <header className="xzn-top">
        <Link href={base} className="xzn-brand"><img src="/brand/kairos-mark.png" alt="" /><span>Kairos</span></Link>
        <nav className="xzn-nav">
          {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
        </nav>
      </header>
      <main className="xzn-main">
        <svg className="xzn-enso" viewBox="0 0 100 100" aria-hidden>
          <path d="M72 22 A38 38 0 1 0 84 58" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
        </svg>
        <div className="xzn-kicker">Week 51 · Sunday</div>
        <h1>A quiet week, <em>recorded.</em></h1>
        <div className="xzn-rule"><span />今<span /></div>
        <section className="xzn-timer">
          <div className="xzn-timer-lab">— Now —</div>
          <div className="xzn-clock">{t.clock}</div>
          <div className="xzn-pj">{D.project} · {D.task}</div>
          <div className="xzn-btns">
            <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}</button>
            <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
          </div>
        </section>
        <section className="xzn-chart">
          <div className="xzn-chart-h"><span>This week</span><span>42h 45m · ↑ 202%</span></div>
          <div className="xzn-bars">
            {D.hours.map((v, i) => (
              <div key={D.days[i]} className={`xzn-barcol ${i === 6 ? "is-today" : ""}`}>
                <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
                <span className="l">{D.days[i][0]}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="xzn-rows">
          {D.projects.slice(0, 4).map((p) => (
            <div className="xzn-row" key={p.name}>
              <span className="xzn-row-n">{p.name}</span>
              <span className="xzn-row-line" />
              <span className="xzn-row-v">{p.time}</span>
            </div>
          ))}
        </section>
        <footer className="xzn-foot">
          <span>6/10 goals on track · streak 9 days</span>
          <span className="xzn-seal">K</span>
        </footer>
      </main>
      <LabSwitcher />
    </div>
  );
}

/* ---------------- Café Chalkboard — menu board ---------------- */
export function Chalk2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/chalk";
  return (
    <div className="xck">
      <div className="xck-frame">
        <header className="xck-top">
          <Link href={base} className="xck-brand"><img src="/brand/kairos-mark.png" alt="" /><span><b>Café Kairos</b><em>— menu of the week —</em></span></Link>
          <nav className="xck-nav">
            {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
          </nav>
        </header>
        <main className="xck-main">
          <h1 className="xck-title">— Today’s Menu of Hours —</h1>
          <div className="xck-cols">
            <section className="xck-menu">
              <h2>Starters · Where it went</h2>
              {D.projects.map((p) => (
                <div className="xck-dish" key={p.name}>
                  <span className="xck-dish-n">{p.name}</span>
                  <span className="xck-dots" />
                  <span className="xck-dish-v">{p.time}</span>
                </div>
              ))}
              <div className="xck-total"><span>Total served</span><span className="xck-dots" /><b>42h 45m</b></div>
              <h2 style={{ marginTop: 18 }}>Bakes of the week</h2>
              {D.habits.slice(0, 3).map((h) => (
                <div className="xck-dish" key={h.name}>
                  <span className="xck-dish-n">{h.name}</span>
                  <span className="xck-dots" />
                  <span className="xck-dish-v">{h.streak}d</span>
                </div>
              ))}
            </section>
            <section className="xck-special">
              <div className="xck-special-cap">✦ Chef’s special · Now tracking ✦</div>
              <div className="xck-clock">{t.clock}</div>
              <div className="xck-pj">{D.project}</div>
              <div className="xck-task">{D.task}</div>
              <div className="xck-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
              </div>
              <div className="xck-chart">
                {D.hours.map((v, i) => (
                  <div key={D.days[i]} className={`xck-bar ${i === 3 ? "is-peak" : ""}`}>
                    <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
                    <span className="l">{D.days[i][0]}</span>
                  </div>
                ))}
              </div>
              <div className="xck-special-note">Served with a 9-day streak · 100% goal-directed</div>
            </section>
            <section className="xck-menu">
              <h2>Soups du jour · Today</h2>
              {D.schedule.slice(1, 5).map((s) => (
                <div className="xck-dish" key={s.start + s.name}>
                  <span className="xck-dish-n">{s.name}</span>
                  <span className="xck-dots" />
                  <span className="xck-dish-v">{s.live ? "live" : s.end}</span>
                </div>
              ))}
              <div className="xck-menu-note">
                “The mornings you protected were the mornings that worked.”
              </div>
              <Link href={`${base}/calendar`} className="xck-menu-link">See the full week →</Link>
            </section>
          </div>
        </main>
      </div>
      <LabSwitcher />
    </div>
  );
}

/* ---------------- Brutalist — edge-to-edge structural grid ---------------- */
export function Brutalist2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/brutalist";
  return (
    <div className="xbr">
      <header className="xbr-top">
        <Link href={base} className="xbr-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><em>BLOCK 51</em></Link>
        <nav className="xbr-nav">
          {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
        </nav>
        <span className="xbr-live">{t.running ? "● LIVE" : "○ HELD"} {t.clock}</span>
      </header>
      <main className="xbr-main">
        <section className="xbr-band">
          <div className="xbr-band-l">
            <div className="xbr-cap">Now tracking — {D.project}</div>
            <div className="xbr-clock">{t.clock}</div>
          </div>
          <div className="xbr-band-m">
            <div className="xbr-task">{D.task}</div>
            <div className="xbr-btns">
              <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={14} /> : <Play size={14} />} {t.running ? "PAUSE" : "RESUME"}</button>
              <button className="s" type="button" onClick={t.stop}><Square size={11} /> STOP</button>
            </div>
          </div>
          <div className="xbr-band-r">
            <div><span>TODAY</span><b>{D.today}</b></div>
            <div><span>WEEK</span><b>42h 45m</b></div>
            <div><span>DIRECTED</span><b>100%</b></div>
          </div>
        </section>
        <section className="xbr-grid">
          <div className="xbr-cell xbr-cell--chart">
            <div className="xbr-cell-h"><span>HOURS / DAY</span><span>↑ 202%</span></div>
            <div className="xbr-bars">
              {D.hours.map((v, i) => (
                <div key={D.days[i]} className={`xbr-barcol ${i === 3 ? "is-peak" : ""} ${i === 6 ? "is-today" : ""}`}>
                  <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
                  <span className="l">{D.days[i]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="xbr-cell">
            <div className="xbr-cell-h"><span>WHERE IT WENT</span><span>ALL-TIME</span></div>
            {D.projects.map((p, i) => (
              <div className="xbr-row" key={p.name}>
                <span className="xbr-row-no">{String(i + 1).padStart(2, "0")}</span>
                <span className="xbr-row-n">{p.name}</span>
                <span className="xbr-row-v">{p.time}</span>
              </div>
            ))}
          </div>
          <div className="xbr-cell">
            <div className="xbr-cell-h"><span>TODAY / IN ORDER</span><span>{D.today}</span></div>
            {D.schedule.slice(1, 5).map((s) => (
              <div className="xbr-row" key={s.start + s.name}>
                <span className="xbr-row-t">{s.start}</span>
                <span className="xbr-row-n2">{s.name}</span>
                <span className={s.live ? "xbr-row-live" : "xbr-row-v"}>{s.live ? "LIVE" : s.end}</span>
              </div>
            ))}
          </div>
          <div className="xbr-cell xbr-cell--habits">
            <div className="xbr-cell-h"><span>HABITS / STREAKS</span><span>9D BEST</span></div>
            {D.habits.slice(0, 4).map((h) => (
              <div className="xbr-row" key={h.name}>
                <span className="xbr-row-n">{h.name}</span>
                <span className="xbr-row-v">{h.streak}d · {h.pct}%</span>
              </div>
            ))}
            <div className="xbr-big">100%<span>GOAL-DIRECTED · 6/10 ON TRACK</span></div>
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

/* ---------------- Liquid Chrome — floating orbs ---------------- */
export function Chrome2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/chrome";
  return (
    <div className="xch">
      <header className="xch-top">
        <Link href={base} className="xch-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><em>liquid chrome</em></Link>
        <nav className="xch-nav">
          {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
        </nav>
        <span className="xch-live"><i />{t.clock}</span>
      </header>
      <main className="xch-main">
        <h1 className="xch-title">Liquid <em>time.</em></h1>
        <div className="xch-stage">
          <section className="xch-chartblob">
            <div className="xch-cap">Week flow · 42h 45m ↑202%</div>
            <div className="xch-bars">
              {D.hours.map((v, i) => (
                <div key={D.days[i]} className={`xch-barcol ${i === 6 ? "is-today" : ""} ${i === 3 ? "is-peak" : ""}`}>
                  <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
                  <span className="l">{D.days[i][0]}</span>
                </div>
              ))}
            </div>
          </section>
          <div className="xch-orb">
            <span className="xch-orb-cap">Now tracking</span>
            <span className="xch-orb-clock">{t.clock}</span>
            <span className="xch-orb-pj">{D.project}</span>
            <span className="xch-orb-task">{D.task}</span>
          </div>
          <section className="xch-sideblob">
            <div className="xch-cap">Where it went</div>
            {D.projects.slice(0, 4).map((p) => (
              <div className="xch-prow" key={p.name}>
                <span className="xch-pn"><i style={{ background: p.color }} />{p.name}</span>
                <span className="xch-pv">{p.time}</span>
              </div>
            ))}
          </section>
        </div>
        <div className="xch-controls">
          <button className="xch-btn p" type="button" onClick={t.toggle}>{t.running ? <Pause size={14} /> : <Play size={14} />} {t.running ? "Pause" : "Resume"}</button>
          <button className="xch-btn s" type="button" onClick={t.stop}><Square size={11} /> Stop</button>
          <span className="xch-controls-meta">Today {D.today} · Streak 9 days · 100% directed</span>
        </div>
        <section className="xch-lower">
          <div className="xch-card xch-card--a">
            <div className="xch-cap">Habits &amp; streaks</div>
            {D.habits.slice(0, 4).map((h) => (
              <div className="xch-hrow" key={h.name}>
                <span className="xch-hn">{h.name}</span>
                <span className="xch-hcells">{h.cells.slice(-10).map((v, i) => <i key={i} style={{ background: v > 0 ? "#5b74b8" : "rgba(70,88,125,.18)", opacity: v > 0 ? 0.35 + v * 0.15 : 1 }} />)}</span>
                <span className="xch-hs"><b>{h.streak}d</b> · {h.pct}%</span>
              </div>
            ))}
          </div>
          <div className="xch-card xch-card--b">
            <div className="xch-cap">Today, in order</div>
            {D.schedule.slice(1, 5).map((s) => (
              <div className="xch-drow" key={s.start + s.name}>
                <span className="xch-dt">{s.start}</span>
                <i style={{ background: s.color }} />
                <span className="xch-dn">{s.name}</span>
                {s.live ? <span className="xch-dlive">live</span> : <span className="xch-de">{s.end}</span>}
              </div>
            ))}
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

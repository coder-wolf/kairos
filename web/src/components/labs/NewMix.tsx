"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play, Plus, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";
import { useState } from "react";

const MONO = "var(--font-geist-mono), monospace";

/* =====================================================================
   Field Notes — topographic expedition map
   ===================================================================== */
function TopoBg() {
  const rings = [
    { cx: 26, cy: 34, n: 8, rx: 12, ry: 9, rot: -18 },
    { cx: 74, cy: 26, n: 7, rx: 11, ry: 8, rot: 14 },
    { cx: 56, cy: 76, n: 7, rx: 16, ry: 10, rot: -8 },
    { cx: 12, cy: 84, n: 6, rx: 9, ry: 6, rot: 26 },
  ];
  return (
    <svg className="fn-topo" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      {rings.map((r, ri) =>
        Array.from({ length: r.n }, (_, i) => {
          const k = 1 + i * 0.42;
          return (
            <ellipse
              key={`${ri}-${i}`}
              cx={r.cx}
              cy={r.cy}
              rx={r.rx * k}
              ry={r.ry * k}
              transform={`rotate(${r.rot} ${r.cx} ${r.cy})`}
              fill="none"
              stroke="#4f6a56"
              strokeWidth="0.22"
              opacity={0.22 - i * 0.018}
            />
          );
        }),
      )}
    </svg>
  );
}

export function Fieldnotes() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/fieldnotes";
  const W = 720;
  const H = 248;
  const padX = 34;
  const padY = 34;
  const max = 10;
  const pts = D.hours.map((v, i) => ({
    x: padX + (i / (D.hours.length - 1)) * (W - padX * 2),
    y: padY + (1 - v / max) * (H - padY * 2),
  }));
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L ${pts[pts.length - 1].x} ${H - padY} L ${pts[0].x} ${H - padY} Z`;
  return (
    <div className="fn">
      <header className="fn-top">
        <Link prefetch={false} href={base} className="fn-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><span>Field Notes</span></Link>
        <nav className="fn-nav">
          <Link prefetch={false} href={base} className="is-on">Overview</Link>
          {["Timer", "Calendar", "Projects", "Goals", "Analytics", "History", "Settings"].map((n) => (
            <Link prefetch={false} key={n} href={`${base}/${n.toLowerCase()}`}>{n}</Link>
          ))}
        </nav>
        <div className="fn-top-r">
          <span className="fn-live"><i />{t.clock} · {D.project}</span>
          <span className="fn-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="fn-main">
        <div className="fn-head">
          <div>
            <div className="fn-kicker">Expedition 51 · {D.date} · Base camp: home desk</div>
            <h1>The week, <em>mapped.</em></h1>
          </div>
          <div className="fn-head-r">
            <div className="fn-coords"><span>LAT 51° 28′ N</span><span>LON 000° 00′ W</span></div>
            <Link prefetch={false} href={`${base}/projects`} className="fn-btn"><Plus size={12} /> New route</Link>
          </div>
        </div>

        <section className="fn-body">
          <div className="fn-map">
            <TopoBg />
            <div className="fn-map-h">
              <div>
                <div className="fn-cap">Elevation profile · hours gained per day</div>
                <div className="fn-map-total">42h 45m <b>↑ 202%</b></div>
              </div>
              <div className="fn-cap" style={{ textAlign: "right" }}>Route 51<br />7 days · 1 summit</div>
            </div>
            <div className="fn-chart">
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
                {[0.25, 0.5, 0.75].map((f) => (
                  <line key={f} x1={padX} x2={W - padX} y1={padY + f * (H - padY * 2)} y2={padY + f * (H - padY * 2)} stroke="rgba(32,53,44,.16)" strokeDasharray="3 6" />
                ))}
                <path d={area} fill="#d2623a" opacity=".18" />
                <path d={line} fill="none" stroke="#20352c" strokeWidth="2.2" strokeLinejoin="round" />
                {pts.map((p, i) => (
                  <g key={D.days[i]}>
                    {i === 3 && (
                      <>
                        <line x1={p.x} x2={p.x} y1={p.y} y2={H - padY} stroke="#d2623a" strokeDasharray="4 4" strokeWidth="1.4" />
                        <rect x={p.x - 60} y={p.y - 44} width="120" height="22" rx="11" fill="#20352c" />
                        <text x={p.x} y={p.y - 29} textAnchor="middle" fill="#f1ead9" fontSize="9" fontWeight="700" fontFamily={MONO}>SUMMIT · THU 8.1H</text>
                      </>
                    )}
                    <circle cx={p.x} cy={p.y} r={i === 3 ? 5.5 : 3.6} fill="#f1ead9" stroke={i === 3 ? "#d2623a" : "#20352c"} strokeWidth={i === 3 ? 3 : 2} />
                    <text x={p.x} y={H - 8} textAnchor="middle" fill={i === 3 ? "#b34c2a" : "#5a6f5b"} fontSize="9.5" fontWeight="700" fontFamily={MONO}>{D.days[i].toUpperCase()} · {D.hours[i]}h</text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="fn-map-foot">
              <span>Base camp <b>0h</b></span>
              <span>Highest point <b>Thu · 8h 06m</b></span>
              <span>Daily pace <b>6h 06m</b></span>
              <span>Gain <b>↑ 202%</b></span>
            </div>
          </div>

          <div className="fn-side">
            <section className="fn-camp">
              <div className="fn-camp-top">
                <span className="fn-camp-live"><i />Base camp · live</span>
                <span className="fn-camp-coord">N 51°28′ · E 000°00′</span>
              </div>
              <div className="fn-clock">{t.clock}</div>
              <div className="fn-pj">{D.project}</div>
              <div className="fn-task">{D.task}</div>
              <div className="fn-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
              </div>
              <div className="fn-camp-foot"><span>Today <b>{D.today}</b></span><span>Streak <b>9 days</b></span><span>Directed <b>100%</b></span></div>
            </section>

            <section className="fn-log">
              <div className="fn-card-h"><span className="fn-cap">Field log · today</span><Link prefetch={false} href={`${base}/calendar`}>Full route →</Link></div>
              <div className="fn-trail">
                {D.schedule.slice(1, 5).map((s) => (
                  <div className="fn-trow" key={s.start + s.name}>
                    <span className="fn-ttime">{s.start}</span>
                    <span className="fn-tdot" style={{ background: s.color }} />
                    <span className="fn-tname">{s.name}</span>
                    <span className="fn-tend">{s.live ? "ON TRAIL" : s.end}</span>
                  </div>
                ))}
              </div>
              <div className="fn-log-foot"><span>Elevation <b>49m</b> today</span><span>↑ 73% vs yesterday</span></div>
            </section>
          </div>
        </section>

        <section className="fn-lower">
          <div className="fn-panel">
            <div className="fn-card-h"><span className="fn-cap">Map legend · where it went</span><Link prefetch={false} href={`${base}/analytics`}>Analytics →</Link></div>
            {D.projects.slice(0, 4).map((p) => (
              <div className="fn-prow" key={p.name}>
                <span className="fn-pn"><i style={{ background: p.color }} />{p.name}</span>
                <span className="fn-pbar"><i style={{ width: `${p.pct}%`, background: p.color }} /></span>
                <span className="fn-pv">{p.time}</span>
              </div>
            ))}
          </div>
          <div className="fn-panel">
            <div className="fn-card-h"><span className="fn-cap">Waypoints · habits</span><Link prefetch={false} href={`${base}/goals`}>Goals →</Link></div>
            {D.habits.slice(0, 4).map((h) => (
              <div className="fn-hrow" key={h.name}>
                <span className="fn-hn">{h.name}</span>
                <span className="fn-hcells">{h.cells.slice(-10).map((v, i) => <i key={i} style={{ background: v > 0 ? "#d2623a" : "rgba(32,53,44,.14)", opacity: v > 0 ? 0.35 + v * 0.15 : 1 }} />)}</span>
                <span className="fn-hs"><b>{h.streak}d</b> · {h.pct}%</span>
              </div>
            ))}
          </div>
          <div className="fn-panel fn-panel--stats">
            <div className="fn-card-h"><span className="fn-cap">Conditions</span><span className="fn-cap">Clear</span></div>
            <div className="fn-statgrid">
              <div><span>Today</span><b>{D.today}</b></div>
              <div><span>Goal-directed</span><b>100%</b></div>
              <div><span>Best streak</span><b>9 days</b></div>
              <div><span>On track</span><b>6/10</b></div>
            </div>
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

/* =====================================================================
   Dayline — vertical chronology
   ===================================================================== */
export function Dayline() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/dayline";
  const nav = ["Home", "Timer", "Calendar", "Projects", "Goals", "Analytics", "History"];
  const events = D.schedule;
  return (
    <div className="dl">
      <aside className="dl-side">
        <Link prefetch={false} href={base} className="dl-brand"><img src="/brand/kairos-mark.png" alt="" /><div><b>KAIROS</b><span>Dayline</span></div></Link>
        <div className="dl-ws"><span className="dl-ws-ic">◐</span><div><b>Startup Work</b><span>Personal</span></div></div>
        <nav className="dl-nav">
          {nav.map((n, i) => (
            <Link prefetch={false} key={n} href={i === 0 ? base : `${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>
          ))}
          <Link prefetch={false} href={`${base}/settings`}>Settings</Link>
        </nav>
        <div className="dl-side-foot">
          <div className="dl-side-note">
            <span>This month</span>
            <b>152h 24m</b>
            <em>↑ 18% vs November</em>
          </div>
          <div className="dl-user"><span>{D.user.initials}</span><div><b>{D.user.name}</b><em>{D.user.email}</em></div></div>
        </div>
      </aside>

      <main className="dl-center">
        <header className="dl-head">
          <div>
            <div className="dl-kicker">Week 51 · Sunday, December 20</div>
            <h1>Good morning, <em>Alex.</em></h1>
          </div>
          <Link prefetch={false} href={`${base}/projects`} className="dl-new"><Plus size={13} /> New project</Link>
        </header>

        <section className="dl-day">
          <div className="dl-day-h">
            <div><b>Today</b><span>Sunday · 20 December</span></div>
            <span>{D.today} tracked · 5 entries</span>
          </div>
          <div className="dl-spine">
            {events.map((s, i) => (
              <div className={`dl-item ${s.live ? "is-live" : ""}`} key={s.start + s.name}>
                <div className="dl-time">{s.start}</div>
                <div className="dl-rail"><i style={{ background: s.color }} /><span /></div>
                <div className="dl-card">
                  <div className="dl-card-top">
                    <b>{s.name}</b>
                    {s.live ? <span className="dl-live"><i />in progress</span> : <span className="dl-dur">{s.end}</span>}
                  </div>
                  <div className="dl-card-meta"><span style={{ background: s.color }} />{s.project}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <aside className="dl-right">
        <section className="dl-timer">
          <div className="dl-timer-top"><span className="dl-timer-live"><i />Now tracking</span><span>AUTO-SAVED</span></div>
          <div className="dl-clock">{t.clock}</div>
          <div className="dl-pj"><i />{D.project}</div>
          <div className="dl-task">{D.task}</div>
          <div className="dl-btns">
            <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}</button>
            <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
          </div>
          <div className="dl-timer-facts"><span><em>Today</em><b>{D.today}</b></span><span><em>Directed</em><b>100%</b></span><span><em>Streak</em><b>9d</b></span></div>
        </section>

        <section className="dl-weekcard">
          <div className="dl-card-h"><span className="dl-cap">This week</span><Link prefetch={false} href={`${base}/analytics`}>Analytics →</Link></div>
          <div className="dl-week-total">42h 45m</div>
          <div className="dl-week-sub">↑ 202% vs last week · 6h 06m avg</div>
          <div className="dl-bars">
            {D.hours.map((v, i) => (
              <div key={D.days[i]} className={`dl-barcol ${i === 6 ? "is-today" : ""} ${i === 3 ? "is-peak" : ""}`}>
                <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
                <span className="l">{D.days[i][0]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="dl-habits">
          <div className="dl-card-h"><span className="dl-cap">Habits</span><Link prefetch={false} href={`${base}/goals`}>Goals →</Link></div>
          {D.habits.slice(0, 4).map((h) => (
            <div className="dl-hrow" key={h.name}>
              <span className="dl-hn">{h.name}</span>
              <span className="dl-hcells">{h.cells.slice(-10).map((v, i) => <i key={i} style={{ background: v > 0 ? "#6c5ce7" : "rgba(108,92,231,.14)", opacity: v > 0 ? 0.35 + v * 0.15 : 1 }} />)}</span>
              <span className="dl-hs">{h.streak}d</span>
            </div>
          ))}
        </section>
      </aside>
      <LabSwitcher />
    </div>
  );
}

/* =====================================================================
   Werkstatt — Bauhaus geometric grid
   ===================================================================== */
export function Werkstatt() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/werkstatt";
  const parts = t.clock.split(":");
  const colors = ["#121212", "#121212", "#121212", "#d93a26", "#121212", "#1c3fbf", "#1c3fbf"];
  const nav = ["Timer", "Calendar", "Projects", "Goals", "Analytics", "History", "Settings"];
  return (
    <div className="wk">
      <header className="wk-top">
        <Link prefetch={false} href={base} className="wk-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b></Link>
        <nav className="wk-nav"><Link prefetch={false} href={base} className="is-on">Overview</Link>{nav.map((n) => <Link prefetch={false} key={n} href={`${base}/${n.toLowerCase()}`}>{n}</Link>)}</nav>
        <div className="wk-top-r"><span className="wk-live">{t.running ? "● LIVE" : "○ HELD"} {t.clock}</span><span className="wk-av">{D.user.initials}</span></div>
      </header>

      <main className="wk-main">
        <div className="wk-head">
          <div><span className="wk-kicker">Werkstatt 51 · Functional time record</span><h1>Time is <em>material.</em></h1></div>
          <div className="wk-head-r"><span>Sunday · 20 Dec 2026</span><b>42h 45m accounted</b></div>
        </div>

        <section className="wk-grid">
          <div className="wk-timer">
            <div className="wk-timer-top"><span><i />NOW / LAUFEND</span><span>AUTO-SAVED</span></div>
            <div className="wk-numbers">
              {parts.map((p, i) => (
                <div key={i} className="wk-numline"><span className="wk-num">{p}</span><em>{["HRS", "MIN", "SEC"][i]}</em></div>
              ))}
            </div>
            <div className="wk-pj">{D.project}</div>
            <div className="wk-task">{D.task}</div>
            <div className="wk-btns">
              <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={14} /> : <Play size={14} />} {t.running ? "PAUSE" : "RESUME"}</button>
              <button className="s" type="button" onClick={t.stop}><Square size={11} /> STOP</button>
            </div>
            <div className="wk-timer-foot"><span>Started 15:00</span><span>26% of block</span></div>
          </div>

          <div className="wk-week">
            <div className="wk-block-h"><span>WOCHE 51 · HOURS</span><span>↑ 202% VS LAST WEEK</span></div>
            <div className="wk-bars">
              {D.hours.map((v, i) => (
                <div key={D.days[i]} className="wk-barcol">
                  <span className="v">{v}h</span>
                  <span className="b" style={{ height: `${(v / 10) * 100}%`, background: colors[i] }} />
                  <span className="l">{D.days[i]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="wk-projects">
            <div className="wk-block-h"><span>WO · WHERE IT WENT</span><span>ALL-TIME</span></div>
            {D.projects.map((p, i) => (
              <div className="wk-prow" key={p.name}>
                <span className="wk-swatch" style={{ background: ["#f1ead9", "#f0c42c", "#36c1b4", "#e06a52", "#a99be8"][i] }} />
                <span className="wk-pn">{p.name}</span>
                <span className="wk-pv">{p.time}</span>
              </div>
            ))}
          </div>

          <div className="wk-today">
            <div className="wk-block-h wk-block-h--dark"><span>HEUTE · IN ORDER</span><span>{D.today}</span></div>
            {D.schedule.slice(1, 5).map((s) => (
              <div className="wk-trow" key={s.start + s.name}>
                <span className="wk-tt">{s.start}</span>
                <span className="wk-tn">{s.name}</span>
                <span className="wk-te">{s.live ? "LIVE" : s.end}</span>
              </div>
            ))}
          </div>

          <div className="wk-stat wk-stat--blue">
            <b>100%</b>
            <span>GOAL-DIRECTED</span>
            <em>6/10 on track · 42h 45m directed</em>
          </div>
          <div className="wk-stat wk-stat--yellow">
            <b>9</b>
            <span>DAY STREAK</span>
            <em>Move the startup forward</em>
          </div>
          <div className="wk-stat wk-stat--ink">
            <b>{D.today}</b>
            <span>TODAY</span>
            <em>↑ 73% vs yesterday</em>
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

/* =====================================================================
   Planner — 7-column week board with bottom timer dock
   ===================================================================== */
export function Planner() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/planner";
  const [week, setWeek] = useState(0);
  const totals = ["5h 10m", "6h 20m", "5h 30m", "8h 06m", "6h 00m", "3h 45m", "4h 49m"];
  const weekLabel = week === 0 ? "Dec 14 – 20, 2026" : "Dec 7 – 13, 2026";
  return (
    <div className="pln">
      <header className="pln-top">
        <Link prefetch={false} href={base} className="pln-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><span>Planner</span></Link>
        <div className="pln-weeknav">
          <button type="button" aria-label="Previous week" onClick={() => setWeek((w) => (w === 0 ? 1 : 0))}><ChevronLeft size={14} /></button>
          <b>{weekLabel}</b>
          <button type="button" aria-label="Next week" onClick={() => setWeek((w) => (w === 0 ? 1 : 0))}><ChevronRight size={14} /></button>
          <button type="button" className="pln-today-btn" onClick={() => setWeek(0)}>Today</button>
        </div>
        <nav className="pln-nav">
          <Link prefetch={false} href={base} className="is-on">Overview</Link>
          {["Timer", "Calendar", "Projects", "Goals", "Analytics", "History", "Settings"].map((n) => (
            <Link prefetch={false} key={n} href={`${base}/${n.toLowerCase()}`}>{n}</Link>
          ))}
        </nav>
        <div className="pln-top-r">
          <span className="pln-livepill"><i />{t.clock} · {D.project}</span>
          <span className="pln-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="pln-main">
        <div className="pln-head">
          <div>
            <div className="pln-kicker">Week 51 · Shape it by hand</div>
            <h1>Shape the week.</h1>
          </div>
          <div className="pln-head-stats">
            <div><span>Today</span><b>{D.today}</b></div>
            <div><span>This week</span><b>42h 45m</b></div>
            <div><span>Goal-directed</span><b>100%</b></div>
            <div><span>Streak</span><b>9 days</b></div>
          </div>
        </div>

        <section className="pln-week">
          {D.days.map((d, di) => (
            <div className={`pln-day ${di === 6 ? "is-today" : ""}`} key={d}>
              <div className="pln-day-h">
                <div><b>{d}</b><span>{14 + di} Dec</span></div>
                <em>{totals[di]}</em>
              </div>
              <div className="pln-events">
                {D.weekEvents.filter((e) => e.day === di).map((e) => (
                  <div key={e.title + e.start} className={`pln-ev pln-ev--${e.color} ${e.live ? "is-live" : ""}`}>
                    <b>{e.title}</b>
                    <span>{e.project}</span>
                    <em>{String(Math.floor(e.start)).padStart(2, "0")}:{Math.round((e.start % 1) * 60).toString().padStart(2, "0")}{e.live ? " — now" : ""}</em>
                  </div>
                ))}
              </div>
              <button className="pln-add" type="button"><Plus size={11} /> Add block</button>
            </div>
          ))}
        </section>

        <section className="pln-dock">
          <div className="pln-dock-l">
            <span className="pln-dock-k"><i />Now tracking</span>
            <div className="pln-dock-clock">{t.clock}</div>
          </div>
          <div className="pln-dock-m"><b>{D.project}</b><span>{D.task} · started 15:00</span></div>
          <div className="pln-dock-r">
            <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={14} /> : <Play size={14} />} {t.running ? "Pause" : "Resume"}</button>
            <button className="s" type="button" onClick={t.stop}><Square size={11} /> Stop</button>
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

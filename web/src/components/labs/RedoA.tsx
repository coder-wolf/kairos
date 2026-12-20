"use client";

import Link from "next/link";
import { Pause, Play, Plus, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const NAV = ["Timer", "Calendar", "Projects", "Goals", "Analytics", "History"];

/* ---------------- Botanical — greenhouse arch layout ---------------- */
export function Botanical2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/botanical";
  const pts = D.hours.map((v, i) => ({ x: 20 + i * 118, y: 150 - v * 13 }));
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  return (
    <div className="xbo">
      <aside className="xbo-side">
        <Link href={base} className="xbo-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><span>Greenhouse</span></Link>
        <nav className="xbo-nav">
          {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
          <Link href={`${base}/settings`}>Settings</Link>
        </nav>
        <div className="xbo-side-foot">
          <span className="xbo-live"><i />{t.clock}</span>
          <span className="xbo-av">{D.user.initials}</span>
        </div>
      </aside>
      <main className="xbo-main">
        <header className="xbo-head">
          <div>
            <div className="xbo-kicker">Week 51 · Glasshouse records</div>
            <h1>Grown, <em>hour by hour.</em></h1>
          </div>
          <p className="xbo-deck">Nothing here is forced. The mornings were protected, the deep work rooted, and the week — slowly — came into leaf.</p>
        </header>
        <div className="xbo-grid">
          <section className="xbo-arch">
            <svg className="xbo-leaves" viewBox="0 0 200 120" aria-hidden>
              <path d="M20 110 C10 70 30 40 58 30 C56 66 44 92 20 110Z" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M58 30 C80 18 104 26 112 48 C88 56 66 50 58 30Z" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M180 110 C190 74 172 46 146 34 C148 68 158 94 180 110Z" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            <div className="xbo-arch-lab"><i />Now in the glasshouse</div>
            <div className="xbo-clock">{t.clock}</div>
            <div className="xbo-pj">{D.project}</div>
            <div className="xbo-task">{D.task}</div>
            <div className="xbo-btns">
              <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}</button>
              <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
            </div>
            <div className="xbo-facts"><span>Today <b>{D.today}</b></span><span>Week <b>42h 45m</b></span><span>Streak <b>9 days</b></span></div>
          </section>
          <div className="xbo-right">
            <section className="xbo-chart">
              <div className="xbo-card-h"><span className="xbo-h3">Growth, by day</span><span className="xbo-cap">42h 45m · ↑ 202%</span></div>
              <svg viewBox="0 0 640 170" preserveAspectRatio="none" aria-hidden>
                <path d={`${line} L 614 160 L 20 160 Z`} fill="currentColor" opacity=".12" />
                <path d={line} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
                {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={i === 3 ? 5 : 3.5} fill="#fbfcf6" stroke="currentColor" strokeWidth="2" />)}
              </svg>
              <div className="xbo-days">{D.days.map((d, i) => <span key={d} className={i === 6 ? "on" : ""}>{d} · {D.hours[i]}h</span>)}</div>
            </section>
            <section className="xbo-habits">
              <div className="xbo-card-h"><span className="xbo-h3">Plantings &amp; streaks</span><Link className="xbo-link" href={`${base}/goals`}>Goals →</Link></div>
              {D.habits.slice(0, 4).map((h) => (
                <div className="xbo-hrow" key={h.name}>
                  <span className="xbo-hn">{h.name}</span>
                  <span className="xbo-hcells">{h.cells.slice(-10).map((v, i) => <i key={i} style={{ background: v > 0 ? h.color : "rgba(46,74,52,.12)", opacity: v > 0 ? 0.35 + v * 0.15 : 1 }} />)}</span>
                  <span className="xbo-hs"><b>{h.streak}d</b> · {h.pct}%</span>
                </div>
              ))}
            </section>
          </div>
        </div>
        <section className="xbo-strip">
          <div className="xbo-strip-h"><span className="xbo-h3">Where it grew</span><span className="xbo-cap">All-time share</span></div>
          <div className="xbo-projrow">
            {D.projects.map((p) => (
              <div className="xbo-proj" key={p.name}>
                <span className="xbo-proj-n"><i style={{ background: p.color }} />{p.name}</span>
                <span className="xbo-proj-v">{p.time}</span>
                <span className="xbo-proj-bar"><i style={{ width: `${p.pct}%`, background: p.color }} /></span>
              </div>
            ))}
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

/* ---------------- Atomic 1955 — poster + dial clock ---------------- */
export function Midcentury2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/midcentury";
  const angle = -90 + Math.min(270, (t.seconds % 7200) / 7200 * 270);
  return (
    <div className="xat">
      <header className="xat-poster">
        <svg className="xat-burst" viewBox="0 0 100 100" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <line key={i} x1="50" y1="50" x2={50 + Math.cos(a) * (i % 2 ? 24 : 42)} y2={50 + Math.sin(a) * (i % 2 ? 24 : 42)} stroke="currentColor" strokeWidth={i % 2 ? 2.4 : 3.4} strokeLinecap="round" />; })}
          <circle cx="50" cy="50" r="6" fill="currentColor" />
        </svg>
        <div className="xat-poster-l">
          <Link href={base} className="xat-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b></Link>
          <div className="xat-kicker">Atomic timekeeping · Week 51 · Est. 1955</div>
        </div>
        <h1>Right on <em>time.</em></h1>
        <nav className="xat-nav">
          {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
        </nav>
      </header>

      <main className="xat-main">
        <section className="xat-mid">
          <div className="xat-copy">
            <div className="xat-cap">This week, accounted</div>
            <div className="xat-total">42h 45m</div>
            <p>↑ 202% versus last week — the future is on schedule. One hundred percent of tracked time went toward active goals.</p>
            <Link href={`${base}/analytics`} className="xat-link">Open the analytics →</Link>
          </div>
          <div className="xat-dial-wrap">
            <svg className="xat-dial" viewBox="0 0 220 220" aria-hidden>
              <circle cx="110" cy="110" r="96" fill="none" stroke="currentColor" strokeOpacity=".16" strokeWidth="10" />
              <circle cx="110" cy="110" r="96" fill="none" stroke="#d99a26" strokeWidth="10" strokeLinecap="round" strokeDasharray="603 603" strokeDashoffset={603 - (603 * 0.26)} transform="rotate(-90 110 110)" />
              {Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6 - Math.PI / 2; return <line key={i} x1={110 + Math.cos(a) * 78} y1={110 + Math.sin(a) * 78} x2={110 + Math.cos(a) * 86} y2={110 + Math.sin(a) * 86} stroke="currentColor" strokeOpacity=".5" strokeWidth="2.4" />; })}
              <line x1="110" y1="110" x2={110 + Math.cos((angle * Math.PI) / 180) * 68} y2={110 + Math.sin((angle * Math.PI) / 180) * 68} stroke="#22302e" strokeWidth="4" strokeLinecap="round" />
              <circle cx="110" cy="110" r="7" fill="#22302e" />
            </svg>
            <div className="xat-dial-time">{t.clock}</div>
            <div className="xat-dial-pj">{D.project}</div>
            <div className="xat-btns">
              <button className="is-p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}</button>
              <button className="is-s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
            </div>
          </div>
          <div className="xat-facts">
            <div><span>Today</span><b>{D.today}</b></div>
            <div><span>Goal-directed</span><b>100%</b></div>
            <div><span>Best streak</span><b>9 days</b></div>
            <div><Link href={`${base}/projects`} className="xat-link">New project →</Link></div>
          </div>
        </section>

        <section className="xat-ribbon">
          {D.hours.map((v, i) => (
            <div key={D.days[i]} className={`xat-col ${i === 3 ? "is-peak" : ""} ${i === 6 ? "is-today" : ""}`}>
              <span className="v">{v}h</span>
              <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
              <span className="l">{D.days[i]}</span>
            </div>
          ))}
        </section>

        <section className="xat-lower">
          <div className="xat-panel">
            <div className="xat-h3">Where it went</div>
            {D.projects.map((p) => (
              <div className="xat-prow" key={p.name}>
                <span className="xat-pn"><i style={{ background: p.color }} />{p.name}</span>
                <span className="xat-pbar"><i style={{ width: `${p.pct}%`, background: p.color }} /></span>
                <span className="xat-pv">{p.time}</span>
              </div>
            ))}
          </div>
          <div className="xat-panel">
            <div className="xat-h3">Today, in order</div>
            {D.schedule.slice(1, 5).map((s) => (
              <div className="xat-drow" key={s.start + s.name}>
                <span className="xat-dt">{s.start}</span><i style={{ background: s.color }} />
                <span className="xat-dn">{s.name}</span>
                {s.live ? <span className="xat-dlive">live</span> : <span className="xat-de">{s.end}</span>}
              </div>
            ))}
          </div>
          <div className="xat-panel">
            <div className="xat-h3">Habits</div>
            {D.habits.slice(0, 4).map((h) => (
              <div className="xat-hrow" key={h.name}>
                <span className="xat-hn">{h.name}</span>
                <span className="xat-hs"><b>{h.streak}d</b> · {h.pct}%</span>
              </div>
            ))}
          </div>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

/* ---------------- Noir — evidence board + transcript ---------------- */
export function Noir2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/noir";
  return (
    <div className="xno">
      <header className="xno-top">
        <Link href={base} className="xno-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><span>Case File №51</span></Link>
        <nav className="xno-nav">
          {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
        </nav>
        <span className="xno-stamp">CONFIDENTIAL</span>
      </header>
      <main className="xno-main">
        <div className="xno-head">
          <div className="xno-kicker">Statement of hours · Week 51 · Sunday</div>
          <h1>The evidence <em>doesn’t lie.</em></h1>
        </div>
        <div className="xno-grid">
          <div className="xno-board">
            <svg className="xno-string" viewBox="0 0 600 520" preserveAspectRatio="none" aria-hidden>
              <polyline points="60,40 250,120 420,70 540,180 300,300 120,260" fill="none" stroke="#c8402e" strokeWidth="2" opacity=".75" />
              {[[60, 40], [250, 120], [420, 70], [540, 180], [300, 300], [120, 260]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill="#c8402e" />)}
            </svg>
            <section className="xno-photo xno-photo--a">
              <span className="xno-pin" />
              <div className="xno-photo-cap">Exhibit A · Live session</div>
              <div className="xno-clock">{t.clock}</div>
              <div className="xno-pj">{D.project} — {D.task}</div>
              <div className="xno-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
              </div>
            </section>
            <section className="xno-photo xno-photo--b">
              <span className="xno-pin" />
              <div className="xno-photo-cap">Exhibit B · The week, in hours</div>
              <div className="xno-bigrows">
                {D.hours.map((v, i) => (
                  <div className="xno-brow" key={D.days[i]}>
                    <span>{D.days[i]}</span>
                    <span className="xno-btrack"><i style={{ width: `${(v / 10) * 100}%`, background: i === 3 ? "#c8402e" : "#e8e3d5" }} /></span>
                    <span>{v}h</span>
                  </div>
                ))}
              </div>
            </section>
            <section className="xno-photo xno-photo--c">
              <span className="xno-pin" />
              <div className="xno-photo-cap">Exhibit C · Motive</div>
              <div className="xno-verdict">100% goal-directed.</div>
              <p>42h 45m toward active goals. No stray hours. No alibi needed.</p>
            </section>
          </div>
          <aside className="xno-transcript">
            <div className="xno-tr-h">Transcript · Today, in order</div>
            {D.schedule.map((s) => (
              <div className="xno-tr-row" key={s.start + s.name}>
                <span className="xno-tr-t">{s.start}</span>
                <span className="xno-tr-b"><b>{s.name}</b><em>{s.project}</em></span>
                {s.live ? <span className="xno-tr-live">ON RECORD</span> : <span className="xno-tr-e">{s.end}</span>}
              </div>
            ))}
            <div className="xno-tr-foot">
              <span>Recorded <b>{D.today}</b> today</span>
              <Link href={`${base}/history`}>Open the archive →</Link>
            </div>
          </aside>
        </div>
      </main>
      <LabSwitcher />
    </div>
  );
}

/* ---------------- Blueprint — drawing sheet + title block ---------------- */
export function Blueprint2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/blueprint";
  const pts = D.hours.map((v, i) => ({ x: 34 + i * 98, y: 140 - v * 11 }));
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  return (
    <div className="xbp">
      <header className="xbp-top">
        <Link href={base} className="xbp-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><span>DWG K-51 · REV C</span></Link>
        <nav className="xbp-nav">
          {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
        </nav>
        <span className="xbp-scale">SCALE 1:1 · SHEET 01/01</span>
      </header>
      <main className="xbp-main">
        <div className="xbp-sheet">
          <div className="xbp-elev">
            <div className="xbp-note xbp-note--a">ELEVATION A–A · HOURS PER DAY</div>
            <svg viewBox="0 0 660 190" preserveAspectRatio="none" aria-hidden>
              <line x1={pts[3].x} y1="18" x2={pts[3].x} y2="150" stroke="#ffe27a" strokeWidth="1.2" strokeDasharray="5 4" />
              <line x1={pts[3].x - 26} y1="14" x2={pts[3].x + 26} y2="14" stroke="#ffe27a" strokeWidth="1.4" />
              <path d={line} fill="none" stroke="#eaf2ff" strokeWidth="2" strokeLinejoin="round" />
              {pts.map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r={i === 3 ? 5 : 3.4} fill="#1d4f9c" stroke="#eaf2ff" strokeWidth="1.8" />
                  <text x={p.x} y={p.y - 10} textAnchor="middle" fill={i === 3 ? "#ffe27a" : "#bcd8ff"} fontSize="10" fontWeight="700" fontFamily="var(--font-geist-mono), monospace">{D.hours[i]}h</text>
                  <text x={p.x} y="178" textAnchor="middle" fill="#9dbfe9" fontSize="9" fontFamily="var(--font-geist-mono), monospace">{D.days[i].toUpperCase()}</text>
                </g>
              ))}
              <text x={pts[3].x} y="10" textAnchor="middle" fill="#ffe27a" fontSize="9" fontWeight="700" fontFamily="var(--font-geist-mono), monospace">8.1h MAX</text>
            </svg>
            <div className="xbp-dim">TOTAL 42h 45m · AVG 6h 06m / DAY · TOLERANCE ±0h</div>
          </div>

          <div className="xbp-side">
            <section className="xbp-gauge">
              <svg viewBox="0 0 240 150" aria-hidden>
                <path d="M20 140 A100 100 0 0 1 220 140" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="3" strokeDasharray="4 5" />
                <path d="M20 140 A100 100 0 0 1 220 140" fill="none" stroke="#ffe27a" strokeWidth="3.4" strokeDasharray="314" strokeDashoffset={314 - (314 * 0.26)} strokeLinecap="round" transform="rotate(180 120 140)" style={{ transformOrigin: "120px 140px" }} />
                <line x1="120" y1="140" x2={120 + Math.cos(Math.PI * (1 - 0.26)) * 74} y2={140 - Math.sin(Math.PI * (1 - 0.26)) * 74} stroke="#ffe27a" strokeWidth="3.4" strokeLinecap="round" />
                <circle cx="120" cy="140" r="6" fill="#ffe27a" />
                <text x="24" y="150" fill="#9dbfe9" fontSize="9" fontFamily="var(--font-geist-mono), monospace">0h</text>
                <text x="200" y="150" fill="#9dbfe9" fontSize="9" fontFamily="var(--font-geist-mono), monospace">2h</text>
              </svg>
              <div className="xbp-gauge-time">{t.clock}</div>
              <div className="xbp-gauge-pj">{D.project} — {D.task}</div>
              <div className="xbp-btns">
                <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}</button>
                <button className="s" type="button" onClick={t.stop}><Square size={9} /> Stop</button>
              </div>
            </section>
            <section className="xbp-parts">
              <div className="xbp-note">PARTS LIST · WHERE IT WENT</div>
              {D.projects.map((p, i) => (
                <div className="xbp-part-row" key={p.name}>
                  <span>P-{i + 1}</span><span className="xbp-part-n">{p.name}</span><span className="xbp-part-qty">×1</span><span className="xbp-part-v">{p.time}</span>
                </div>
              ))}
            </section>
          </div>

          <div className="xbp-titleblock">
            <table>
              <tbody>
                <tr><td>PROJECT</td><td>KAIROS WEB APP</td><td>DATE</td><td>20 DEC 2026</td></tr>
                <tr><td>DRAWING</td><td>THE WEEK, ELEVATION</td><td>DWG NO.</td><td>K-51-A</td></tr>
                <tr><td>DRAWN</td><td>ALEX RIVERA</td><td>SCALE</td><td>1:1 · SHEET 01/01</td></tr>
                <tr><td>CHECKED</td><td>GOALS · 100% DIRECTED</td><td>REV.</td><td>C — FINAL</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <LabSwitcher />
    </div>
  );
}

/* ---------------- Deco Liner — symmetrical first-class ---------------- */
export function Deco2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/deco";
  return (
    <div className="xdc">
      <header className="xdc-top">
        <Link href={base} className="xdc-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b></Link>
        <div className="xdc-topmid">✦ First Class · Week 51 ✦</div>
        <span className="xdc-live"><i />{t.clock}</span>
      </header>
      <main className="xdc-main">
        <svg className="xdc-fan" viewBox="0 0 160 84" aria-hidden>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const a = Math.PI - (i * Math.PI) / 8; return <line key={i} x1="80" y1="82" x2={80 + Math.cos(a) * 74} y2={82 - Math.sin(a) * 74} stroke="currentColor" strokeWidth="1.6" />; })}
          <path d="M6 82 A74 74 0 0 1 154 82" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M22 82 A58 58 0 0 1 138 82" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M38 82 A42 42 0 0 1 122 82" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <h1 className="xdc-title">Bon voyage, <em>hours.</em></h1>
        <nav className="xdc-nav">
          {NAV.map((n, i) => <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
        </nav>

        <section className="xdc-center">
          <div className="xdc-side-card xdc-side-card--l">
            <div className="xdc-cap">Port side · Where it went</div>
            {D.projects.slice(0, 4).map((p) => (
              <div className="xdc-prow" key={p.name}>
                <span className="xdc-pn">{p.name}</span>
                <span className="xdc-pbar"><i style={{ width: `${p.pct}%` }} /></span>
                <span className="xdc-pv">{p.time}</span>
              </div>
            ))}
          </div>
          <div className="xdc-timer">
            <div className="xdc-timer-cap">Now sailing · {D.project}</div>
            <div className="xdc-clock">{t.clock}</div>
            <div className="xdc-task">{D.task}</div>
            <div className="xdc-btns">
              <button className="p" type="button" onClick={t.toggle}>{t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}</button>
              <button className="s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
            </div>
            <div className="xdc-facts"><span>{D.today} today</span><span>42h 45m week</span><span>9 day streak</span></div>
          </div>
          <div className="xdc-side-card xdc-side-card--r">
            <div className="xdc-cap">Starboard · Today in order</div>
            {D.schedule.slice(1, 5).map((s) => (
              <div className="xdc-drow" key={s.start + s.name}>
                <span className="xdc-dt">{s.start}</span>
                <span className="xdc-dn">{s.name}</span>
                {s.live ? <span className="xdc-dlive">live</span> : <span className="xdc-de">{s.end}</span>}
              </div>
            ))}
          </div>
        </section>

        <section className="xdc-strip">
          <div className="xdc-strip-h"><span>Decks · Hours by day</span><span>42h 45m · ↑ 202%</span></div>
          <div className="xdc-bars">
            {D.hours.map((v, i) => (
              <div key={D.days[i]} className={`xdc-barcol ${i === 6 ? "is-today" : ""} ${i === 3 ? "is-peak" : ""}`}>
                <span className="v">{v}h</span>
                <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
                <span className="l">{D.days[i]}</span>
              </div>
            ))}
          </div>
        </section>
        <footer className="xdc-foot">
          <span>◆ Kairos Line · Week 51 ◆</span>
          <span>Sailings daily · On time · 100% goal-directed</span>
          <span>◆ Est. for focus ◆</span>
        </footer>
      </main>
      <LabSwitcher />
    </div>
  );
}

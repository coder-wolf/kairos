"use client";

import Link from "next/link";
import { Pause, Play, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const NAV = ["Timer", "Calendar", "Projects", "Goals", "Analytics", "History"];

/* Noir — evidence board + transcript */
export function Noir2() {
  const t = useLabTimer(D.timerStart);
  const base = "/labs/noir";
  return (
    <div className="xno">
      <header className="xno-top">
        <Link prefetch={false} href={base} className="xno-brand"><img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><span>Case File №51</span></Link>
        <nav className="xno-nav">
          {NAV.map((n, i) => <Link prefetch={false} key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>)}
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
              <Link prefetch={false} href={`${base}/history`}>Open the archive →</Link>
            </div>
          </aside>
        </div>
      </main>
      <LabSwitcher />
    </div>
  );
}

"use client";

import Link from "next/link";
import { Pause, Play, Plus, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

export type NTSlug =
  | "botanical"
  | "midcentury"
  | "noir"
  | "blueprint"
  | "deco"
  | "railway"
  | "zen"
  | "chalk"
  | "brutalist"
  | "chrome";

const HEADLINES: Record<NTSlug, { kicker: string; title: React.ReactNode }> = {
  botanical: { kicker: "Greenhouse · Week 51 · Things, growing", title: <>Grown, <em>hour by hour.</em></> },
  midcentury: { kicker: "Atomic 1955 · Week 51 · Right on schedule", title: <>Right on time, <em>since 1955.</em></> },
  noir: { kicker: "Case file №51 · The evidence", title: <>The evidence <em>doesn’t lie.</em></> },
  blueprint: { kicker: "Drawing K-51 · Scale 1:1 · Rev. C", title: <>The week, <em>to scale.</em></> },
  deco: { kicker: "First class · Week 51 · Bon voyage", title: <>Bon voyage, <em>hours.</em></> },
  railway: { kicker: "Departures · Platform One · Week 51", title: <>Mind the <em>minutes.</em></> },
  zen: { kicker: "Week 51 · A quiet record", title: <>A quiet week, <em>recorded.</em></> },
  chalk: { kicker: "Plat du jour · Week 51 · Served all day", title: <>Today’s menu <em>of hours.</em></> },
  brutalist: { kicker: "Block 51 · Structural record", title: <>Hours. <em>Zero decoration.</em></> },
  chrome: { kicker: "Liquid chrome · Week 51 · Polished", title: <>Liquid <em>time.</em></> },
};

const NAV = ["Timer", "Calendar", "Projects", "Goals", "Analytics", "History"];

function Starburst() {
  return (
    <svg className="nt-motif nt-motif--burst" viewBox="0 0 100 100" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const x2 = 50 + Math.cos(a) * (i % 2 ? 26 : 44);
        const y2 = 50 + Math.sin(a) * (i % 2 ? 26 : 44);
        return <line key={i} x1="50" y1="50" x2={x2} y2={y2} stroke="currentColor" strokeWidth={i % 2 ? 2.4 : 3.4} strokeLinecap="round" />;
      })}
      <circle cx="50" cy="50" r="6" fill="currentColor" />
    </svg>
  );
}

function DecoFan() {
  return (
    <svg className="nt-motif nt-motif--fan" viewBox="0 0 120 64" aria-hidden>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = Math.PI - (i * Math.PI) / 6;
        return <line key={i} x1="60" y1="62" x2={60 + Math.cos(a) * 56} y2={62 - Math.sin(a) * 56} stroke="currentColor" strokeWidth="2" />;
      })}
      <path d="M6 62 A54 54 0 0 1 114 62" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M20 62 A40 40 0 0 1 100 62" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M34 62 A26 26 0 0 1 86 62" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function Enso() {
  return (
    <svg className="nt-motif nt-motif--enso" viewBox="0 0 100 100" aria-hidden>
      <path d="M72 22 A38 38 0 1 0 84 58" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

function SunArcs() {
  return (
    <svg className="nt-motif nt-motif--sun" viewBox="0 0 120 70" aria-hidden>
      {[14, 26, 38, 50].map((r) => <path key={r} d={`M ${60 - r} 68 A ${r} ${r} 0 0 1 ${60 + r} 68`} fill="none" stroke="currentColor" strokeWidth="2" />)}
      <line x1="6" y1="68" x2="114" y2="68" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function Motif({ slug }: { slug: NTSlug }) {
  if (slug === "midcentury") return <Starburst />;
  if (slug === "deco") return <DecoFan />;
  if (slug === "zen") return <Enso />;
  if (slug === "botanical") return <SunArcs />;
  return null;
}

export default function NewTheme({ slug }: { slug: NTSlug }) {
  const t = useLabTimer(D.timerStart);
  const head = HEADLINES[slug];
  const base = `/labs/${slug}`;
  return (
    <div className={`nt nt-${slug}`}>
      <header className="nt-top">
        <Link href={base} className="nt-brand">
          <img src="/brand/kairos-mark.png" alt="" />
          <b>KAIROS</b>
          <span>{slug === "botanical" ? "Greenhouse" : slug === "midcentury" ? "Atomic 1955" : slug === "noir" ? "Case File №51" : slug === "blueprint" ? "Drawing K-51" : slug === "deco" ? "First Class" : slug === "railway" ? "Platform One" : slug === "zen" ? "Kyoto Ink" : slug === "chalk" ? "Café Chalkboard" : slug === "brutalist" ? "Block 51" : "Liquid Chrome"}</span>
        </Link>
        <nav className="nt-nav">
          {NAV.map((n, i) => (
            <Link key={n} href={`${base}/${n.toLowerCase()}`} className={i === 0 ? "is-on" : ""}>{n}</Link>
          ))}
        </nav>
        <div className="nt-top-r">
          <span className="nt-live"><i />{t.clock} · {D.project}</span>
          <span className="nt-av">{D.user.initials}</span>
        </div>
      </header>

      <main className="nt-main">
        <div className="nt-head">
          <div>
            <div className="nt-kicker">{head.kicker}</div>
            <h1>{head.title}</h1>
          </div>
          <div className="nt-head-r">
            <span className="nt-date">{D.date} · Week 51</span>
            <Link href={`${base}/projects`} className="nt-btn"><Plus size={12} /> New project</Link>
          </div>
        </div>

        <section className="nt-hero">
          <div className="nt-timer">
            <Motif slug={slug} />
            <div className="nt-timer-top">
              <span className="nt-live-lab"><i />Now tracking</span>
              <span className="nt-cap">Auto-saved</span>
            </div>
            <div className="nt-clock">{t.clock}</div>
            <div className="nt-pj"><i />{D.project}</div>
            <div className="nt-task">{D.task} · started 15:00</div>
            <div className="nt-btns">
              <button className="nt-btn-primary" type="button" onClick={t.toggle}>
                {t.running ? <Pause size={13} /> : <Play size={13} />} {t.running ? "Pause" : "Resume"}
              </button>
              <button className="nt-btn-ghost" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
            </div>
            <div className="nt-facts">
              <span>Today <b>{D.today}</b></span>
              <span>Week <b>42h 45m</b></span>
              <span>Directed <b>100%</b></span>
              <span>Streak <b>9 days</b></span>
            </div>
          </div>

          <div className="nt-chart">
            <div className="nt-chart-h">
              <div>
                <div className="nt-cap">This week, accounted</div>
                <div className="nt-chart-total">42h 45m <b>↑ 202%</b></div>
              </div>
              <div className="nt-cap" style={{ textAlign: "right" }}>Mon — Sun<br />Avg 6h 06m</div>
            </div>
            <div className="nt-bars">
              {D.hours.map((v, i) => (
                <div key={D.days[i]} className={`nt-barcol ${i === 6 ? "is-today" : ""} ${i === 3 ? "is-peak" : ""}`}>
                  <span className="v">{v}h</span>
                  <span className="b" style={{ height: `${(v / 10) * 100}%` }} />
                  <span className="l">{D.days[i]}</span>
                </div>
              ))}
            </div>
            <div className="nt-chart-foot">
              <span>Peak <b>Thu · 8h 06m</b></span>
              <span>Goal-directed <b>100%</b></span>
              <Link href={`${base}/analytics`}>Analytics →</Link>
            </div>
          </div>
        </section>

        <section className="nt-lower">
          <article className="nt-panel">
            <div className="nt-panel-h"><span className="nt-h3">Where it went</span><span className="nt-cap">All-time share</span></div>
            {D.projects.map((p, i) => (
              <div className="nt-proj-row" key={p.name}>
                <span className="nt-proj-no">0{i + 1}</span>
                <span className="nt-proj-n"><i style={{ background: p.color }} />{p.name}</span>
                <span className="nt-proj-v">{p.time}</span>
                <span className="nt-proj-bar"><i style={{ width: `${p.pct}%`, background: p.color }} /></span>
              </div>
            ))}
          </article>

          <article className="nt-panel">
            <div className="nt-panel-h"><span className="nt-h3">Habits &amp; streaks</span><Link className="nt-link" href={`${base}/goals`}>Goals →</Link></div>
            {D.habits.slice(0, 4).map((h) => (
              <div className="nt-habit-row" key={h.name}>
                <span className="nt-habit-n">{h.name}</span>
                <span className="nt-habit-cells">
                  {h.cells.slice(-10).map((v, i) => <i key={i} style={{ background: v > 0 ? "currentColor" : "var(--nt-line2)", opacity: v > 0 ? 0.35 + v * 0.15 : 1 }} />)}
                </span>
                <span className="nt-habit-s"><b>{h.streak}d</b> · {h.pct}%</span>
              </div>
            ))}
            <div className="nt-panel-foot"><span>6/10 on track</span><span>Best streak <b>9 days</b></span></div>
          </article>

          <article className="nt-panel">
            <div className="nt-panel-h"><span className="nt-h3">Today, in order</span><Link className="nt-link" href={`${base}/calendar`}>Calendar →</Link></div>
            {D.schedule.slice(1, 5).map((s) => (
              <div className="nt-day-row" key={s.start + s.name}>
                <span className="nt-day-t">{s.start}</span>
                <i style={{ background: s.color }} />
                <span className="nt-day-n">{s.name}</span>
                {s.live ? <span className="nt-day-live"><i />live</span> : <span className="nt-day-e">{s.end}</span>}
              </div>
            ))}
            <div className="nt-panel-foot"><span>{D.today} tracked today</span><span className="nt-link">Full day →</span></div>
          </article>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

export const Botanical = () => <NewTheme slug="botanical" />;
export const Midcentury = () => <NewTheme slug="midcentury" />;
export const Noir = () => <NewTheme slug="noir" />;
export const Blueprint = () => <NewTheme slug="blueprint" />;
export const Deco = () => <NewTheme slug="deco" />;
export const Railway = () => <NewTheme slug="railway" />;
export const Zen = () => <NewTheme slug="zen" />;
export const Chalk = () => <NewTheme slug="chalk" />;
export const Brutalist = () => <NewTheme slug="brutalist" />;
export const Chrome = () => <NewTheme slug="chrome" />;

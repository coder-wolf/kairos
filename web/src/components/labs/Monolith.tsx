"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  Clock3,
  Command,
  Filter,
  FolderKanban,
  History,
  Home,
  Layers,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  Square,
  Target,
  Timer,
} from "lucide-react";
import { LAB_DATA as D, LABS } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

function Spark({ values, color }: { values: number[]; color: string }) {
  const w = 80;
  const h = 32;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values
    .map((v, i) => `${(4 + (i / (values.length - 1)) * (w - 8)).toFixed(1)},${(h - 4 - ((v - min) / (max - min || 1)) * (h - 10)).toFixed(1)}`)
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <polygon points={`4,${h - 4} ${pts} ${w - 4},${h - 4}`} fill={color} opacity="0.13" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const stackOf = (segs: number[]) => {
  const total = segs.reduce((a, b) => a + b, 0);
  return { total, parts: segs.map((v) => ({ v, pct: (v / total) * 100 })) };
};

export default function Monolith() {
  const t = useLabTimer(D.timerStart);
  const router = useRouter();
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState("");
  const [range, setRange] = useState<"Today" | "Week" | "Month">("Week");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
      if (e.key === "Escape") setPalette(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const commands = useMemo(() => {
    const base = [
      { label: "Go to Home", group: "Workspace", icon: Home, run: () => setPalette(false) },
      { label: "Open Timer", group: "Workspace", icon: Timer, run: () => setPalette(false) },
      { label: "Open Calendar", group: "Workspace", icon: CalendarDays, run: () => setPalette(false) },
      { label: "Open Goals & habits", group: "Plan", icon: Target, run: () => setPalette(false) },
      { label: "Open Analytics", group: "Insights", icon: BarChart3, run: () => setPalette(false) },
      { label: "Open Time history", group: "Insights", icon: History, run: () => setPalette(false) },
      ...LABS.map((l) => ({
        label: `Lab ${l.index} · ${l.name}`,
        group: "Dashboard labs",
        icon: Layers,
        hint: l.tagline,
        run: () => router.push(`/labs/${l.slug}`),
      })),
    ];
    return base.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));
  }, [query, router]);

  return (
    <div className="mn">
      <LabSwitcher />
      <div className="mn-shell">
        <aside className="mn-side">
          <div className="mn-side-top">
            <span className="mn-mark"><img src="/brand/kairos-mark.png" alt="" /></span>
            <b>KAIROS</b>
            <kbd>V2</kbd>
          </div>

          <div className="mn-ws">
            <span className="mn-ws-ic"><Layers size={14} /></span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <b>Startup Work</b>
              <span>Alex&apos;s workspace</span>
            </div>
            <ChevronDown size={13} />
          </div>

          <button className="mn-cmd" type="button" onClick={() => setPalette(true)}>
            <Search size={13} />
            Search or jump
            <kbd>⌘K</kbd>
          </button>

          <div className="mn-ngl">Workspace</div>
          <a className="mn-ni is-on" href="#home"><Home size={15} />Home</a>
          <a className="mn-ni" href="#timer"><Timer size={15} />Timer</a>
          <a className="mn-ni" href="#calendar"><CalendarDays size={15} />Calendar</a>

          <div className="mn-ngl">Plan</div>
          <a className="mn-ni" href="#projects"><FolderKanban size={15} />Projects<span className="mn-ni-badge">21</span></a>
          <a className="mn-ni" href="#goals"><Target size={15} />Goals &amp; habits<span className="mn-ni-badge">10</span></a>

          <div className="mn-ngl">Insights</div>
          <a className="mn-ni" href="#analytics"><BarChart3 size={15} />Analytics</a>
          <a className="mn-ni" href="#history"><History size={15} />Time history</a>

          <div className="mn-side-sp" />

          <div className="mn-mini">
            <div className="mn-mini-top"><span className="mn-mini-dot" />{D.project}</div>
            <div className="mn-mini-clock">{t.clock}</div>
            <div className="mn-mini-sub">{D.task}</div>
            <div className="mn-mini-btns">
              <button className="is-p" type="button" onClick={t.toggle}>
                {t.running ? <Pause size={11} /> : <Play size={11} />} {t.running ? "Pause" : "Resume"}
              </button>
              <button type="button" onClick={t.stop}><Square size={9} /> Stop</button>
            </div>
          </div>

          <div className="mn-user">
            <span className="mn-av">{D.user.initials}</span>
            <div style={{ minWidth: 0 }}>
              <b>{D.user.name}</b>
              <span>{D.user.email}</span>
            </div>
            <Settings size={14} style={{ marginLeft: "auto", color: "#5f6670" }} />
          </div>
        </aside>

        <div className="mn-main">
          <header className="mn-top">
            <div className="mn-crumb">Workspace <span>/</span> <b>Home</b></div>
            <div className="mn-top-r">
              <span className="mn-card-s" style={{ marginRight: 6 }}>{D.date}</span>
              <button className="mn-tbtn" type="button" onClick={() => setPalette(true)}>
                <Command size={12} /> Quick jump
              </button>
              <button className="mn-tbtn" type="button"><Clock3 size={12} /> Add time</button>
              <button className="mn-tbtn is-accent" type="button"><Plus size={12} /> New project</button>
            </div>
          </header>

          <div className="mn-content">
            <div className="mn-pagehead">
              <div>
                <h1>Good morning, Alex.</h1>
                <p>{D.date} · {D.weekLabel} · one calm view of the week</p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div className="mn-seg">
                  {(["Today", "Week", "Month"] as const).map((r) => (
                    <button key={r} type="button" className={range === r ? "is-on" : ""} onClick={() => setRange(r)}>
                      {r}
                    </button>
                  ))}
                </div>
                <button className="mn-tbtn" type="button"><Filter size={12} /> Filter</button>
              </div>
            </div>

            <div className="mn-kpis">
              <div className="mn-kpi">
                <div>
                  <div className="mn-kpi-l">Today</div>
                  <div className="mn-kpi-v">{D.today}</div>
                  <div className="mn-kpi-m"><span className="mn-up">↑ 73%</span> vs yesterday</div>
                </div>
                <div className="mn-kpi-sp"><Spark values={[1.1, 2.2, 1.8, 3.2, 2.8, 3.8, 4.1]} color="#ff7a45" /></div>
              </div>
              <div className="mn-kpi">
                <div>
                  <div className="mn-kpi-l">This week</div>
                  <div className="mn-kpi-v">{D.week}</div>
                  <div className="mn-kpi-m"><span className="mn-up">↑ 202%</span> vs last week</div>
                </div>
                <div className="mn-kpi-sp"><Spark values={D.hours} color="#8fa4ff" /></div>
              </div>
              <div className="mn-kpi">
                <div>
                  <div className="mn-kpi-l">Goal-directed</div>
                  <div className="mn-kpi-v">100%</div>
                  <div className="mn-kpi-m">42h 45m this week · 6/10 on track</div>
                </div>
                <div className="mn-kpi-sp"><Spark values={[72, 80, 76, 85, 90, 94, 100]} color="#5fd39b" /></div>
              </div>
              <div className="mn-kpi">
                <div>
                  <div className="mn-kpi-l">Best streak</div>
                  <div className="mn-kpi-v">9 <span style={{ fontSize: 13, color: "#7b828b", fontWeight: 600 }}>days</span></div>
                  <div className="mn-kpi-m">12 periods current run</div>
                </div>
                <div className="mn-kpi-sp"><Spark values={[2, 3, 4, 5, 5, 7, 9]} color="#e0b45c" /></div>
              </div>
            </div>

            <div className="mn-top-grid">
              <section className="mn-card">
                <div className="mn-card-h">
                  <div>
                    <div className="mn-card-t">
                      Week rhythm
                      <span style={{ fontFamily: "var(--font-geist-mono), monospace", fontSize: 8.5, fontWeight: 500, letterSpacing: ".06em", color: "#5f6670", border: "1px solid #22262b", borderRadius: 4, padding: "2px 5px" }}>7 DAYS</span>
                    </div>
                    <div className="mn-card-s">Hours tracked per day, stacked by area · {range.toLowerCase()} view</div>
                  </div>
                  <div className="mn-legend">
                    {["Startup Work", "Client A", "Deep Work", "Fitness"].map((n, i) => (
                      <span key={n}><i style={{ background: D.stackColors[i] }} />{n}</span>
                    ))}
                  </div>
                </div>
                <div className="mn-chart">
                  <div className="mn-gridlines"><i /><i /><i /><i /><i /></div>
                  <div className="mn-yaxis"><span>10h</span><span>8h</span><span>6h</span><span>4h</span><span>2h</span><span>0</span></div>
                  <div className="mn-bars">
                    {D.stack.map((segs, i) => {
                      const { total, parts } = stackOf(segs);
                      return (
                        <div className="mn-bcol" key={D.days[i]}>
                          <span className="mn-bval" style={{ bottom: `calc(${(total / 10) * 100}% + 6px)` }}>{total.toFixed(1)}h</span>
                          <div className="mn-stack" style={{ height: `${(total / 10) * 100}%` }}>
                            {parts.map((p, j) => (
                              <span key={j} className="mn-seg" style={{ height: `${p.pct}%`, background: D.stackColors[j] }} />
                            ))}
                          </div>
                          <span className={`mn-blab ${i === 6 ? "is-today" : ""}`}>{D.days[i].toUpperCase()}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              <div className="mn-right-stack">
                <section className="mn-card mn-focus">
                  <div className="mn-focus-top">
                    <div className="mn-focus-lab"><span className="mn-mini-dot" />Tracking now</div>
                    <span className="mn-link">Open timer ↗</span>
                  </div>
                  <div className="mn-focus-clock">{t.clock}</div>
                  <div className="mn-focus-name"><i />{D.project}</div>
                  <div className="mn-focus-task">{D.task}</div>
                  <div className="mn-focus-bar"><i /></div>
                  <div className="mn-focus-btns">
                    <button className="mn-fbtn is-p" type="button" onClick={t.toggle}>
                      {t.running ? <Pause size={12} /> : <Play size={12} />} {t.running ? "Pause" : "Resume"}
                    </button>
                    <button className="mn-fbtn is-s" type="button" onClick={t.stop}><Square size={10} /> Stop</button>
                    <button className="mn-fbtn is-m" type="button"><MoreHorizontal size={14} /></button>
                  </div>
                </section>

                <section className="mn-card mn-areas">
                  <div className="mn-card-h">
                    <div className="mn-card-t">Top areas</div>
                    <span className="mn-link">All projects →</span>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    {D.projects.slice(0, 4).map((p) => (
                      <div className="mn-area-row" key={p.name}>
                        <span className="mn-area-dot" style={{ background: p.color }} />
                        <span className="mn-area-n">{p.name}</span>
                        <span className="mn-area-bar"><i style={{ width: `${p.pct}%`, background: p.color }} /></span>
                        <span className="mn-area-v">{p.time}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>

            <div className="mn-bottom-grid">
              <section className="mn-card">
                <div className="mn-card-h">
                  <div>
                    <div className="mn-card-t">Recent sessions</div>
                    <div className="mn-card-s">Last 24 hours across all projects</div>
                  </div>
                  <span className="mn-link">Open history →</span>
                </div>
                <div className="mn-st-head"><span>Time</span><span>Project</span><span>Session</span><span style={{ textAlign: "right" }}>Duration</span></div>
                {D.sessions.map((s) => (
                  <div className="mn-st-row" key={s.time + s.name}>
                    <span className="mn-st-time">{s.time}</span>
                    <span className="mn-st-proj"><i style={{ background: s.color }} />{s.project}</span>
                    <span className="mn-st-name">{s.name}</span>
                    <span className="mn-st-dur">{s.dur}</span>
                  </div>
                ))}
              </section>

              <section className="mn-card">
                <div className="mn-card-h">
                  <div>
                    <div className="mn-card-t">Goal pacing</div>
                    <div className="mn-card-s">6/10 on track this week</div>
                  </div>
                  <span className="mn-link">Review →</span>
                </div>
                <div style={{ marginTop: 8 }}>
                  {D.habits.slice(0, 4).map((h) => (
                    <div className="mn-goal-row" key={h.name}>
                      <div className="mn-goal-top"><span className="mn-goal-n">{h.name}</span><span className="mn-goal-v">{h.pct}%</span></div>
                      <div className="mn-goal-bar"><i style={{ width: `${h.pct}%`, background: h.color }} /></div>
                      <div className="mn-goal-m"><span>{h.pace} logged</span><span>target {h.target}</span></div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {palette && (
        <div className="mn-cmdk" onMouseDown={() => setPalette(false)}>
          <div className="mn-cmdk-panel" onMouseDown={(e) => e.stopPropagation()}>
            <div className="mn-cmdk-input">
              <Search size={16} />
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a command or search labs…" />
              <kbd style={{ fontFamily: "var(--font-geist-mono), monospace", fontSize: 9, border: "1px solid #2a2e35", borderRadius: 4, padding: "2px 5px" }}>ESC</kbd>
            </div>
            <div className="mn-cmdk-list">
              {commands.length === 0 && <div className="mn-cmdk-label">No matches</div>}
              {commands.map((c) => (
                <button key={c.label} className="mn-cmdk-item" type="button" onClick={c.run}>
                  <c.icon size={14} />
                  {c.label}
                  {"hint" in c && c.hint ? <span>{c.hint}</span> : null}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

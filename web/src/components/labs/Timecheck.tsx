"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  Clock3,
  Inbox,
  Info,
  LayoutGrid,
  MoreHorizontal,
  MoreVertical,
  Play,
  Search,
  Settings,
  Sparkles,
  Square,
  Sun,
  Timer,
  Wallet,
  Zap,
} from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const BASE = "/labs/timecheck";

const GENERAL_NAV = [
  { label: "Overview", href: BASE, icon: LayoutGrid, active: true },
  { label: "Inbox", href: `${BASE}/history`, icon: Inbox },
  { label: "Reports", href: `${BASE}/analytics`, icon: BarChart3 },
  { label: "Time Tracker", href: `${BASE}/timer`, icon: Timer },
];

const PROJECT_NAV = [
  { label: "Paynance Project", href: `${BASE}/projects`, color: "#3ec7a0" },
  { label: "Visionary Task", href: `${BASE}/projects`, color: "#6d6cf6" },
  { label: "Takumi Company", href: `${BASE}/projects`, color: "#62c84d" },
];

const AVATARS = [
  { initials: "JA", bg: "linear-gradient(135deg,#f3c4b4,#cf8973)" },
  { initials: "MZ", bg: "linear-gradient(135deg,#c5b6f0,#8a7bcf)" },
  { initials: "MJ", bg: "linear-gradient(135deg,#f1cba0,#c98f5c)" },
  { initials: "SL", bg: "linear-gradient(135deg,#bcd6ec,#7399be)" },
];

const TEAM = [
  { name: "Jessica Calisti Ariyana", role: "UI Design System", time: "02:15:45", pct: "88%", initials: "JA", bg: "linear-gradient(135deg,#f6c8b7,#d78d73)", online: true },
  { name: "Liam Zhang", role: "UX Research", time: "01:45:30", pct: "93%", initials: "LZ", bg: "linear-gradient(135deg,#c7b8f3,#8d7ed0)", online: true },
  { name: "Maya Johnson", role: "API Integration", time: "03:10:12", pct: "85%", initials: "MJ", bg: "linear-gradient(135deg,#f3d1a4,#ca985e)", online: true },
  { name: "Sofia Lopez", role: "Offline", time: "00:00:00", pct: "", initials: "SL", bg: "linear-gradient(135deg,#d7dee3,#99a6b0)", online: false },
];

const ACTIVITY = [
  { title: "Main Landing Page UI", project: "Startup Work", tag: "DESIGN", date: "Today, 10:20 AM", duration: "02:30:45" },
  { title: "User Profile Settings", project: "Client A", tag: "CODING", date: "Today, 10:50 AM", duration: "01:15:30" },
  { title: "Checkout Flow Optimization", project: "Deep Work", tag: "RESEARCH", date: "Yesterday, 11:15 AM", duration: "03:05:20" },
  { title: "Feedback Modal Redesign", project: "Startup Work", tag: "DESIGN", date: "Yesterday, 11:40 AM", duration: "00:45:10" },
];

const DOT_HEIGHTS = [5, 4, 7, 8, 6, 4, 9, 10, 7, 5, 8, 9, 11, 4, 6, 9, 7, 8, 5, 9, 11, 8, 6, 7, 9, 8, 6, 4, 5];

export default function Timecheck() {
  const t = useLabTimer(D.timerStart);
  const [range, setRange] = useState<"Daily" | "Weekly" | "Monthly">("Daily");

  return (
    <div className="tc">
      <div className="tc-frame">
        <aside className="tc-side">
          <Link prefetch={false} href={BASE} className="tc-brand">
            <span className="tc-logo"><Sparkles size={16} /></span>
            <b>Kairos</b>
          </Link>

          <div className="tc-side-scroll">
            <div className="tc-side-head"><span>General</span><MoreVertical size={13} /></div>
            <nav className="tc-nav">
              {GENERAL_NAV.map(({ label, href, icon: Icon, active }) => (
                <Link prefetch={false} key={label} href={href} className={active ? "is-on" : ""}>
                  <Icon size={15} /> <span>{label}</span>
                </Link>
              ))}
            </nav>

            <div className="tc-side-head tc-side-head--second"><span>Project</span><MoreVertical size={13} /></div>
            <nav className="tc-nav">
              {PROJECT_NAV.map((p) => (
                <Link prefetch={false} key={p.label} href={p.href}>
                  <span className="tc-proj-ic" style={{ background: `${p.color}1f`, color: p.color }}>
                    <span style={{ background: p.color }} />
                  </span>
                  <span>{p.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          <div className="tc-side-foot">
            <Link prefetch={false} href={`${BASE}/settings`} className="tc-foot-link"><Settings size={15} /> <span>Help Center</span></Link>
            <Link prefetch={false} href={`${BASE}/settings`} className="tc-foot-link"><Settings size={15} /> <span>Settings</span></Link>
            <Link prefetch={false} href={`${BASE}/settings`} className="tc-team-card">
              <span className="tc-team-ic"><Sparkles size={14} /></span>
              <span className="tc-team-txt"><em>TEAM</em><b>Design Studio</b></span>
              <ChevronDown size={12} />
            </Link>
          </div>
        </aside>

        <div className="tc-work">
          <header className="tc-top">
            <div className="tc-search">
              <Search size={15} />
              <span>What are you working on...</span>
              <kbd>/</kbd>
            </div>
            <div className="tc-top-r">
              <div className="tc-avatars">
                {AVATARS.map((a) => <span key={a.initials} style={{ background: a.bg }}>{a.initials}</span>)}
                <i>+4</i>
              </div>
              <button type="button" className="tc-year"><CalendarDays size={14} /><b>2026</b><ChevronDown size={12} /></button>
              <button type="button" className="tc-iconbtn" aria-label="Theme"><Sun size={16} /></button>
              <button type="button" className="tc-iconbtn" aria-label="More"><MoreHorizontal size={17} /></button>
            </div>
          </header>

          <main className="tc-body">
            <section className="tc-toprow">
              <div className="tc-active">
                <div className="tc-active-top"><span className="tc-active-k"><i />Active Task</span></div>
                <div className="tc-active-main">
                  <div className="tc-active-info">
                    <h1>Redesigning Landing Page</h1>
                    <p>Project: {D.project}</p>
                  </div>
                  <button type="button" className="tc-bigstop" onClick={t.toggle} aria-label={t.running ? "Pause timer" : "Resume timer"}>
                    {t.running ? <Square size={15} /> : <Play size={17} />}
                  </button>
                </div>
                <div className="tc-active-clock">{t.clock}</div>
              </div>

              <div className="tc-metrics">
                <div className="tc-metric">
                  <span className="tc-metric-ic"><Wallet size={16} /></span>
                  <div><em>Week Earns</em><b>$184</b></div>
                  <span className="tc-uptick">+12%</span>
                </div>
                <div className="tc-metric">
                  <span className="tc-metric-ic is-neutral"><Sparkles size={15} /></span>
                  <div><em>Project Completed</em><b>67</b></div>
                  <span className="tc-uptick">+9%</span>
                </div>
              </div>

              <div className="tc-summary">
                <div className="tc-card-head"><b>Summary</b><span className="tc-info"><Info size={12} /></span></div>
                <div className="tc-sumgrid">
                  <div><em>Total Hours</em><b>08:15:45</b></div>
                  <div><em>Billable Hours</em><b>03:24:07</b></div>
                  <div><em>Remaining Hours</em><b>04:17:38</b></div>
                  <div><em>Billable Amount</em><b>$581</b></div>
                </div>
                <div className="tc-sumtrack" aria-hidden>
                  <i className="g" /><i className="b" /><i className="r" />
                </div>
                <div className="tc-sumlegend">
                  <span><i className="g" />Total Hours</span>
                  <span><i className="b" />Billable Hours</span>
                  <span><i className="r" />Remaining Hours</span>
                </div>
              </div>
            </section>

            <section className="tc-midrow">
              <div className="tc-panel tc-report">
                <div className="tc-panel-head">
                  <b>Report Analytics</b>
                  <div className="tc-seg" role="tablist" aria-label="Report range">
                    {(["Daily", "Weekly", "Monthly"] as const).map((r) => (
                      <button key={r} type="button" role="tab" aria-selected={range === r} className={range === r ? "is-on" : ""} onClick={() => setRange(r)}>{r}</button>
                    ))}
                  </div>
                </div>
                <div className="tc-heatwrap">
                  <div className="tc-yaxis" aria-hidden>
                    {["12h", "10h", "8h", "6h", "4h", "2h", "0h"].map((l) => <span key={l}>{l}</span>)}
                  </div>
                  <div className="tc-heat">
                    {DOT_HEIGHTS.map((h, di) => (
                      <div className={`tc-hcol ${di === 12 ? "is-focal" : ""}`} key={di}>
                        {Array.from({ length: 13 }, (_, row) => {
                          const hour = 12 - row;
                          const on = hour <= h;
                          const accent = di === 12 && hour === h;
                          return <i key={row} className={`${on ? "is-on" : ""} ${accent ? "is-accent" : ""}`} />;
                        })}
                      </div>
                    ))}
                  </div>
                  <div className="tc-tip">
                    <b>13 January, 2026</b>
                    <div><i />Productive Time <strong>10:38:46</strong></div>
                  </div>
                  <div className="tc-xaxis" aria-hidden>
                    {Array.from({ length: 29 }, (_, i) => <span key={i} className={i === 12 ? "is-on" : ""}>{i + 1}</span>)}
                  </div>
                </div>
              </div>

              <div className="tc-panel tc-team">
                <div className="tc-panel-head">
                  <b>Team Active</b>
                  <span className="tc-online"><i />3 Online</span>
                </div>
                <div className="tc-teamlist">
                  {TEAM.map((m) => (
                    <div className="tc-member" key={m.name}>
                      <span className="tc-avatar" style={{ background: m.bg }}>
                        {m.initials}
                        {m.online && <i />}
                      </span>
                      <div className="tc-member-txt"><b>{m.name}</b><em>{m.role}</em></div>
                      <div className="tc-member-stat">
                        <b>{m.time}</b>
                        {m.pct && <span><Zap size={9} />{m.pct}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="tc-botrow">
              <div className="tc-panel tc-activity">
                <div className="tc-panel-head">
                  <b>Recent Activity</b>
                  <Link prefetch={false} href={`${BASE}/history`}>See All</Link>
                </div>
                <div className="tc-actlist">
                  {ACTIVITY.map((a) => (
                    <div className="tc-actrow" key={a.title}>
                      <div className="tc-actname"><b>{a.title}</b><em>{a.project}</em></div>
                      <span className={`tc-tag tc-tag--${a.tag.toLowerCase()}`}>{a.tag}</span>
                      <span className="tc-actdate">{a.date}</span>
                      <span className="tc-actdur"><Clock3 size={11} />{a.duration}</span>
                      <Link prefetch={false} href={`${BASE}/timer`} className="tc-actplay" aria-label={`Open timer for ${a.title}`}><Play size={10} /></Link>
                      <button type="button" className="tc-kebab" aria-label="More actions"><MoreVertical size={13} /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="tc-panel tc-hub">
                <div className="tc-panel-head">
                  <b>Productivity Hub</b>
                  <span className="tc-info"><Info size={12} /></span>
                </div>
                <div className="tc-hub-sub">
                  <span><Sparkles size={11} />Pinned Projects</span>
                  <em>2 ACTIVE</em>
                </div>
                <div className="tc-pinned">
                  <Link prefetch={false} href={`${BASE}/projects`} className="tc-pin is-violet">
                    <span className="tc-pin-ic"><Zap size={14} /></span>
                    <span><b>Visionary Task</b><em>2 Tasks Remaining</em></span>
                  </Link>
                  <Link prefetch={false} href={`${BASE}/projects`} className="tc-pin is-green">
                    <span className="tc-pin-ic"><Square size={12} /></span>
                    <span><b>Paynance Project</b><em>4 Tasks Remaining</em></span>
                  </Link>
                </div>
                <div className="tc-hub-sub tc-hub-sub--ongoing">
                  <span><Clock3 size={11} />Ongoing Timesheet</span>
                </div>
                <div className="tc-ongoing">
                  <span className="tc-ongoing-txt">
                    <b>Redesigning Landing Page</b>
                    <em><Clock3 size={10} />Last Tracked: <strong>2h ago</strong></em>
                  </span>
                  <button type="button" className="tc-ongoing-btn" onClick={t.toggle} aria-label={t.running ? "Pause timer" : "Resume timer"}>
                    {t.running ? <Square size={11} /> : <Play size={12} />}
                  </button>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
      <LabSwitcher />
    </div>
  );
}

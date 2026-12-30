"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  ChevronLeft,
  Clock3,
  FolderKanban,
  History,
  Home,
  Layers,
  Moon,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  Square,
  Target,
  Timer,
} from "lucide-react";
import { LAB_BY_SLUG, LAB_DATA as D, LAB_SECTIONS, type LabSectionSlug } from "@/lib/labs";
import { V_BY_SLUG } from "@/lib/variations";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";
import { FeaturePage } from "@/components/labs/FeaturePage";

const NAV = [
  { section: null as LabSectionSlug | null, label: "Home", icon: Home },
  { section: "timer" as const, label: "Timer", icon: Timer },
  { section: "calendar" as const, label: "Calendar", icon: CalendarDays },
  { section: "projects" as const, label: "Projects", icon: FolderKanban },
  { section: "goals" as const, label: "Goals & habits", icon: Target },
  { section: "analytics" as const, label: "Analytics", icon: BarChart3 },
  { section: "history" as const, label: "Time history", icon: History },
  { section: "settings" as const, label: "Settings", icon: Settings },
];

function sectionLabel(section: LabSectionSlug) {
  return LAB_SECTIONS.find((s) => s.slug === section)?.label ?? "Overview";
}

function useNav(slug: string, section: LabSectionSlug) {
  return NAV.map((item) => ({
    ...item,
    href: item.section ? `/labs/${slug}/${item.section}` : `/labs/${slug}`,
    active: item.section === section,
  }));
}

export function ThemeShell({
  slug,
  section,
  children,
}: {
  slug: string;
  section: LabSectionSlug;
  children?: React.ReactNode;
}) {
  const pathname = usePathname();
  const t = useLabTimer(D.timerStart);
  const lab = LAB_BY_SLUG[slug];
  const nav = useNav(slug, section);
  const title = sectionLabel(section);
  const content = children ?? <FeaturePage slug={slug} section={section} />;

  if (slug === "aperture") {
    return (
      <div className="ap ap-sub">
        <aside className="ap-rail">
          <Link prefetch={false} href="/labs/aperture" className="ap-logo"><img src="/brand/kairos-mark.png" alt="Kairos" /></Link>
          {nav.slice(0, 7).map((item) => (
            <Link prefetch={false} key={item.label} href={item.href} className={`ap-rail-btn ${item.active ? "is-on" : ""}`} title={item.label} aria-label={item.label}>
              <item.icon size={17} />
            </Link>
          ))}
          <span className="ap-rail-sp" />
          <Link prefetch={false} href="/labs/aperture/settings" className={`ap-rail-btn ${section === "settings" ? "is-on" : ""}`} title="Settings"><Settings size={17} /></Link>
          <span className="ap-avatar">{D.user.initials}</span>
        </aside>
        <main className="ap-main ap-sub-main">
          <div className="ap-sub-top">
            <div className="ap-kicker">{D.date} · {D.weekLabel} · Aperture workspace</div>
            <div className="ap-head-r">
              <Link prefetch={false} href="/labs/aperture/settings" className="ap-search" style={{ textDecoration: "none", minWidth: 180 }}>
                <Search size={14} /> Search anything <kbd>⌘K</kbd>
              </Link>
              <Link prefetch={false} href={`/labs/aperture/${section === "timer" ? "timer" : "timer"}`} className="ap-icon-btn" title="Timer"><Play size={14} /></Link>
              <Link prefetch={false} href="/labs/aperture/projects" className="ap-icon-btn" title="New project"><Plus size={15} /></Link>
            </div>
          </div>
          <div className="tfp-wrap">{content}</div>
          <LabSwitcher />
        </main>
      </div>
    );
  }

  if (slug === "monolith") {
    return (
      <div className="mn mn-sub">
        <div className="mn-shell">
          <aside className="mn-side">
            <Link prefetch={false} href="/labs/monolith" className="mn-side-top" style={{ textDecoration: "none" }}>
              <span className="mn-mark"><img src="/brand/kairos-mark.png" alt="" /></span>
              <b style={{ color: "#f3f4f6" }}>KAIROS</b>
              <kbd>V2</kbd>
            </Link>
            <div className="mn-ws">
              <span className="mn-ws-ic"><Layers size={14} /></span>
              <div style={{ minWidth: 0, flex: 1 }}><b>Startup Work</b><span>Alex&apos;s workspace</span></div>
            </div>
            <div className="mn-ngl">Workspace</div>
            {nav.slice(0, 3).map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={`mn-ni ${item.active ? "is-on" : ""}`}><item.icon size={15} />{item.label}</Link>
            ))}
            <div className="mn-ngl">Plan</div>
            {nav.slice(3, 5).map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={`mn-ni ${item.active ? "is-on" : ""}`}><item.icon size={15} />{item.label}</Link>
            ))}
            <div className="mn-ngl">Insights</div>
            {nav.slice(5, 7).map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={`mn-ni ${item.active ? "is-on" : ""}`}><item.icon size={15} />{item.label}</Link>
            ))}
            <div className="mn-side-sp" />
            <div className="mn-mini">
              <div className="mn-mini-top"><span className="mn-mini-dot" />{D.project}</div>
              <div className="mn-mini-clock">{t.clock}</div>
              <div className="mn-mini-sub">{D.task}</div>
              <div className="mn-mini-btns">
                <button className="is-p" type="button" onClick={t.toggle}>{t.running ? <Pause size={11} /> : <Play size={11} />} {t.running ? "Pause" : "Resume"}</button>
                <button type="button" onClick={t.stop}><Square size={9} /> Stop</button>
              </div>
            </div>
            <div className="mn-user">
              <span className="mn-av">{D.user.initials}</span>
              <div style={{ minWidth: 0 }}><b>{D.user.name}</b><span>{D.user.email}</span></div>
              <Link prefetch={false} href="/labs/monolith/settings" style={{ marginLeft: "auto", color: "#5f6670" }}><Settings size={14} /></Link>
            </div>
          </aside>
          <div className="mn-main">
            <header className="mn-top">
              <div className="mn-crumb">Workspace <span>/</span> <Link prefetch={false} href="/labs/monolith" style={{ color: "inherit", textDecoration: "none" }}>Home</Link> <span>/</span> <b>{title}</b></div>
              <div className="mn-top-r">
                <span className="mn-card-s" style={{ marginRight: 6 }}>{D.date}</span>
                <Link prefetch={false} href="/labs/monolith/timer" className="mn-tbtn" style={{ textDecoration: "none" }}><Clock3 size={12} /> Open timer</Link>
                <Link prefetch={false} href="/labs/monolith/projects" className="mn-tbtn is-accent" style={{ textDecoration: "none" }}><Plus size={12} /> New project</Link>
              </div>
            </header>
            <div className="mn-content mn-content--sub"><div className="tfp-wrap">{content}</div></div>
          </div>
        </div>
        <LabSwitcher />
      </div>
    );
  }

  if (slug === "ledger") {
    return (
      <div className="lg lg-sub">
        <aside className="lg-side">
          <Link prefetch={false} href="/labs/ledger" className="lg-brand" style={{ textDecoration: "none" }}>
            <img src="/brand/kairos-mark.png" alt="" />
            <div><b style={{ color: "#f5efe2" }}>KAIROS</b><span>Time well spent</span></div>
          </Link>
          <div className="lg-ws">
            <span className="lg-ws-ic"><Target size={13} /></span>
            <div style={{ minWidth: 0, flex: 1 }}><b>Startup Work</b><span>Personal workspace</span></div>
          </div>
          {nav.slice(0, 3).map((item) => (
            <Link prefetch={false} key={item.label} href={item.href} className={`lg-ni ${item.active ? "is-on" : ""}`}><item.icon size={15} />{item.label}</Link>
          ))}
          <div className="lg-ngl">Plan</div>
          {nav.slice(3, 5).map((item) => (
            <Link prefetch={false} key={item.label} href={item.href} className={`lg-ni ${item.active ? "is-on" : ""}`}><item.icon size={15} />{item.label}</Link>
          ))}
          <div className="lg-ngl">Insights</div>
          {nav.slice(5, 7).map((item) => (
            <Link prefetch={false} key={item.label} href={item.href} className={`lg-ni ${item.active ? "is-on" : ""}`}><item.icon size={15} />{item.label}</Link>
          ))}
          <div className="lg-sp" />
          <div className="lg-mini">
            <div className="lg-mini-top"><i />{D.project}</div>
            <div className="lg-mini-clock">{t.clock}</div>
            <div className="lg-mini-btns">
              <button className="is-p" type="button" onClick={t.toggle}>{t.running ? <Pause size={11} /> : <Play size={11} />} {t.running ? "Pause" : "Resume"}</button>
              <button type="button" onClick={t.stop}><Square size={9} /> Stop</button>
            </div>
          </div>
          <div className="lg-user">
            <span className="lg-av">{D.user.initials}</span>
            <div style={{ minWidth: 0 }}><b>{D.user.name}</b><span>{D.user.email}</span></div>
            <Link prefetch={false} href="/labs/ledger/settings" style={{ marginLeft: "auto", color: "rgba(245,239,226,.4)" }}><Settings size={13} /></Link>
          </div>
        </aside>
        <div className="lg-main">
          <header className="lg-top">
            <div>
              <div className="lg-kicker">{D.date} · {D.weekLabel} · Ledger</div>
              <h1>{title}.</h1>
            </div>
            <div className="lg-top-r">
              <Link prefetch={false} href="/labs/ledger/timer" className="lg-tbtn" style={{ textDecoration: "none" }}><Clock3 size={12} /> Add time</Link>
              <Link prefetch={false} href="/labs/ledger/projects" className="lg-tbtn" style={{ textDecoration: "none" }}><Plus size={12} /> New project</Link>
              <Link prefetch={false} href="/labs/ledger/timer" className="lg-tbtn is-o" style={{ textDecoration: "none" }}><Play size={11} /> Start timer</Link>
            </div>
          </header>
          <section className="lg-sheet lg-sheet--sub"><div className="tfp-wrap">{content}</div></section>
        </div>
        <LabSwitcher />
      </div>
    );
  }

  if (slug === "prism") {
    return (
      <div className="pr pr-sub">
        <header className="pr-top">
          <Link prefetch={false} href="/labs/prism" className="pr-brand" style={{ textDecoration: "none", color: "inherit" }}>
            <img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b>
          </Link>
          <nav className="pr-nav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""} style={{ color: "inherit", textDecoration: "none" }}>{item.label === "Goals & habits" ? "Goals" : item.label === "Time history" ? "History" : item.label}</Link>
            ))}
          </nav>
          <div className="pr-top-r">
            <Link prefetch={false} href="/labs/prism/timer" className="pr-live" style={{ textDecoration: "none" }}>
              <i /> {t.clock} · {D.project}
            </Link>
            <span className="pr-av">{D.user.initials}</span>
          </div>
        </header>
        <main className="pr-main pr-sub-main"><div className="tfp-wrap">{content}</div></main>
        <LabSwitcher />
      </div>
    );
  }

  if (slug === "forge") {
    return (
      <div className="fg fg-sub">
        <header className="fg-top">
          <Link prefetch={false} href="/labs/forge" className="fg-brand" style={{ textDecoration: "none" }}>
            <img src="/brand/kairos-mark.png" alt="" />
            <div><b>KAIROS</b><span>Operations console</span></div>
          </Link>
          <div className="fg-ticker">
            <span>Week 51</span><span><b>42h 45m</b> accounted</span><span><b>6/10</b> goals on track</span><span><b>0</b> stray hours</span>
          </div>
          <div className="fg-toplive"><i />REC {t.clock} {"//"} {D.project}</div>
        </header>
        <div className="fg-shell">
          <aside className="fg-rail">
            {nav.slice(0, 7).map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={`fg-rbtn ${item.active ? "is-on" : ""}`} title={item.label}><item.icon size={16} /></Link>
            ))}
            <div className="fg-rsp" />
            <Link prefetch={false} href="/labs/forge/settings" className={`fg-rbtn ${section === "settings" ? "is-on" : ""}`} title="Settings"><Settings size={16} /></Link>
            <span className="fg-av">{D.user.initials}</span>
          </aside>
          <main className="fg-main">
            <div className="fg-head">
              <div>
                <div className="fg-head-k">{D.date} {"//"} {D.weekLabel} {"//"} module: {title}</div>
                <h1>{title.toUpperCase()}<span>_</span></h1>
              </div>
              <div className="fg-head-r">
                <Link prefetch={false} href="/labs/forge/history" className="fg-btn" style={{ textDecoration: "none" }}><History size={12} /> History</Link>
                <Link prefetch={false} href="/labs/forge/timer" className="fg-btn is-amber" style={{ textDecoration: "none" }}><Play size={11} /> Start timer</Link>
              </div>
            </div>
            <div className="fg-sub-body"><div className="tfp-wrap">{content}</div></div>
          </main>
        </div>
        <LabSwitcher />
      </div>
    );
  }

  if (slug === "pulse") {
    return (
      <div className="pl pl-sub">
        <header className="pl-top">
          <Link prefetch={false} href="/labs/pulse" className="pl-brand" style={{ textDecoration: "none", color: "inherit" }}>
            <img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b>
          </Link>
          <nav className="pl-subnav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""}>{item.label === "Goals & habits" ? "Goals" : item.label === "Time history" ? "History" : item.label}</Link>
            ))}
          </nav>
          <div className="pl-top-r"><span className="pl-av">{D.user.initials}</span></div>
        </header>
        <main className="pl-submain"><div className="tfp-wrap">{content}</div></main>
        <LabSwitcher />
      </div>
    );
  }

  if (slug === "meridian") {
    return (
      <div className="md md-sub">
        <aside className="md-side">
          <Link prefetch={false} href="/labs/meridian" className="md-brand" style={{ textDecoration: "none" }}>
            <img src="/brand/kairos-mark.png" alt="" />
            <div><b>KAIROS</b><span>Private ledger</span></div>
          </Link>
          <div className="md-nav-label">Navigation</div>
          <nav className="md-nav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""}><item.icon size={15} /><span>{item.label}</span></Link>
            ))}
          </nav>
          <div className="md-side-sp" />
          <div className="md-mini">
            <div className="md-mini-top"><i />{D.project} <span>{t.clock}</span></div>
            <div className="md-mini-sub">{D.task}</div>
          </div>
          <div className="md-user"><span>{D.user.initials}</span><div><b>{D.user.name}</b><em>{D.user.email}</em></div></div>
        </aside>
        <div className="md-main">
          <header className="md-top">
            <div className="md-top-crumb"><Link prefetch={false} href="/labs/meridian">Overview</Link><span>/</span><b>{title}</b></div>
            <div className="md-top-r"><span>{D.date}</span><b>Week 51</b></div>
          </header>
          <div className="md-content"><div className="tfp-wrap">{content}</div></div>
        </div>
        <LabSwitcher />
      </div>
    );
  }

  if (slug === "halide") {
    return (
      <div className="hl hl-sub">
        <header className="hl-top">
          <Link prefetch={false} href="/labs/halide" className="hl-brand" style={{ textDecoration: "none" }}>
            <span className="hl-mark"><img src="/brand/kairos-mark.png" alt="" /></span>
            <b>KAIROS</b><em>HALIDE / 06</em>
          </Link>
          <nav className="hl-nav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""}>{item.label === "Goals & habits" ? "Goals" : item.label === "Time history" ? "History" : item.label}</Link>
            ))}
          </nav>
          <div className="hl-top-r"><span className="hl-status"><i />{t.clock}</span><span className="hl-av">{D.user.initials}</span></div>
        </header>
        <main className="hl-main hl-submain"><div className="tfp-wrap">{content}</div></main>
        <LabSwitcher />
      </div>
    );
  }

  if (slug === "carbon") {
    return (
      <div className="cb cb-sub">
        <div className="cb-under" aria-hidden />
        <aside className="cb-side">
          <Link prefetch={false} href="/labs/carbon" className="cb-brand" style={{ textDecoration: "none" }}>
            <img src="/brand/kairos-mark.png" alt="" />
            <div><b>KAIROS</b><span>Carbon copy · Form 51-A</span></div>
          </Link>
          <nav className="cb-nav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""}><item.icon size={14} /><span>{item.label}</span></Link>
            ))}
          </nav>
          <div className="cb-side-foot">
            <div className="cb-mini">
              <div className="cb-mini-top"><i />{D.project} <span>{t.clock}</span></div>
              <div className="cb-mini-sub">{D.task}</div>
            </div>
          </div>
        </aside>
        <div className="cb-main">
          <header className="cb-top">
            <div className="cb-top-l">
              <span className="cb-formno">Form K-51 · {title}</span>
              <h1>{title}</h1>
            </div>
            <div className="cb-top-r"><span className="cb-dateline">{D.date} · In triplicate</span></div>
          </header>
          <section className="cb-sheet cb-sheet--sub"><div className="tfp-wrap">{content}</div></section>
        </div>
        <LabSwitcher />
      </div>
    );
  }

  if (slug === "gazette") {
    return (
      <div className="gz gz-sub">
        <div className="gz-mast">
          <div className="gz-mast-l"><span>Vol. LI · No. 51</span><b>Sunday Edition</b></div>
          <div className="gz-title">
            <img src="/brand/kairos-mark.png" alt="" />
            <h1>The Kairos Gazette</h1>
            <p>All the hours that’s fit to print · {title}</p>
          </div>
          <div className="gz-mast-r"><span>Dec 14 — 20, 2026</span><b>42h 45m accounted</b></div>
        </div>
        <nav className="gz-bar">
          <div className="gz-nav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""}>{item.label === "Goals & habits" ? "Goals" : item.label === "Time history" ? "History" : item.label === "Home" ? "Front page" : item.label}</Link>
            ))}
          </div>
          <div className="gz-bar-r"><span className="gz-live"><i />{t.clock} · {D.project}</span></div>
        </nav>
        <main className="gz-main gz-submain"><div className="tfp-wrap">{content}</div></main>
        <LabSwitcher />
      </div>
    );
  }

  if (slug === "neon") {
    return (
      <div className="ne ne-sub">
        <div className="ne-horizon" aria-hidden />
        <header className="ne-top">
          <Link prefetch={false} href="/labs/neon" className="ne-brand" style={{ textDecoration: "none" }}>
            <img src="/brand/kairos-mark.png" alt="" /><b>KAIROS<span>_DISTRICT</span></b>
          </Link>
          <nav className="ne-nav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""}>{item.label === "Goals & habits" ? "Goals" : item.label === "Time history" ? "History" : item.label}</Link>
            ))}
          </nav>
          <div className="ne-top-r"><span className="ne-live"><i />{t.clock}</span><span className="ne-av">{D.user.initials}</span></div>
        </header>
        <main className="ne-main ne-submain"><div className="tfp-wrap">{content}</div></main>
        <LabSwitcher />
      </div>
    );
  }

  if (["noir", "fieldnotes", "dayline", "werkstatt", "planner", "timecheck", "pixelquest"].includes(slug)) {
    const names: Record<string, string> = {
      noir: "Case File No. 51", fieldnotes: "Field Notes", dayline: "Dayline", werkstatt: "Werkstatt", planner: "Planner", timecheck: "TimeCheck", pixelquest: "Pixel Quest",
    };
    return (
      <div className={`gn gn-${slug}`}>
        <header className="gn-top">
          <Link prefetch={false} href={`/labs/${slug}`} className="gn-brand" style={{ textDecoration: "none" }}>
            <img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><span>{names[slug]}</span>
          </Link>
          <nav className="gn-nav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""}>{item.label === "Goals & habits" ? "Goals" : item.label === "Time history" ? "History" : item.label === "Home" ? "Overview" : item.label}</Link>
            ))}
          </nav>
          <Link prefetch={false} href={`/labs/${slug}/timer`} className="gn-live" style={{ textDecoration: "none" }}><i />{t.clock} · {D.project}</Link>
        </header>
        <main className="gn-main"><div className="tfp-wrap">{content}</div></main>
        <LabSwitcher />
      </div>
    );
  }

  const variation = V_BY_SLUG[slug];
  if (variation) {
    const vstyle = {
      "--nt-bg": variation.bg,
      "--nt-panel": variation.panel,
      "--nt-panel-2": variation.panel2,
      "--nt-ink": variation.ink,
      "--nt-muted": variation.muted,
      "--nt-line": variation.line,
      "--nt-line2": variation.line,
      "--nt-accent": variation.accent,
      "--nt-accent-ink": variation.accentInk,
      "--nt-radius": `${variation.radius}px`,
      "--tf-surface": variation.panel,
      "--tf-surface-2": variation.panel2,
      "--tf-ink": variation.ink,
      "--tf-muted": variation.muted,
      "--tf-line": variation.line,
      "--tf-accent": variation.accent,
      "--tf-accent-ink": variation.accentInk,
      "--tf-radius": `${variation.radius}px`,
    } as React.CSSProperties;
    return (
      <div className={`gn vl-sub vl-m-${variation.motif} vl-f-${variation.font}`} style={vstyle}>
        <header className="gn-top">
          <Link prefetch={false} href={`/labs/${slug}`} className="gn-brand" style={{ textDecoration: "none" }}>
            <img src="/brand/kairos-mark.png" alt="" /><b>KAIROS</b><span>{variation.name}</span>
          </Link>
          <nav className="gn-nav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""}>
                {item.label === "Goals & habits" ? "Goals" : item.label === "Time history" ? "History" : item.label === "Home" ? "Overview" : item.label}
              </Link>
            ))}
          </nav>
          <Link prefetch={false} href={`/labs/${slug}/timer`} className="gn-live" style={{ textDecoration: "none" }}><i />{t.clock} · {D.project}</Link>
        </header>
        <main className="gn-main"><div className="tfp-wrap">{content}</div></main>
        <LabSwitcher />
      </div>
    );
  }

  // observatory (surprise)
  return (
    <div className="ob ob-sub">
      <header className="ob-top">
        <Link prefetch={false} href="/labs/observatory" className="ob-brand" style={{ textDecoration: "none" }}>
          <img src="/brand/kairos-mark.png" alt="" />
          <div><b>KAIROS</b><span>Observatory · {title}</span></div>
        </Link>
        <div className="ob-topmid">LAT 51.4772° N · LON 0.0000° · Greenwich meridian of time</div>
        <div className="ob-top-r"><span className="ob-live"><Moon size={11} /> {t.clock}</span><span className="ob-av">{D.user.initials}</span></div>
      </header>
      <div className="ob-main">
        <aside className="ob-side">
          <nav className="ob-nav">
            {nav.map((item) => (
              <Link prefetch={false} key={item.label} href={item.href} className={item.active ? "is-on" : ""}><item.icon size={14} /><span>{item.label}</span></Link>
            ))}
          </nav>
          <div className="ob-side-sp" />
          <div className="ob-mini">
            <div className="ob-mini-top"><i />{D.project} <span>{t.clock}</span></div>
            <div className="ob-mini-sub">{D.task}</div>
          </div>
        </aside>
        <div className="ob-content"><div className="tfp-wrap">{content}</div></div>
      </div>
      <LabSwitcher />
    </div>
  );

}

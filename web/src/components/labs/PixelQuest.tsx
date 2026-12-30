"use client";

import Link from "next/link";
import { Pause, Play, Square } from "lucide-react";
import { LAB_DATA as D } from "@/lib/labs";
import { LabSwitcher } from "@/components/labs/LabSwitcher";
import { useLabTimer } from "@/components/labs/use-lab-timer";

const BASE = "/labs/pixelquest";

const NAV: [string, string][] = [
  ["Overview", ""],
  ["Timer", "/timer"],
  ["Calendar", "/calendar"],
  ["Projects", "/projects"],
  ["Goals", "/goals"],
  ["Analytics", "/analytics"],
  ["History", "/history"],
  ["Settings", "/settings"],
];

const STARS: [number, number, number][] = [
  [18, 18, 1], [42, 34, 1], [64, 14, 2], [88, 46, 1], [112, 22, 1],
  [144, 12, 1], [170, 38, 2], [196, 18, 1], [216, 50, 1], [240, 20, 2],
  [258, 40, 1], [332, 16, 1], [346, 48, 2], [126, 58, 1], [72, 62, 1],
];

function Tree({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x + 6} y={y + 14} width="5" height="10" fill="#4d352e" />
      <rect x={x + 6} y={y + 14} width="2" height="10" fill="#6b4a3c" />
      <rect x={x + 5} y={y + 11} width="7" height="4" fill="#1f4f43" />
      <rect x={x + 3} y={y + 7} width="11" height="5" fill="#25614f" />
      <rect x={x + 1} y={y + 3} width="15" height="5" fill="#2f765c" />
      <rect x={x + 4} y={y} width="9" height="4" fill="#3f916d" />
      <rect x={x + 4} y={y + 3} width="5" height="5" fill="#48a47b" />
      <rect x={x + 3} y={y + 7} width="4" height="4" fill="#3f916d" />
    </g>
  );
}

function PixelWorld({ clock }: { clock: string }) {
  return (
    <div className="pq-world">
      <svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" className="pq-world-svg" aria-hidden>
        <defs>
          <linearGradient id="pq-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#211b4b" />
            <stop offset="0.52" stopColor="#59316b" />
            <stop offset="0.78" stopColor="#c15b72" />
            <stop offset="1" stopColor="#f39c6d" />
          </linearGradient>
        </defs>
        <rect width="360" height="160" fill="url(#pq-sky)" />
        {STARS.map(([x, y, s], i) => (
          <rect
            key={i}
            className="pq-star"
            x={x}
            y={y}
            width={s * 2}
            height={s * 2}
            fill={i % 3 === 0 ? "#ffe8ab" : "#d9c9ff"}
            style={{ animationDelay: `${(i % 5) * 0.6}s` }}
          />
        ))}

        {/* Pixel sun */}
        <g className="pq-sun">
          <rect x="282" y="26" width="20" height="4" fill="#f7b56d" />
          <rect x="278" y="30" width="28" height="4" fill="#ffd17a" />
          <rect x="274" y="34" width="36" height="18" fill="#ffe3a3" />
          <rect x="278" y="52" width="28" height="4" fill="#ffd17a" />
          <rect x="282" y="56" width="20" height="4" fill="#f7b56d" />
          <rect x="286" y="34" width="12" height="18" fill="#fff1c9" />
        </g>

        {/* Blocky clouds */}
        <g fill="#f8dccb" opacity="0.42">
          <rect x="34" y="34" width="42" height="6" />
          <rect x="40" y="28" width="28" height="6" />
          <rect x="46" y="22" width="14" height="6" />
          <rect x="52" y="40" width="26" height="4" />
          <rect x="238" y="60" width="38" height="5" />
          <rect x="244" y="55" width="24" height="5" />
          <rect x="250" y="50" width="12" height="5" />
          <rect x="118" y="68" width="34" height="4" opacity="0.7" />
          <rect x="124" y="64" width="20" height="4" opacity="0.7" />
        </g>

        {/* Far mountains */}
        <path d="M0 116 L0 96 L16 96 L16 88 L30 88 L30 76 L44 76 L44 68 L56 68 L56 76 L66 76 L66 86 L82 86 L82 96 L102 96 L102 104 L128 104 L128 112 L156 112 L156 118 L0 118 Z" fill="#3a2c63" />
        <path d="M44 68 L56 68 L56 76 L46 76 L46 82 L36 82 L36 78 L44 78 Z" fill="#6f5a9a" opacity="0.8" />
        <path d="M30 88 L44 88 L44 94 L24 94 L24 90 L30 90 Z" fill="#5d4c86" opacity="0.8" />
        <path d="M360 120 L360 96 L344 96 L344 86 L330 86 L330 78 L316 78 L316 86 L302 86 L302 94 L286 94 L286 102 L264 102 L264 110 L246 110 L246 118 L360 118 Z" fill="#32275b" />
        <path d="M316 78 L330 78 L330 86 L318 86 L318 90 L308 90 L308 85 L316 85 Z" fill="#64508f" opacity="0.7" />

        {/* Rolling hills */}
        <path d="M0 128 L0 116 L14 116 L14 110 L38 110 L38 114 L68 114 L68 120 L112 120 L112 118 L162 118 L162 122 L214 122 L214 118 L268 118 L268 112 L306 112 L306 116 L338 116 L338 110 L360 110 L360 128 Z" fill="#2c5952" />
        <rect x="0" y="126" width="360" height="34" fill="#3e855d" />
        <rect x="0" y="126" width="360" height="3" fill="#55a173" />
        <g fill="#347650">
          <rect x="18" y="138" width="18" height="3" />
          <rect x="74" y="148" width="26" height="3" />
          <rect x="284" y="136" width="30" height="3" />
          <rect x="312" y="150" width="20" height="3" />
          <rect x="40" y="154" width="42" height="4" />
          <rect x="244" y="152" width="24" height="4" />
        </g>
        <g fill="#4f9a6d">
          <rect x="20" y="136" width="8" height="2" />
          <rect x="302" y="136" width="8" height="2" />
          <rect x="256" y="143" width="10" height="2" />
          <rect x="84" y="130" width="12" height="2" />
        </g>

        {/* Winding trail */}
        <g fill="#d8b477">
          <rect x="124" y="120" width="14" height="4" />
          <rect x="122" y="124" width="20" height="4" />
          <rect x="128" y="128" width="22" height="4" />
          <rect x="134" y="132" width="24" height="4" />
          <rect x="142" y="136" width="26" height="4" />
          <rect x="150" y="140" width="28" height="4" />
          <rect x="158" y="144" width="30" height="4" />
          <rect x="164" y="148" width="34" height="4" />
          <rect x="172" y="152" width="36" height="4" />
          <rect x="176" y="156" width="40" height="4" />
        </g>
        <g fill="#f0d69d">
          <rect x="126" y="124" width="10" height="2" />
          <rect x="134" y="132" width="12" height="2" />
          <rect x="150" y="140" width="14" height="2" />
          <rect x="164" y="148" width="18" height="2" />
        </g>

        {/* Castle */}
        <g>
          <rect x="94" y="98" width="12" height="32" fill="#5b4b80" />
          <rect x="94" y="98" width="3" height="32" fill="#76639e" />
          <rect x="92" y="94" width="5" height="5" fill="#5b4b80" />
          <rect x="101" y="94" width="5" height="5" fill="#5b4b80" />
          <rect x="152" y="98" width="12" height="32" fill="#4d406f" />
          <rect x="152" y="98" width="3" height="32" fill="#695890" />
          <rect x="150" y="94" width="5" height="5" fill="#4d406f" />
          <rect x="159" y="94" width="5" height="5" fill="#4d406f" />
          <rect x="106" y="90" width="48" height="40" fill="#655489" />
          <rect x="106" y="90" width="5" height="40" fill="#7e6aa5" />
          <rect x="148" y="90" width="6" height="40" fill="#514372" />
          <rect x="106" y="86" width="6" height="5" fill="#655489" />
          <rect x="116" y="86" width="6" height="5" fill="#655489" />
          <rect x="126" y="86" width="6" height="5" fill="#655489" />
          <rect x="136" y="86" width="6" height="5" fill="#655489" />
          <rect x="146" y="86" width="6" height="5" fill="#655489" />
          <rect x="120" y="72" width="22" height="22" fill="#756197" />
          <rect x="120" y="72" width="4" height="22" fill="#8d77b2" />
          <rect x="126" y="62" width="10" height="4" fill="#d8555d" />
          <rect x="122" y="66" width="18" height="3" fill="#e4676a" />
          <rect x="118" y="69" width="26" height="4" fill="#c64957" />
          <rect x="130" y="46" width="2" height="16" fill="#f2d38a" />
          <rect x="132" y="46" width="11" height="7" fill="#ef6a5b" />
          <rect x="135" y="48" width="5" height="3" fill="#ffd166" />
          <rect x="128" y="80" width="6" height="8" fill="#ffd166" />
          <rect x="130" y="80" width="2" height="8" fill="#231d3d" />
          <rect x="112" y="102" width="5" height="7" fill="#ffd166" />
          <rect x="139" y="102" width="5" height="7" fill="#ffd166" />
          <rect x="126" y="111" width="8" height="19" fill="#2a2147" />
          <rect x="128" y="109" width="4" height="2" fill="#2a2147" />
          <rect x="130" y="114" width="1" height="3" fill="#8a6fb8" />
          <rect x="108" y="96" width="10" height="2" fill="#514372" />
          <rect x="138" y="94" width="10" height="2" fill="#514372" />
          <rect x="94" y="112" width="4" height="4" fill="#ffd166" />
          <rect x="160" y="108" width="4" height="5" fill="#ffd166" />
        </g>

        {/* Birds */}
        <g fill="#241d45">
          <rect x="86" y="48" width="3" height="2" />
          <rect x="90" y="46" width="3" height="2" />
          <rect x="94" y="48" width="3" height="2" />
          <rect x="88" y="50" width="4" height="2" />
          <rect x="104" y="40" width="2" height="2" />
          <rect x="107" y="38" width="2" height="2" />
          <rect x="110" y="40" width="2" height="2" />
          <rect x="212" y="32" width="3" height="2" />
          <rect x="216" y="30" width="3" height="2" />
          <rect x="220" y="32" width="3" height="2" />
        </g>
        <g fill="#1e183b" opacity="0.72">
          <rect x="76" y="118" width="12" height="2" />
          <rect x="82" y="114" width="10" height="2" />
          <rect x="96" y="118" width="10" height="2" />
        </g>

        {/* Signpost, slime, flowers */}
        <g>
          <rect x="244" y="127" width="2" height="13" fill="#4d352e" />
          <rect x="236" y="124" width="18" height="7" fill="#c49662" />
          <rect x="236" y="124" width="18" height="2" fill="#e2b981" />
          <rect x="239" y="127" width="12" height="1" fill="#6b4a35" />
          <rect x="240" y="129" width="10" height="1" fill="#6b4a35" />
          <rect x="262" y="144" width="16" height="5" fill="#5fb65f" />
          <rect x="264" y="140" width="12" height="5" fill="#76cc72" />
          <rect x="267" y="138" width="6" height="3" fill="#98e08f" />
          <rect x="266" y="143" width="2" height="2" fill="#173a29" />
          <rect x="272" y="143" width="2" height="2" fill="#173a29" />
          <rect x="288" y="146" width="4" height="4" fill="#fff2cf" />
          <rect x="289" y="148" width="2" height="2" fill="#ffd166" />
          <rect x="104" y="148" width="4" height="4" fill="#f7c7d4" />
          <rect x="105" y="150" width="2" height="2" fill="#fff2cf" />
          <rect x="236" y="142" width="4" height="4" fill="#ffd166" />
          <rect x="237" y="144" width="2" height="2" fill="#d97f2a" />
          <rect x="326" y="142" width="4" height="4" fill="#b7a5ff" />
          <rect x="327" y="144" width="2" height="2" fill="#fff2cf" />
        </g>

        {/* Trees & chest */}
        <Tree x={20} y={104} />
        <Tree x={48} y={98} />
        <Tree x={282} y={102} />
        <Tree x={318} y={96} />
        <Tree x={340} y={112} />
        <g>
          <rect x="222" y="136" width="16" height="11" fill="#9e3f3b" />
          <rect x="222" y="136" width="16" height="3" fill="#c95b4b" />
          <rect x="222" y="141" width="16" height="2" fill="#f0bf5c" />
          <rect x="228" y="139" width="4" height="6" fill="#ffd978" />
          <rect x="229" y="141" width="2" height="2" fill="#3a2930" />
        </g>

        {/* Campfire */}
        <g className="pq-fire">
          <rect x="52" y="133" width="12" height="3" fill="#4d352e" />
          <rect x="54" y="136" width="8" height="2" fill="#3b2822" />
          <rect x="56" y="127" width="4" height="7" fill="#ef6a4f" />
          <rect x="54" y="130" width="2" height="4" fill="#f7a34e" />
          <rect x="60" y="129" width="2" height="5" fill="#f7a34e" />
          <rect x="57" y="130" width="2" height="4" fill="#ffd166" />
          <rect x="56" y="116" width="3" height="8" fill="#8a7fa8" opacity="0.35" />
          <rect x="58" y="110" width="3" height="7" fill="#8a7fa8" opacity="0.25" />
          <rect x="60" y="102" width="2" height="8" fill="#8a7fa8" opacity="0.18" />
        </g>

        {/* Hero sprite */}
        <g className="pq-hero">
          <rect x="190" y="141" width="14" height="2" fill="#241d3e" opacity="0.35" />
          <rect x="193" y="133" width="3" height="6" fill="#292147" />
          <rect x="199" y="133" width="3" height="6" fill="#292147" />
          <rect x="191" y="137" width="4" height="2" fill="#17132c" />
          <rect x="199" y="137" width="4" height="2" fill="#17132c" />
          <rect x="192" y="127" width="10" height="7" fill="#3fb9ad" />
          <rect x="192" y="132" width="10" height="2" fill="#f2c14e" />
          <rect x="201" y="128" width="3" height="4" fill="#f2bf96" />
          <rect x="194" y="122" width="7" height="6" fill="#f2bf96" />
          <rect x="198" y="124" width="1" height="1" fill="#1a162e" />
          <rect x="192" y="122" width="11" height="2" fill="#d8555d" />
          <rect x="194" y="119" width="7" height="4" fill="#ef6a5b" />
          <rect x="199" y="116" width="4" height="3" fill="#ffd166" />
          <rect x="192" y="126" width="10" height="2" fill="#2c726c" />
        </g>

        {/* Fireflies */}
        <g fill="#ffe9a6" className="pq-fireflies">
          <rect x="140" y="114" width="2" height="2" />
          <rect x="176" y="106" width="2" height="2" />
          <rect x="238" y="122" width="2" height="2" />
          <rect x="76" y="124" width="2" height="2" />
          <rect x="268" y="130" width="2" height="2" />
        </g>
      </svg>

      <div className="pq-world-chip pq-world-chip--tl">WEEK 51 · MOSSFELL KINGDOM</div>
      <div className="pq-world-chip pq-world-chip--tr"><i />LIVE · {clock}</div>
      <div className="pq-world-banner">
        <span className="pq-banner-sprite" aria-hidden><i /><i /><i /><i /></span>
        <div>
          <b>{D.task}</b>
          <em>Now tracking · {D.project}</em>
        </div>
        <span className="pq-banner-tag">+49m</span>
      </div>
      <div className="pq-world-combo">
        <span>COMBO</span>
        <b>x{D.streak}</b>
        <div aria-hidden><i /><i /><i /><i /><i /></div>
      </div>
    </div>
  );
}

function PixelItem({ color, kind }: { color: string; kind: string }) {
  return (
    <span className={`pq-item pq-item--${kind}`} style={{ background: `${color}26`, borderColor: `${color}80` }}>
      <i style={{ background: color }} />
    </span>
  );
}

export default function PixelQuest() {
  const t = useLabTimer(D.timerStart);
  const maxHours = Math.max(...D.hours);
  const schedule = D.schedule.slice(0, 5);

  return (
    <div className="pq">
      <header className="pq-top">
        <Link prefetch={false} href={BASE} className="pq-brand">
          <span className="pq-crest" aria-hidden><i /><i /><i /><i /><i /></span>
          <b>KAIROS<span>QUEST</span></b>
        </Link>
        <nav className="pq-nav">
          {NAV.map(([label, suffix], i) => (
            <Link prefetch={false} key={label} href={`${BASE}${suffix}`} className={i === 0 ? "is-on" : ""}>{label}</Link>
          ))}
        </nav>
        <div className="pq-hud">
          <span className="pq-hud-chip"><i className="pq-coin" />1,240</span>
          <span className="pq-hud-chip">LV 12</span>
          <span className="pq-hud-chip pq-hud-hearts" aria-label="Three hearts">♥♥♥</span>
          <Link prefetch={false} href={`${BASE}/settings`} className="pq-avatar">AR</Link>
        </div>
      </header>

      <div className="pq-ticker" aria-hidden>
        <span className="pq-ticker-star">✦</span>
        <div className="pq-ticker-track">
          <span>WEEK 51 · DEC 14–20</span><i />
          <span>{D.today} TODAY</span><i />
          <span>42h 45m WEEK</span><i />
          <span>9 DAY STREAK</span><i />
          <span>6/10 QUESTS ON PACE</span><i />
          <span>NEXT REWARD 3h 15m</span><i />
          <span>SYNC OK</span>
        </div>
        <span className="pq-ticker-end">PRESS START</span>
      </div>

      <main className="pq-main">
        {/* Top HUD band */}
        <section className="pq-topband">
          <section className="pq-panel pq-player pq-player--wide">
            <div className="pq-panel-h">
              <b><i className="pq-pip is-gold" />PLAYER 1</b>
              <span className="pq-chip">LV 12</span>
            </div>
            <div className="pq-player-body">
              <div className="pq-portrait" aria-hidden>
                <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
                  <rect width="32" height="32" fill="#2c2758" />
                  <rect x="4" y="4" width="24" height="4" fill="#3b3373" />
                  <rect x="4" y="24" width="24" height="4" fill="#1b1739" />
                  <rect x="9" y="11" width="14" height="12" fill="#f2bf96" />
                  <rect x="11" y="17" width="2" height="2" fill="#241c3d" />
                  <rect x="19" y="17" width="2" height="2" fill="#241c3d" />
                  <rect x="14" y="21" width="4" height="1" fill="#b06a54" />
                  <rect x="8" y="10" width="16" height="3" fill="#d8555d" />
                  <rect x="10" y="6" width="12" height="5" fill="#ef6a5b" />
                  <rect x="20" y="5" width="4" height="3" fill="#ffd166" />
                  <rect x="9" y="23" width="14" height="5" fill="#3fb9ad" />
                  <rect x="13" y="23" width="5" height="5" fill="#2b857e" />
                  <rect x="4" y="18" width="4" height="2" fill="#ffd166" />
                  <rect x="24" y="12" width="3" height="3" fill="#ffe9a6" />
                </svg>
              </div>
              <div className="pq-player-center">
                <div className="pq-hero-id">
                  <b>Alex Rivera</b>
                  <span>Time Mage · Guild of Focus</span>
                  <div className="pq-hero-tags">
                    <em>PRO</em><em>RANK A</em><em>FOCUS +</em>
                  </div>
                </div>
                <div className="pq-bars">
                  <div className="pq-bar-row">
                    <span>HP</span>
                    <div className="pq-bar pq-bar--hp"><i style={{ width: "82%" }} /></div>
                    <b>{D.today} / 1h</b>
                  </div>
                  <div className="pq-bar-row">
                    <span>MP</span>
                    <div className="pq-bar pq-bar--mp"><i style={{ width: "100%" }} /></div>
                    <b>{D.streak} day streak</b>
                  </div>
                  <div className="pq-bar-row">
                    <span>XP</span>
                    <div className="pq-bar pq-bar--xp"><i style={{ width: "96%" }} /></div>
                    <b>42h 45m</b>
                  </div>
                </div>
              </div>
              <div className="pq-charms">
                <span className="pq-charms-label">ACTIVE CHARMS</span>
                <div className="pq-charms-row">
                  <div>
                    <span className="pq-charm is-flame" aria-hidden><i /><i /><i /></span>
                    <b>Streak</b><em>x{D.streak}</em>
                  </div>
                  <div>
                    <span className="pq-charm is-star" aria-hidden><i /></span>
                    <b>Directed</b><em>100%</em>
                  </div>
                  <div>
                    <span className="pq-charm is-shield" aria-hidden><i /></span>
                    <b>On track</b><em>6/10</em>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="pq-panel pq-timer-panel">
            <div className="pq-panel-h">
              <b><i className="pq-pip is-green" />LIVE TIMER</b>
              <span className="pq-chip pq-chip--green">AUTO-SAVE</span>
            </div>
            <div className="pq-timer pq-timer--panel">
              <div className="pq-timer-top">
                <span className="pq-live"><i />NOW TRACKING</span>
                <span className="pq-timer-proj"><i style={{ background: "#ff9f43" }} />{D.project}</span>
              </div>
              <div className="pq-clock">{t.clock}</div>
              <div className="pq-timer-progress"><i /></div>
              <div className="pq-timer-meta">Started 15:00 · 26% of 2h · target 17:00</div>
              <div className="pq-btns">
                <button className="is-primary" type="button" onClick={t.toggle}>
                  {t.running ? <Pause size={11} /> : <Play size={11} />}
                  {t.running ? "PAUSE" : "RESUME"}
                </button>
                <button type="button" onClick={t.stop}><Square size={9} /> STOP</button>
              </div>
            </div>
          </section>

          <section className="pq-panel pq-save">
            <div className="pq-panel-h">
              <b><i className="pq-pip is-gold" />SAVE FILE</b>
              <span className="pq-chip">SLOT 01</span>
            </div>
            <div className="pq-save-grid">
              <div><em>TODAY</em><b>{D.today}</b></div>
              <div><em>WEEK</em><b>42h 45m</b></div>
              <div><em>STREAK</em><b>9 days</b></div>
              <div><em>DIRECTED</em><b>100%</b></div>
              <div><em>SESSIONS</em><b>8</b></div>
              <div><em>GOALS</em><b>6/10</b></div>
              <div><em>AVG DAY</em><b>6h 06m</b></div>
              <div><em>BEST DAY</em><b>Thu 8.1h</b></div>
            </div>
            <div className="pq-save-foot"><span className="pq-blink">●</span> AUTO-SAVED · SYNC CRYSTAL CHARGED</div>
          </section>
        </section>

        {/* Middle band — overworld + quest log */}
        <section className="pq-midband">
          <section className="pq-panel pq-world-panel">
            <div className="pq-panel-h">
              <b><i className="pq-pip is-coral" />OVERWORLD · MOSSFELL</b>
              <span className="pq-chip">ROUTE 51 · 3/5 CHESTS</span>
            </div>
            <PixelWorld clock={t.clock} />
          </section>

          <div className="pq-midright">
            <section className="pq-panel pq-log">
              <div className="pq-panel-h">
                <b><i className="pq-pip is-teal" />TODAY&apos;S QUEST LOG</b>
                <Link prefetch={false} href={`${BASE}/calendar`}>MAP →</Link>
              </div>
              <div className="pq-log-list">
                {schedule.map((s) => (
                  <div className={`pq-log-row ${s.live ? "is-live" : ""}`} key={s.start + s.name}>
                    <span className="pq-log-time">{s.start}</span>
                    <span className="pq-log-flag" style={{ background: s.color }} />
                    <span className="pq-log-name">
                      <b>{s.name}</b>
                      <em>{s.project}</em>
                    </span>
                    <span className="pq-log-end">{s.live ? "NOW" : s.end}</span>
                  </div>
                ))}
              </div>
              <div className="pq-log-foot">
                <span>49m explored today · 82% of 1h</span>
                <span className="pq-gold">+73% vs yesterday</span>
              </div>
            </section>

            <section className="pq-panel pq-bounties">
              <div className="pq-panel-h">
                <b><i className="pq-pip is-orange" />TODAY&apos;S BOUNTIES</b>
                <span className="pq-chip">3/5</span>
              </div>
              <div className="pq-bounty-list">
                {[
                  { name: "Track 1 hour", pct: 82, reward: "+200 XP", color: "#ef6a5b" },
                  { name: "Log 5 sessions", pct: 100, reward: "+150 XP", color: "#7bd389" },
                  { name: "2 focus blocks", pct: 40, reward: "+300 XP", color: "#ffd166" },
                ].map((b) => (
                  <div className="pq-bounty-row" key={b.name}>
                    <span className="pq-bounty-name">{b.name}</span>
                    <span className="pq-bounty-bar"><i style={{ width: `${b.pct}%`, background: b.color }} /></span>
                    <em>{b.pct}%</em>
                    <span className="pq-bounty-xp">{b.reward}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>

        {/* Bottom command deck */}
        <section className="pq-botband">
          <section className="pq-panel pq-week">
            <div className="pq-panel-h">
              <b><i className="pq-pip is-violet" />WEEKLY ROUTE · 42H 45M</b>
              <span className="pq-chip pq-chip--green">↑ 202%</span>
            </div>
            <div className="pq-guild">
              <div className="pq-guild-head">
                <span>MAIN QUEST</span>
                <b>Move the startup forward</b>
                <em>82% · +500 XP</em>
              </div>
              <div className="pq-guild-bar"><i style={{ width: "82%" }} /></div>
            </div>
            <div className="pq-days">
              {D.hours.map((v, i) => {
                const today = i === 6;
                const peak = i === 3;
                return (
                  <Link prefetch={false} key={D.days[i]} href={`${BASE}/analytics`} className={`pq-day ${today ? "is-today" : ""} ${peak ? "is-peak" : ""}`}>
                    <span className="pq-day-name">{D.days[i]}</span>
                    <span className="pq-day-icon" aria-hidden><i /><i /><i /></span>
                    <b>{v}h</b>
                    <span className="pq-day-track"><i style={{ height: `${Math.round((v / maxHours) * 100)}%` }} /></span>
                    <em>{today ? "NOW" : peak ? "PEAK" : `${14 + i} DEC`}</em>
                  </Link>
                );
              })}
            </div>
            <div className="pq-week-foot">
              <span>7/7 days</span>
              <span>Avg 6h 06m</span>
              <span className="pq-gold">Best: Thu 8h 06m</span>
            </div>
          </section>

          <section className="pq-panel pq-inventory">
            <div className="pq-panel-h">
              <b><i className="pq-pip is-orange" />INVENTORY · PROJECTS</b>
              <Link prefetch={false} href={`${BASE}/projects`}>BAG →</Link>
            </div>
            <div className="pq-inv-list">
              {D.projects.map((p, i) => (
                <div className="pq-inv-row" key={p.name}>
                  <PixelItem color={p.color} kind={["gem", "orb", "leaf", "coin", "star"][i] ?? "gem"} />
                  <div className="pq-inv-main">
                    <div className="pq-inv-top"><b>{p.name}</b><span>{p.time} · {p.pct}%</span></div>
                    <div className="pq-inv-bar"><i style={{ width: `${p.pct}%`, background: p.color }} /></div>
                  </div>
                </div>
              ))}
            </div>
            <div className="pq-inv-foot"><span>5/5 slots equipped</span><span className="pq-gold">Top: 58%</span></div>
          </section>

          <section className="pq-panel pq-quests">
            <div className="pq-panel-h">
              <b><i className="pq-pip is-green" />SIDE QUESTS · HABITS</b>
              <Link prefetch={false} href={`${BASE}/goals`}>LOG →</Link>
            </div>
            <div className="pq-quest-list">
              {D.habits.slice(0, 5).map((h) => (
                <div className="pq-quest-row" key={h.name}>
                  <span className={`pq-check ${h.pct > 50 ? "is-done" : ""}`} aria-hidden />
                  <span className="pq-quest-name">{h.name}</span>
                  <span className="pq-quest-dots" aria-hidden>
                    {h.cells.slice(-7).map((v, i) => <i key={i} className={v > 0 ? "is-on" : ""} />)}
                  </span>
                  <span className="pq-quest-streak">x{h.streak}</span>
                </div>
              ))}
            </div>
            <div className="pq-quest-foot"><span>5 active · 6/10 on track</span><span>Best streak x9</span></div>
          </section>

          <section className="pq-panel pq-achievements">
            <div className="pq-panel-h">
              <b><i className="pq-pip is-gold" />TROPHIES · 4/12</b>
              <Link prefetch={false} href={`${BASE}/analytics`}>ALL →</Link>
            </div>
            <div className="pq-trophies">
              {[
                { icon: "medal", name: "Early Bird", sub: "5 mornings" },
                { icon: "flame", name: "Hot Streak", sub: "x9 days" },
                { icon: "crown", name: "42h Week", sub: "Rank A" },
                { icon: "star", name: "Laser Focus", sub: "100%" },
              ].map((t) => (
                <div className="pq-trophy" key={t.name}>
                  <span className={`pq-trophy-ic is-${t.icon}`} aria-hidden><i /><i /><i /></span>
                  <b>{t.name}</b>
                  <em>{t.sub}</em>
                </div>
              ))}
            </div>
            <div className="pq-trophy-foot"><span>4 of 12 unlocked</span><span className="pq-gold">Next: 50h week</span></div>
          </section>
        </section>
      </main>
      <LabSwitcher />
    </div>
  );
}

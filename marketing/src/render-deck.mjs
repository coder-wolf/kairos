import { chromium } from "../../web/node_modules/playwright-core/index.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const OUT = path.join(ROOT, "marketing", "deck");
const SLIDES_DIR = path.join(OUT, "slides");
fs.mkdirSync(SLIDES_DIR, { recursive: true });

const read = (rel) => fs.readFileSync(path.join(ROOT, rel));
const dataUri = (rel, mime = "image/png") =>
  `data:${mime};base64,${read(rel).toString("base64")}`;
const fontUri = (rel) =>
  `data:font/woff2;base64,${read(rel).toString("base64")}`;

const IMG = {
  logo: dataUri("web/public/brand/kairos-mark.png"),
  dashboard: dataUri("marketing/src/deck-assets/dashboard.jpg", "image/jpeg"),
  timer: dataUri("marketing/src/deck-assets/timer.jpg", "image/jpeg"),
  calendar: dataUri("marketing/src/deck-assets/calendar.jpg", "image/jpeg"),
  goals: dataUri("marketing/src/deck-assets/goals.jpg", "image/jpeg"),
  macTimer: dataUri("marketing/src/deck-assets/mac-timer.jpg", "image/jpeg"),
  macMenubar: dataUri("marketing/src/deck-assets/mac-menubar.jpg", "image/jpeg"),
  macPopover: dataUri("marketing/src/deck-assets/mac-popover.jpg", "image/jpeg"),
  sage: dataUri("web/docs/screenshots/mobile/sage-lcd.webp", "image/webp"),
  amber: dataUri("web/docs/screenshots/mobile/amber-crt.webp", "image/webp"),
  glass: dataUri("web/docs/screenshots/mobile/glass-obsidian.webp", "image/webp"),
};

const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.72' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.5'/></svg>`,
)}")`;

const dialSvg = (size, color = "rgba(23,20,15,.4)", handColor = null, stroke = 1.4) => {
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const major = i % 5 === 0;
    const angle = (i * 6 * Math.PI) / 180;
    const r1 = major ? 166 : 174;
    const r2 = 188;
    const x1 = 200 + Math.sin(angle) * r1;
    const y1 = 200 - Math.cos(angle) * r1;
    const x2 = 200 + Math.sin(angle) * r2;
    const y2 = 200 - Math.cos(angle) * r2;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${major ? stroke * 1.6 : stroke}" stroke-linecap="round"/>`;
  }).join("");
  const hand = handColor ?? color;
  return `<svg width="${size}" height="${size}" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;">
    <circle cx="200" cy="200" r="196" stroke="${color}" stroke-width="${stroke}"/>
    <circle cx="200" cy="200" r="150" stroke="${color}" stroke-width="${stroke}" opacity=".6"/>
    ${ticks}
    <line x1="200" y1="200" x2="200" y2="70" stroke="${hand}" stroke-width="${stroke * 2.4}" stroke-linecap="round"/>
    <line x1="200" y1="200" x2="276" y2="162" stroke="${hand}" stroke-width="${stroke * 2}" stroke-linecap="round"/>
    <circle cx="200" cy="200" r="9" fill="${hand}"/>
  </svg>`;
};

const CSS = `
@font-face { font-family: 'Manrope'; font-style: normal; font-weight: 200 800; src: url(${fontUri("marketing/src/fonts/manrope.woff2")}) format('woff2'); }
@font-face { font-family: 'Instrument Serif'; font-style: normal; font-weight: 400; src: url(${fontUri("marketing/src/fonts/instrument-serif.woff2")}) format('woff2'); }
@font-face { font-family: 'Instrument Serif'; font-style: italic; font-weight: 400; src: url(${fontUri("marketing/src/fonts/instrument-serif-italic.woff2")}) format('woff2'); }
@font-face { font-family: 'Geist Mono'; font-style: normal; font-weight: 100 900; src: url(${fontUri("marketing/src/fonts/geist-mono.woff2")}) format('woff2'); }

:root {
  --paper: #f3ecde;
  --paper-2: #ebe1cf;
  --paper-3: #dfd3bd;
  --cream: #faf5ea;
  --ink: #17140f;
  --ink-soft: #443c31;
  --mute: rgba(23,20,15,.64);
  --faint: rgba(23,20,15,.44);
  --rule: rgba(23,20,15,.24);
  --rule-soft: rgba(23,20,15,.12);
  --verm: #d95332;
  --cobalt: #1e44c6;
  --forest: #1d4639;
  --ochre: #c6912b;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #1a1712; }
body { font-family: 'Manrope', -apple-system, sans-serif; color: var(--ink); -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }

.slide { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: var(--paper); color: var(--ink); isolation: isolate; }
.slide * { box-sizing: border-box; }
.slide .serif { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; }
.slide .mono { font-family: 'Geist Mono', monospace; font-weight: 500; letter-spacing: .15em; text-transform: uppercase; }
.slide .row { display: flex; align-items: center; }
.slide .between { justify-content: space-between; }
.slide .ital { font-style: italic; }
.slide .grain { position: absolute; inset: 0; z-index: 90; pointer-events: none; opacity: .12; mix-blend-mode: multiply; background-image: ${NOISE}; background-size: 220px 220px; }
.slide .paper-wash { position: absolute; inset: 0; z-index: 0; pointer-events: none; background:
  radial-gradient(ellipse 60% 50% at 16% 0%, rgba(255,255,255,.45), transparent 70%),
  radial-gradient(ellipse 55% 50% at 100% 100%, rgba(164,128,76,.13), transparent 72%); }
.gridlines { position: absolute; inset: 0; pointer-events: none; background-image: linear-gradient(90deg, rgba(23,20,15,.055) 1px, transparent 1px); background-size: calc(100% / 12) 100%; }
.rule-h { height: 1px; background: var(--rule); }
.rule-ink { height: 1.5px; background: var(--ink); }
.rule-soft { height: 1px; background: var(--rule-soft); }

.masthead { position: absolute; left: 64px; right: 64px; top: 34px; z-index: 50; display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 1.5px solid var(--ink); padding-bottom: 13px; }
.mast-brand { display: flex; align-items: center; gap: 13px; }
.mast-brand img { width: 38px; height: 38px; border-radius: 11px; box-shadow: 0 3px 8px rgba(23,20,15,.25); }
.mast-name { font-size: 19px; font-weight: 800; letter-spacing: .24em; line-height: 1; }
.mast-sub { margin-top: 4px; font-size: 8px; letter-spacing: .2em; color: var(--mute); }
.mast-right { display: flex; align-items: center; gap: 28px; font-size: 8.5px; color: var(--mute); padding-bottom: 2px; }
.mast-right .issue { color: var(--verm); font-weight: 700; }

.folio { position: absolute; left: 64px; right: 64px; bottom: 28px; z-index: 50; display: flex; align-items: center; justify-content: space-between; gap: 24px; border-top: 1px solid var(--rule); padding-top: 12px; font-family: 'Geist Mono', monospace; font-size: 8px; letter-spacing: .17em; text-transform: uppercase; color: var(--faint); }
.folio .num { color: var(--ink); font-size: 10px; font-weight: 700; letter-spacing: .1em; }

.on-color { color: var(--cream); }
.on-color .masthead { border-color: rgba(250,245,234,.75); color: var(--cream); }
.on-color .mast-sub, .on-color .mast-right { color: rgba(250,245,234,.7); }
.on-color .mast-right .issue { color: var(--cream); }
.on-color .folio { border-color: rgba(250,245,234,.32); color: rgba(250,245,234,.68); }
.on-color .folio .num { color: var(--cream); }
.on-color .rule-h, .on-color .rule-soft { background: rgba(250,245,234,.26); }
.verm-page .mast-right { color: rgba(23,20,15,.78); }
.verm-page .mast-right .issue { color: var(--ink); font-weight: 700; }
.verm-page .folio { color: rgba(23,20,15,.62); }
.verm-page .folio .num { color: var(--ink); }
.on-color .gridlines { background-image: linear-gradient(90deg, rgba(250,245,234,.08) 1px, transparent 1px); }

.kicker { display: inline-flex; align-items: center; gap: 11px; font-family: 'Geist Mono', monospace; font-size: 9.5px; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; }
.kicker::before { content: ''; width: 24px; height: 1px; background: currentColor; opacity: .7; }
.dropcap { float: left; font-family: 'Instrument Serif', Georgia, serif; font-size: 92px; line-height: .78; padding-right: 10px; padding-top: 8px; color: var(--verm); }
.body-copy { font-size: 16.5px; line-height: 1.66; color: var(--ink-soft); }
.body-copy p + p { margin-top: 12px; }

.plate { position: relative; background: #fcf8f0; padding: 14px; border: 1px solid rgba(23,20,15,.2); box-shadow: 0 2px 3px rgba(50,35,15,.12), 0 30px 52px -30px rgba(50,35,15,.52); }
.plate img { display: block; width: 100%; height: auto; border: 1px solid rgba(23,20,15,.16); }
.caption { margin-top: 11px; display: flex; justify-content: space-between; gap: 16px; font-family: 'Geist Mono', monospace; font-size: 8px; letter-spacing: .15em; text-transform: uppercase; color: var(--mute); }
.caption b { color: var(--ink); font-weight: 600; }
.tape { position: absolute; width: 106px; height: 26px; background: rgba(204,186,146,.82); border: 1px solid rgba(99,79,44,.18); box-shadow: 0 2px 4px rgba(50,35,15,.16); opacity: .78; z-index: 5; }

.swatch { display: inline-flex; align-items: center; gap: 8px; font-family: 'Geist Mono', monospace; font-size: 8px; letter-spacing: .13em; text-transform: uppercase; color: var(--mute); }
.swatch i { width: 12px; height: 12px; border-radius: 50%; display: inline-block; border: 1px solid rgba(23,20,15,.2); }

.phone { position: relative; padding: 6px; border-radius: 45px; background: linear-gradient(145deg, #f1f1f6 0%, #a9abb6 12%, #5a5c68 28%, #242630 48%, #12141b 62%, #474a56 80%, #c4c6d0 100%); box-shadow: 0 34px 64px -28px rgba(40,28,12,.65), 0 12px 24px -12px rgba(40,28,12,.55), inset 0 1px 0 rgba(255,255,255,.34), inset 0 -1px 0 rgba(0,0,0,.55); }
.phone-inner { border-radius: 40px; padding: 5px; background: linear-gradient(180deg, #14161c, #08090c); box-shadow: inset 0 1px 0 rgba(255,255,255,.1); }
.phone-screen { position: relative; overflow: hidden; border-radius: 36px; background: #000; box-shadow: inset 0 0 0 1px rgba(0,0,0,.7); }
.phone-screen img { display: block; width: 100%; height: auto; }
.phone-screen::after { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: 36px; background: linear-gradient(115deg, rgba(255,255,255,.18), rgba(255,255,255,.035) 20%, transparent 34%, transparent 72%, rgba(255,255,255,.07) 86%, transparent); opacity: .55; mix-blend-mode: screen; box-shadow: inset 0 0 1px rgba(255,255,255,.2), inset 0 0 22px rgba(0,0,0,.38); }
.phone-hole { position: absolute; z-index: 3; top: 11px; left: 50%; width: 11px; height: 11px; margin-left: -5.5px; border-radius: 50%; background: #020307; box-shadow: inset 0 0 0 1px rgba(255,255,255,.16), 0 0 0 1px rgba(0,0,0,.7); }
.phone-btn { position: absolute; width: 4px; border-radius: 3px; background: linear-gradient(180deg, #e4e5eb, #7c7f8b 24%, #30323c 58%, #8f929f); box-shadow: inset 1px 0 0 rgba(255,255,255,.32), 0 1px 2px rgba(0,0,0,.65); }
.phone-btn.l1 { left: -3px; top: 19%; height: 34px; }
.phone-btn.l2 { left: -3px; top: 28%; height: 54px; }
.phone-btn.r1 { right: -3px; top: 23%; height: 66px; }

.pill { display: inline-flex; align-items: center; border-radius: 999px; font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; padding: 13px 19px; }
.pill-ink { background: var(--ink); color: var(--cream); }
.pill-cream { background: var(--cream); color: var(--ink); }
.pill-verm { background: var(--verm); color: var(--cream); }

/* ---------- deck shell ---------- */
html.deck-mode, html.deck-mode body { height: 100%; overflow: hidden; background: #12100d; }
.deck-stage { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; background: #12100d; }
.deck-frame { position: relative; width: 1920px; height: 1080px; transform-origin: center center; background: var(--paper); }
.deck-frame .slide { position: absolute; inset: 0; opacity: 0; visibility: hidden; transform: translateY(12px); transition: opacity .42s ease, transform .55s cubic-bezier(.22,1,.36,1), visibility .42s; }
.deck-frame .slide.active { opacity: 1; visibility: visible; transform: none; z-index: 2; }
.deck-frame .slide .reveal { opacity: 0; transform: translateY(12px); transition: opacity .55s ease, transform .7s cubic-bezier(.22,1,.36,1); }
.deck-frame .slide.active .reveal { opacity: 1; transform: none; }
.deck-hud { position: fixed; right: 24px; bottom: 18px; z-index: 200; display: flex; align-items: center; gap: 12px; font-family: 'Geist Mono', monospace; font-size: 9.5px; letter-spacing: .17em; text-transform: uppercase; color: rgba(250,245,234,.7); background: rgba(23,20,15,.72); border: 1px solid rgba(250,245,234,.18); padding: 8px 12px; border-radius: 999px; backdrop-filter: blur(12px); user-select: none; }
.deck-hud b { color: var(--cream); font-weight: 600; }
.deck-progress { position: fixed; left: 0; right: 0; bottom: 0; height: 2px; background: rgba(250,245,234,.1); z-index: 200; }
.deck-progress i { display: block; height: 100%; width: 0; background: var(--verm); transition: width .35s ease; }

/* ---------- static export ---------- */
body.export { width: 1920px; background: #f3ecde; overflow: visible; }
body.export .deck-stage { position: static; display: block; background: none; }
body.export .deck-frame { position: static; width: 1920px; height: auto; transform: none !important; background: none; }
body.export .deck-frame .slide { position: relative; opacity: 1 !important; visibility: visible !important; transform: none !important; transition: none !important; break-after: page; page-break-after: always; }
body.export .deck-frame .slide:last-child { break-after: auto; page-break-after: auto; }
body.export .deck-frame .slide .reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
body.export .deck-hud, body.export .deck-progress { display: none !important; }
@page { size: 1920px 1080px; margin: 0; }
@media print {
  html, body { width: 1920px !important; height: auto !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; background: #f3ecde !important; }
  .deck-frame .slide { break-after: page; page-break-after: always; }
  .deck-frame .slide:last-child { break-after: auto; page-break-after: auto; }
}
`;

const masthead = (right, issue = "", onColor = false) => `
  <div class="masthead">
    <div class="mast-brand">
      <img src="${IMG.logo}" alt="">
      <div>
        <div class="mast-name">KAIROS</div>
        <div class="mast-sub mono" ${onColor ? 'style="color:rgba(250,245,234,.72)"' : ""}>The Time Issue</div>
      </div>
    </div>
    <div class="mast-right mono" ${onColor ? 'style="color:rgba(250,245,234,.72)"' : ""}>
      ${issue ? `<span class="issue">${issue}</span>` : ""}
      <span>${right}</span>
    </div>
  </div>`;

const folio = (page, left, right, onColor = false) => `
  <div class="folio" ${onColor ? 'style="color:rgba(250,245,234,.68)"' : ""}>
    <span>${left}</span>
    <span>${right}</span>
    <span class="num" ${onColor ? 'style="color:#faf5ea"' : ""}>${page}</span>
  </div>`;

const slide = (inner, cls = "", name = "", label = "") => `
<section class="slide ${cls}" data-name="${name}" aria-label="${label}">
<div class="paper-wash"></div>
${inner}
<div class="grain"></div>
</section>`;

const plate = (src, captionTitle, captionMeta, style = "", imgStyle = "") => `
  <div class="plate" style="${style}">
    <img src="${src}" alt="" style="${imgStyle}">
    <div class="caption"><span><b>${captionTitle}</b></span><span>${captionMeta}</span></div>
  </div>`;

const phone = (src, style = "") => `
  <div class="phone" style="${style}">
    <span class="phone-btn l1"></span><span class="phone-btn l2"></span><span class="phone-btn r1"></span>
    <div class="phone-inner">
      <div class="phone-screen">
        <span class="phone-hole"></span>
        <img src="${src}" alt="">
      </div>
    </div>
  </div>`;

// ---------------------------------------------------------------------------
// 01 — Cover: The Time Issue
// ---------------------------------------------------------------------------
const slide1 = slide(`
  <div class="gridlines" style="opacity:.9;"></div>
  ${masthead("Campaign Presentation · 2026", "Vol. 01")}
  <div style="position:absolute;right:-90px;top:160px;opacity:.75;z-index:1;">${dialSvg(700, "rgba(23,20,15,.13)", "rgba(217,83,50,.28)", 1.2)}</div>
  <div class="reveal" style="position:absolute;left:62px;top:166px;width:920px;z-index:10;">
    <div class="kicker" style="color:var(--verm);">A campaign by Kairos</div>
    <div class="serif" style="margin-top:12px;font-size:208px;line-height:.8;letter-spacing:-.03em;">
      <div>The</div>
      <div>Time</div>
      <div class="ital" style="color:var(--verm);margin-left:140px;font-size:232px;line-height:.78;">Issue.</div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:74px;top:752px;width:690px;z-index:12;">
    <div class="rule-ink" style="width:56px;height:3px;background:var(--verm);border:0;"></div>
    <div class="serif" style="margin-top:18px;font-size:43px;line-height:1.08;letter-spacing:-.012em;">A day, accounted for.</div>
    <div class="body-copy" style="margin-top:12px;max-width:600px;font-size:18px;">A calm campaign for people who want to know where the hours went — and whether the week matched their intent.</div>
    <div class="row" style="margin-top:20px;gap:12px;">
      <span class="pill pill-ink">Start tracking free →</span>
      <span class="mono" style="font-size:8.5px;color:var(--mute);">kairos-app.live</span>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:1030px;top:176px;width:820px;transform:rotate(2.2deg);z-index:10;">
    <div style="position:absolute;left:-46px;top:-34px;width:520px;height:330px;background:var(--cobalt);z-index:-1;"></div>
    <div style="position:absolute;right:-36px;bottom:-38px;width:250px;height:250px;border-radius:50%;border:1.5px solid var(--verm);z-index:-1;"></div>
    <div class="plate">
      <span class="tape" style="left:-32px;top:-16px;transform:rotate(-24deg);"></span>
      <span class="tape" style="right:48px;bottom:-15px;transform:rotate(5deg);"></span>
      <img src="${IMG.dashboard}" alt="" style="border:1px solid rgba(23,20,15,.18);">
      <div class="caption"><span><b>Fig. 01</b> — The week, visible</span><span>Kairos / Home</span></div>
    </div>
  </div>
  <div class="reveal serif" style="position:absolute;left:1150px;top:782px;width:590px;font-size:34px;line-height:1.16;color:var(--ink-soft);z-index:14;transform:rotate(-1deg);">“Know whether your hours matched your intent.”</div>
  <div style="position:absolute;right:92px;top:134px;width:112px;height:112px;border-radius:50%;background:var(--verm);color:var(--cream);display:flex;align-items:center;justify-content:center;text-align:center;font-family:'Geist Mono',monospace;font-size:7.5px;font-weight:600;letter-spacing:.12em;line-height:1.6;transform:rotate(8deg);z-index:16;box-shadow:0 8px 16px rgba(80,30,15,.22);">THE<br>TIME<br>ISSUE ✳</div>
  ${folio("01", "Kairos — The Time Issue", "Campaign 01 / 2026")}
`, "", "cover", "The Time Issue cover");

// ---------------------------------------------------------------------------
// 02 — Editor's Note / Insight
// ---------------------------------------------------------------------------
const slide2 = slide(`
  <div class="gridlines"></div>
  ${masthead("Campaign Presentation · 2026", "01 — Editor's note")}
  <div class="reveal" style="position:absolute;left:64px;top:132px;width:1560px;z-index:10;">
    <div class="kicker" style="color:var(--verm);">01 / Editor's note</div>
    <div class="serif" style="margin-top:12px;font-size:142px;line-height:.84;letter-spacing:-.03em;">
      <div>Busy is not</div>
      <div>the same as <span class="ital" style="color:var(--verm);">aligned.</span></div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:64px;top:438px;width:392px;z-index:10;">
    <div class="rule-h"></div>
    <div style="margin-top:16px;">
      <span class="dropcap">M</span>
      <p class="body-copy" style="font-size:17px;">ost trackers tell you how many hours you worked. They hand you a number and call it a day. But a full calendar can still be a week spent on the wrong things.</p>
      <p class="body-copy" style="font-size:17px;">Kairos asks a quieter, harder question: did your hours go where you meant them to?</p>
    </div>
    <div class="serif ital" style="margin-top:22px;font-size:31px;line-height:1.15;color:var(--ink);">The week is the score — not the noise.</div>
  </div>
  <div class="reveal" style="position:absolute;left:500px;top:438px;width:392px;height:520px;border-left:1px solid var(--rule);padding-left:32px;z-index:10;">
    <div class="rule-h"></div>
    <div class="mono" style="margin-top:16px;font-size:8px;color:var(--mute);">The gap</div>
    <p class="body-copy" style="margin-top:12px;font-size:17px;">A calendar fills. A to-do list clears. Whether those hours matched your intent stays invisible — until you can see the week as a whole.</p>
    <div style="margin-top:28px;padding:22px 22px 20px;border:1.5px solid var(--ink);background:var(--cream);">
      <div class="mono" style="font-size:8px;color:var(--verm);">The product question</div>
      <div class="serif" style="margin-top:10px;font-size:34px;line-height:1.05;">“Did this week go where you meant it to?”</div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:940px;top:438px;width:392px;height:520px;border-left:1px solid var(--rule);padding-left:32px;z-index:10;">
    <div class="rule-h"></div>
    <div class="mono" style="margin-top:16px;font-size:8px;color:var(--mute);">Three things we keep</div>
    ${[
      ["01", "Calm surfaces", "No gamified noise. The work stays in front."],
      ["02", "Honest record", "One-click timers and real entries — editable after the fact."],
      ["03", "A week in view", "Patterns over days. Intent over activity."],
    ].map(([n, t, b]) => `<div style="margin-top:18px;border-top:1px solid var(--rule-soft);padding-top:12px;"><div class="row" style="gap:12px;align-items:baseline;"><span class="mono" style="font-size:8px;color:var(--verm);">${n}</span><span style="font-family:'Manrope';font-size:14px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;">${t}</span></div><div style="margin-top:5px;font-size:14.5px;line-height:1.5;color:var(--mute);">${b}</div></div>`).join("")}
  </div>
  <div class="reveal" style="position:absolute;left:1392px;top:462px;width:462px;z-index:12;transform:rotate(-2.2deg);">
    <div style="position:absolute;left:-22px;top:-26px;width:280px;height:220px;background:var(--paper-2);z-index:-1;"></div>
    ${plate(IMG.timer, "Fig. 02", "Focus / Timer")}
    <div class="mono" style="margin-top:16px;font-size:8px;color:var(--mute);line-height:1.8;">Real product, printed small.<br>No mock UI. No stock photography.</div>
  </div>
  ${folio("02", "Editor's note", "The question behind the product")}
`, "", "editors-note", "Editor's note");

// ---------------------------------------------------------------------------
// 03 — Audience / The Readers
// ---------------------------------------------------------------------------
const reader = (initial, color, num, role, title, body, tension) => `
  <div style="position:relative;border-top:4px solid ${color};padding-top:22px;">
    <div class="row between" style="align-items:flex-start;">
      <div class="serif" style="font-size:118px;line-height:.72;color:${color};">${initial}</div>
      <div class="mono" style="font-size:8px;color:var(--mute);padding-top:6px;">${num} / ${role}</div>
    </div>
    <div class="serif" style="margin-top:20px;font-size:49px;line-height:1.0;letter-spacing:-.015em;">${title}</div>
    <p class="body-copy" style="margin-top:16px;font-size:17px;min-height:78px;">${body}</p>
    <div style="margin-top:20px;border-top:1px solid var(--rule);padding-top:16px;">
      <div class="mono" style="font-size:8px;color:var(--faint);">The tension</div>
      <div class="serif ital" style="margin-top:8px;font-size:29px;line-height:1.13;">${tension}</div>
    </div>
  </div>`;

const slide3 = slide(`
  <div class="gridlines"></div>
  ${masthead("Campaign Presentation · 2026", "02 — The readers")}
  <div class="reveal" style="position:absolute;left:64px;top:134px;width:1260px;z-index:10;">
    <div class="kicker" style="color:var(--verm);">02 / The readers</div>
    <div class="serif" style="margin-top:12px;font-size:148px;line-height:.84;letter-spacing:-.03em;">
      <div>Three people,</div>
      <div class="ital" style="color:var(--verm);">one question.</div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:1410px;top:300px;width:430px;z-index:10;border-left:1px solid var(--rule);padding-left:28px;">
    <div class="mono" style="font-size:8px;color:var(--mute);">Who it's for</div>
    <p class="body-copy" style="margin-top:12px;font-size:17.5px;">People who care where their attention goes — and want a record that respects it.</p>
    <div class="serif ital" style="margin-top:18px;font-size:27px;line-height:1.15;color:var(--ink-soft);">Calm, precise, personal.</div>
  </div>
  <div class="reveal" style="position:absolute;left:64px;right:64px;top:476px;display:flex;gap:52px;z-index:10;">
    <div style="flex:1;">${reader("S", "var(--verm)", "01", "Solo founder", "The solo founder", "Know whether the hours went to the thing you said mattered.", "Activity is visible. Strategy isn't.")}</div>
    <div style="flex:1;">${reader("P", "var(--cobalt)", "02", "Consultant", "The independent consultant", "A precise, calm record of the week across clients — and everything between.", "Billable is clear. The rest disappears.")}</div>
    <div style="flex:1;">${reader("D", "var(--forest)", "03", "Student", "The intentional student", "Prove you're putting in the hours — not just planning to.", "Planning feels like progress. Minutes tell the truth.")}</div>
  </div>
  ${folio("03", "The readers", "Solo founders · Consultants · Intentional students")}
`, "", "audience", "The readers");

// ---------------------------------------------------------------------------
// 04 — Big Idea (vermilion poster)
// ---------------------------------------------------------------------------
const slide4 = slide(`
  <div style="position:absolute;inset:0;background:
    radial-gradient(ellipse 62% 60% at 88% 12%, rgba(255,170,120,.24), transparent 68%),
    radial-gradient(ellipse 46% 52% at 4% 100%, rgba(100,20,4,.2), transparent 70%),
    linear-gradient(155deg,#df5a37 0%,#d64f2f 56%,#cc4528 100%);"></div>
  <div class="gridlines" style="opacity:.7;background-image:linear-gradient(90deg, rgba(23,20,15,.1) 1px, transparent 1px);"></div>
  ${masthead("The Big Idea", "03 — The campaign")}
  <div class="reveal" style="position:absolute;left:64px;top:170px;width:1260px;z-index:10;">
    <div class="kicker" style="color:var(--ink);">The campaign</div>
    <div class="serif" style="margin-top:12px;font-size:292px;line-height:.79;letter-spacing:-.035em;color:var(--ink);">
      <div>Own your</div>
      <div class="ital" style="color:var(--cream);font-size:326px;line-height:.75;">hours.</div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:1324px;top:214px;width:530px;z-index:10;">
    <div class="mono" style="font-size:8.5px;color:rgba(23,20,15,.7);">Campaign thesis / 2026</div>
    <div class="serif" style="margin-top:20px;font-size:59px;line-height:1.0;letter-spacing:-.015em;color:var(--ink);">Time well spent is a choice, not an accident.</div>
    <div style="margin-top:24px;font-size:18px;line-height:1.58;color:rgba(23,20,15,.82);max-width:440px;">Kairos makes that choice visible — quietly, precisely, every week.</div>
    <div class="mono" style="margin-top:28px;font-size:9px;color:var(--ink);letter-spacing:.2em;">A CALM TIME TRACKER</div>
  </div>
  <div class="reveal" style="position:absolute;left:64px;right:64px;bottom:94px;z-index:10;">
    <div style="background:var(--cream);border:1.5px solid var(--ink);box-shadow:0 18px 36px -20px rgba(60,15,4,.55);display:flex;">
      ${[
        ["01", "Calm over loud", "Quiet surfaces. No dashboards shouting for attention."],
        ["02", "Evidence over vibes", "Real time, real entries, real weeks — printed weekly."],
        ["03", "Intent over activity", "Measure the distance between the plan and the hours."],
      ].map(([n, t, b], i) => `<div style="flex:1;padding:27px 32px 25px;${i > 0 ? "border-left:1px solid var(--rule);" : ""}"><div class="row between"><span class="mono" style="font-size:8px;color:var(--verm);">${n}</span><span class="mono" style="font-size:7.5px;color:var(--faint);">Principle</span></div><div style="margin-top:11px;font-size:15px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;">${t}</div><div style="margin-top:6px;font-size:14px;line-height:1.5;color:var(--mute);">${b}</div></div>`).join("")}
    </div>
  </div>
  ${folio("04", "The big idea", "Own your hours · Time well spent")}
`, "verm-page", "idea", "The big idea");

// ---------------------------------------------------------------------------
// 05 — Focus object
// ---------------------------------------------------------------------------
const note = (n, title, body) => `
  <div style="display:flex;gap:15px;border-top:1px solid var(--rule);padding:13px 0;">
    <span class="mono" style="font-size:8px;color:var(--verm);padding-top:4px;width:22px;">${n}</span>
    <div style="flex:1;">
      <div style="font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;">${title}</div>
      <div style="margin-top:4px;font-size:13.5px;line-height:1.48;color:var(--mute);">${body}</div>
    </div>
  </div>`;

const slide5 = slide(`
  <div class="gridlines"></div>
  ${masthead("Campaign Presentation · 2026", "04 — The objects")}
  <div class="reveal" style="position:absolute;left:64px;top:140px;width:560px;z-index:12;">
    <div class="kicker" style="color:var(--verm);">04 / The objects — Focus</div>
    <div class="serif" style="margin-top:14px;font-size:138px;line-height:.8;letter-spacing:-.03em;">
      <div>One click.</div>
      <div class="ital" style="color:var(--verm);font-size:148px;">Zero</div>
      <div class="ital" style="color:var(--verm);font-size:138px;margin-top:-10px;">ceremony.</div>
    </div>
    <div class="serif" style="margin-top:24px;font-size:35px;line-height:1.1;color:var(--ink-soft);">Start the clock first. Choose the project later.</div>
  </div>
  <div class="reveal" style="position:absolute;left:64px;top:730px;width:560px;z-index:12;">
    ${note("01", "One-click timers", "No setup wall. The clock starts before the admin.")}
    ${note("02", "Pomodoro built in", "Focus and break cycles recorded to history.")}
    ${note("03", "Offline-ready", "Keep tracking when Wi-Fi drops. Sync on return.")}
    <div class="rule-h"></div>
  </div>
  <div class="reveal" style="position:absolute;left:690px;top:166px;width:1150px;z-index:8;transform:rotate(1.4deg);">
    <div style="position:absolute;left:-34px;top:-32px;width:360px;height:360px;border-radius:50%;background:var(--ochre);opacity:.9;z-index:-1;"></div>
    <div style="position:absolute;right:-32px;bottom:-38px;width:440px;height:270px;background:var(--cobalt);z-index:-1;"></div>
    <div class="plate">
      <span class="tape" style="left:44px;top:-16px;transform:rotate(-3deg);"></span>
      <span class="tape" style="right:70px;bottom:-15px;transform:rotate(2.5deg);"></span>
      <img src="${IMG.timer}" alt="">
      <div class="caption"><span><b>Plate 01</b> — Focus timer &amp; today's timeline</span><span>Kairos / Timer</span></div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:628px;top:874px;z-index:14;background:var(--ink);color:var(--cream);padding:14px 18px;transform:rotate(-2deg);box-shadow:0 14px 26px -16px rgba(40,20,5,.5);">
    <div class="mono" style="font-size:7.5px;color:rgba(250,245,234,.64);">Live now</div>
    <div style="font-family:'Geist Mono',monospace;font-size:21px;font-weight:600;letter-spacing:.02em;margin-top:3px;">00:00:03 <span style="font-family:Manrope;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--cream);">· Startup Work</span></div>
  </div>
  ${folio("05", "The objects / Focus", "One-click timers · Pomodoro · Offline")}
`, "", "focus", "Focus object");

// ---------------------------------------------------------------------------
// 06 — Calendar object
// ---------------------------------------------------------------------------
const indexRow = (n, label) => `
  <div class="row" style="border-top:1px solid var(--rule);padding:14px 0;gap:18px;">
    <span class="mono" style="font-size:8px;color:var(--cobalt);width:22px;">${n}</span>
    <span style="font-size:14px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;">${label}</span>
  </div>`;

const slide6 = slide(`
  <div class="gridlines"></div>
  ${masthead("Campaign Presentation · 2026", "05 — The objects")}
  <div class="reveal" style="position:absolute;left:64px;top:190px;width:1080px;z-index:8;transform:rotate(-1.2deg);">
    <div style="position:absolute;left:-30px;top:-34px;width:470px;height:320px;background:var(--paper-2);z-index:-1;"></div>
    <div style="position:absolute;right:-28px;bottom:-34px;width:330px;height:330px;border-radius:50%;border:1.5px solid var(--cobalt);z-index:-1;"></div>
    <div class="plate">
      <span class="tape" style="left:52px;top:-15px;transform:rotate(2deg);"></span>
      <span class="tape" style="right:110px;bottom:-15px;transform:rotate(-3deg);"></span>
      <img src="${IMG.calendar}" alt="">
      <div class="caption"><span><b>Plate 02</b> — The week, editable</span><span>Kairos / Calendar</span></div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:1224px;top:142px;width:632px;z-index:12;">
    <div class="kicker" style="color:var(--cobalt);">05 / The objects — Calendar</div>
    <div class="serif" style="margin-top:14px;font-size:134px;line-height:.8;letter-spacing:-.03em;">
      <div>The week,</div>
      <div>as a <span class="ital" style="color:var(--cobalt);">canvas.</span></div>
    </div>
    <div class="serif" style="margin-top:22px;font-size:43px;line-height:1.05;color:var(--ink-soft);">Fix it in minutes.</div>
    <p class="body-copy" style="margin-top:14px;max-width:540px;font-size:17px;">Drag to create. Drag to move. Right-click to edit. Every entry stays editable — and totals recalculate.</p>
    <div style="margin-top:26px;">
      ${indexRow("01", "Drag to create")}
      ${indexRow("02", "Drag to move")}
      ${indexRow("03", "Edit in place")}
      <div class="rule-h"></div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:96px;top:852px;z-index:14;background:var(--cobalt);color:var(--cream);padding:15px 21px;transform:rotate(1.5deg);box-shadow:0 14px 26px -16px rgba(20,30,80,.5);">
    <div class="mono" style="font-size:7.5px;color:rgba(250,245,234,.72);">This week</div>
    <div style="font-family:'Geist Mono',monospace;font-size:23px;font-weight:600;margin-top:3px;">43h 33m <span style="font-family:Manrope;font-size:11px;font-weight:700;letter-spacing:.05em;">tracked · 29 sessions</span></div>
  </div>
  ${folio("06", "The objects / Calendar", "Drag-and-drop week calendar")}
`, "", "calendar", "Calendar object");

// ---------------------------------------------------------------------------
// 07 — Goals & Habits (forest field notes)
// ---------------------------------------------------------------------------
const fieldNote = (n, title, body) => `
  <div style="border-top:1px solid rgba(250,245,234,.3);padding:16px 0 18px;display:flex;gap:18px;">
    <span class="mono" style="font-size:8px;color:var(--ochre);width:22px;padding-top:3px;">${n}</span>
    <div style="flex:1;">
      <div style="font-size:14px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--cream);">${title}</div>
      <div style="margin-top:6px;font-size:14.5px;line-height:1.5;color:rgba(250,245,234,.72);">${body}</div>
    </div>
  </div>`;

const slide7 = slide(`
  <div style="position:absolute;inset:0;background:
    radial-gradient(ellipse 56% 56% at 88% 6%, rgba(201,145,43,.18), transparent 68%),
    radial-gradient(ellipse 50% 55% at 4% 100%, rgba(8,24,18,.42), transparent 70%),
    linear-gradient(155deg,#1f4a3c 0%,#1a4035 54%,#14352c 100%);"></div>
  <div class="gridlines" style="opacity:.65;background-image:linear-gradient(90deg, rgba(250,245,234,.08) 1px, transparent 1px);"></div>
  ${masthead("Campaign Presentation · 2026", "06 — Field notes", true)}
  <div class="reveal" style="position:absolute;left:64px;top:128px;width:1200px;z-index:10;">
    <div class="kicker" style="color:var(--ochre);">06 / Field notes — Goals &amp; Habits</div>
    <div class="serif" style="margin-top:10px;font-size:112px;line-height:.86;letter-spacing:-.03em;color:var(--cream);">
      <div>Goals that</div>
      <div class="ital" style="color:var(--ochre);">tell the truth.</div>
    </div>
  </div>
  <div class="reveal serif" style="position:absolute;left:1236px;top:176px;width:590px;font-size:34px;line-height:1.18;color:rgba(250,245,234,.88);z-index:10;">Targets that roll up across projects. Streaks counted in minutes — not checkboxes.</div>
  <div class="reveal" style="position:absolute;left:64px;top:402px;width:940px;z-index:10;transform:rotate(-1.1deg);">
    <div class="plate">
      <span class="tape" style="left:58px;top:-15px;transform:rotate(-2deg);"></span>
      <span class="tape" style="right:86px;bottom:-15px;transform:rotate(2deg);"></span>
      <img src="${IMG.goals}" alt="">
      <div class="caption"><span><b>Plate 03</b> — Goals, heatmaps, streaks</span><span>Kairos / Goals &amp; Habits</span></div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:1080px;top:398px;width:748px;z-index:12;">
    ${fieldNote("01", "Daily · Weekly · Monthly", "Targets roll up across every project and parent automatically.")}
    ${fieldNote("02", "Minutes, not checkmarks", "Consistency is measured in tracked time, not boxes ticked.")}
    ${fieldNote("03", "One calm rhythm", "Goals and habits share one view — with heatmaps and streaks.")}
    <div style="border-top:1px solid rgba(250,245,234,.3);"></div>
    <div class="row" style="margin-top:28px;gap:44px;align-items:flex-end;">
      <div><div class="mono" style="font-size:8px;color:rgba(250,245,234,.55);">Best streak</div><div class="serif" style="margin-top:4px;font-size:80px;line-height:.8;color:var(--ochre);">9</div></div>
      <div><div class="mono" style="font-size:8px;color:rgba(250,245,234,.55);">Average progress</div><div class="serif" style="margin-top:4px;font-size:80px;line-height:.8;color:var(--cream);">74%</div></div>
      <div class="mono" style="font-size:8px;color:rgba(250,245,234,.5);line-height:1.8;padding-bottom:5px;">10 active goals<br>6 on track</div>
    </div>
  </div>
  ${folio("07", "Field notes / Goals & Habits", "Roll-ups · Streaks · Heatmaps", true)}
`, "on-color", "habits", "Goals and habits");

// ---------------------------------------------------------------------------
// 08 — Everywhere (contact sheet)
// ---------------------------------------------------------------------------
const platformTag = (t) => `<span class="mono" style="display:inline-flex;border:1px solid var(--rule);padding:8px 12px;font-size:8px;color:var(--ink-soft);border-radius:999px;background:rgba(255,255,255,.22);">${t}</span>`;

const slide8 = slide(`
  <div class="gridlines"></div>
  ${masthead("Campaign Presentation · 2026", "07 — The circulation")}
  <div class="reveal" style="position:absolute;left:64px;top:132px;width:1140px;z-index:10;">
    <div class="kicker" style="color:var(--verm);">07 / The circulation</div>
    <div class="serif" style="margin-top:10px;font-size:128px;line-height:.84;letter-spacing:-.03em;white-space:nowrap;">A timer that <span class="ital" style="color:var(--verm);">travels.</span></div>
  </div>
  <div class="reveal" style="position:absolute;left:1225px;top:176px;width:610px;z-index:10;">
    <p class="body-copy" style="font-size:21px;line-height:1.5;">Web, macOS, Windows, and Android. Offline when the Wi‑Fi drops.</p>
    <div class="row" style="margin-top:18px;gap:8px;flex-wrap:wrap;">${platformTag("Web")}${platformTag("macOS")}${platformTag("Windows")}${platformTag("Android")}</div>
  </div>
  <div class="reveal" style="position:absolute;left:64px;top:382px;width:525px;z-index:12;transform:rotate(-1.3deg);">
    <div class="plate" style="padding:11px;">
      <img src="${IMG.macMenubar}" alt="" style="height:78px;object-fit:cover;object-position:top center;">
      <div class="caption"><span><b>Fig. 03</b> — macOS menu bar</span><span>Live timer</span></div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:64px;top:500px;width:596px;z-index:14;transform:rotate(-1deg);">
    <div class="plate" style="padding:12px;">
      <img src="${IMG.macTimer}" alt="">
      <div class="caption"><span><b>Plate 04</b> — Kairos for Mac</span><span>Focus window</span></div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:618px;top:402px;width:168px;z-index:20;transform:rotate(3deg);">
    <div class="plate" style="padding:8px;">
      <img src="${IMG.macPopover}" alt="">
    </div>
    <div class="mono" style="margin-top:7px;font-size:7.5px;color:var(--mute);text-align:center;">Menu-bar popover</div>
  </div>
  <div class="reveal" style="position:absolute;left:888px;top:356px;width:250px;z-index:12;transform:rotate(-3.5deg);">
    ${phone(IMG.amber, "width:250px;")}
    <div class="mono" style="margin-top:10px;font-size:7.5px;color:var(--mute);text-align:center;">Amber CRT</div>
  </div>
  <div class="reveal" style="position:absolute;left:1158px;top:336px;width:250px;z-index:15;transform:rotate(.8deg);">
    ${phone(IMG.sage, "width:250px;")}
    <div class="mono" style="margin-top:10px;font-size:7.5px;color:var(--mute);text-align:center;">Sage LCD '83</div>
  </div>
  <div class="reveal" style="position:absolute;left:1428px;top:362px;width:250px;z-index:12;transform:rotate(3.6deg);">
    ${phone(IMG.glass, "width:250px;")}
    <div class="mono" style="margin-top:10px;font-size:7.5px;color:var(--mute);text-align:center;">Obsidian Glass</div>
  </div>
  <div class="reveal" style="position:absolute;left:1720px;top:392px;width:124px;height:124px;border-radius:50%;border:1.5px solid var(--ink);display:flex;align-items:center;justify-content:center;text-align:center;font-family:'Geist Mono',monospace;font-size:6.5px;letter-spacing:.12em;line-height:1.6;transform:rotate(7deg);z-index:16;color:var(--ink);background:var(--ochre);">ONE<br>CALM<br>WORKSPACE</div>
  ${folio("08", "The circulation / Everywhere", "Web · macOS · Windows · Android")}
`, "", "platform", "Everywhere");

// ---------------------------------------------------------------------------
// 09 — Campaign System (new print proofs)
// ---------------------------------------------------------------------------
const slide9 = slide(`
  <div class="gridlines"></div>
  ${masthead("Campaign Presentation · 2026", "08 — The campaign system")}
  <div class="reveal" style="position:absolute;left:64px;top:128px;width:1260px;z-index:10;">
    <div class="kicker" style="color:var(--verm);">08 / The campaign system</div>
    <div class="serif" style="margin-top:12px;font-size:124px;line:.83;letter-spacing:-.03em;">
      <div>One idea, <span class="ital" style="color:var(--verm);">printed</span> everywhere.</div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:1320px;top:190px;width:520px;z-index:10;border-left:1px solid var(--rule);padding-left:26px;">
    <p class="body-copy" style="font-size:17px;">A single editorial art direction, built to travel from a broadsheet to a feed, a story, and a carousel.</p>
  </div>

  <!-- Broadsheet front page -->
  <div class="reveal" style="position:absolute;left:64px;top:348px;width:760px;z-index:10;transform:rotate(-1.2deg);">
    <div style="position:relative;background:#fcf8ef;border:1px solid rgba(23,20,15,.22);box-shadow:0 3px 4px rgba(50,35,15,.12),0 34px 58px -30px rgba(50,35,15,.5);padding:28px 32px 26px;">
      <div class="row between" style="border-bottom:2px solid var(--ink);padding-bottom:10px;">
        <span class="mono" style="font-size:7.5px;">Kairos — The Time Issue</span>
        <span class="mono" style="font-size:7.5px;color:var(--mute);">Vol. 01 / 2026</span>
      </div>
      <div class="serif" style="margin-top:16px;font-size:84px;line-height:.88;letter-spacing:-.02em;">Where did your <span class="ital" style="color:var(--verm);">hours</span> go?</div>
      <div style="position:absolute;left:32px;right:32px;bottom:26px;display:flex;gap:26px;align-items:flex-end;">
        <p class="body-copy" style="font-size:14px;line-height:1.55;max-width:340px;padding-top:16px;border-top:1px solid var(--rule);">A calm time tracker for people who want to know whether their hours match their intentions.</p>
        <div style="margin-left:auto;text-align:right;">
          <div style="font-family:'Geist Mono',monospace;font-size:9px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;">kairos-app.live</div>
          <div class="mono" style="margin-top:6px;font-size:7px;color:var(--faint);">Free to start</div>
        </div>
      </div>
      <div style="height:126px;"></div>
    </div>
    <div class="caption"><span><b>Broadsheet</b> — front page</span><span>Print / 760 × 540</span></div>
  </div>

  <!-- Social square -->
  <div class="reveal" style="position:absolute;left:892px;top:322px;width:310px;z-index:10;transform:rotate(1.8deg);">
    <div style="position:relative;width:310px;height:310px;background:var(--cobalt);color:var(--cream);padding:26px;overflow:hidden;box-shadow:0 3px 4px rgba(20,30,80,.18),0 24px 44px -24px rgba(20,30,80,.5);">
      <div class="gridlines" style="opacity:.65;background-image:linear-gradient(90deg,rgba(250,245,234,.1) 1px,transparent 1px);"></div>
      <div style="position:absolute;right:-46px;bottom:-58px;opacity:.35;">${dialSvg(220, "rgba(250,245,234,.7)", "rgba(250,245,234,.8)", 1.5)}</div>
      <div class="row between" style="position:relative;z-index:2;"><img src="${IMG.logo}" style="width:26px;height:26px;border-radius:8px;" alt=""><span class="mono" style="font-size:7px;color:rgba(250,245,234,.75);">01 / Question</span></div>
      <div class="serif" style="position:relative;z-index:2;margin-top:48px;font-size:48px;line-height:.96;letter-spacing:-.015em;">Where did the hours <span class="ital">actually</span> go?</div>
      <div class="mono" style="position:absolute;left:26px;bottom:22px;z-index:2;font-size:7px;color:rgba(250,245,234,.75);">Own your hours.</div>
    </div>
    <div class="caption"><span><b>Social square</b></span><span>1:1 / 1080</span></div>
  </div>

  <!-- Story -->
  <div class="reveal" style="position:absolute;left:1256px;top:286px;width:226px;z-index:10;transform:rotate(-1.4deg);">
    <div style="position:relative;width:226px;height:402px;background:var(--verm);color:var(--ink);padding:22px 20px;overflow:hidden;box-shadow:0 3px 4px rgba(80,30,15,.18),0 24px 44px -24px rgba(80,30,15,.5);">
      <div class="gridlines" style="opacity:.8;background-image:linear-gradient(90deg,rgba(23,20,15,.1) 1px,transparent 1px);"></div>
      <div class="row between" style="position:relative;z-index:2;"><img src="${IMG.logo}" style="width:24px;height:24px;border-radius:7px;" alt=""><span class="mono" style="font-size:6.5px;">03 / 03</span></div>
      <div class="serif" style="position:relative;z-index:2;margin-top:54px;font-size:67px;line-height:.79;letter-spacing:-.025em;">Own your <span class="ital" style="color:var(--cream);">hours.</span></div>
      <div style="position:absolute;left:20px;right:20px;bottom:20px;z-index:2;border-top:1.5px solid var(--ink);padding-top:12px;display:flex;justify-content:space-between;align-items:center;">
        <span class="mono" style="font-size:6.5px;font-weight:700;">Kairos</span>
        <span class="mono" style="font-size:6.5px;">kairos-app.live</span>
      </div>
    </div>
    <div class="caption"><span><b>Story</b></span><span>9:16</span></div>
  </div>

  <!-- Carousel strip -->
  <div class="reveal" style="position:absolute;left:892px;top:716px;width:798px;z-index:10;">
    <div class="row between" style="margin-bottom:10px;">
      <span class="mono" style="font-size:7.5px;color:var(--mute);">Carousel system / 01—04</span>
      <span class="mono" style="font-size:7.5px;color:var(--faint);">4:5 / 1080</span>
    </div>
    <div style="display:flex;gap:12px;">
      ${[
        ["01", "The question", "var(--paper)", "var(--ink)", "The Question"],
        ["02", "The method", "var(--ink)", "var(--cream)", "The Method"],
        ["03", "The proof", "var(--cobalt)", "var(--cream)", "The Proof"],
        ["04", "The invitation", "var(--verm)", "var(--ink)", "The Invitation"],
      ].map(([n, label, bg, fg]) => `<div style="flex:1;height:168px;background:${bg};color:${fg};border:1px solid rgba(23,20,15,.22);padding:14px 14px;box-shadow:0 16px 30px -20px rgba(40,25,10,.4);position:relative;overflow:hidden;"><div class="row between"><span class="mono" style="font-size:6.5px;">Kairos</span><span class="mono" style="font-size:6.5px;">${n}</span></div><div class="serif" style="margin-top:18px;font-size:28px;line-height:.94;">${label}</div><div class="mono" style="position:absolute;left:14px;bottom:12px;font-size:6px;opacity:.65;">Own your hours.</div></div>`).join("")}
    </div>
    <div class="caption"><span><b>Carousel</b> — four slides</span><span>Pacing / 01—04</span></div>
  </div>

  <!-- Palette -->
  <div class="reveal" style="position:absolute;left:64px;top:888px;width:760px;z-index:10;">
    <div class="row between" style="padding-top:14px;border-top:1px solid var(--rule);gap:12px;flex-wrap:wrap;">
      <span class="swatch"><i style="background:var(--paper)"></i>Paper #F3ECDE</span>
      <span class="swatch"><i style="background:var(--ink)"></i>Ink #17140F</span>
      <span class="swatch"><i style="background:var(--verm)"></i>Vermilion #D95332</span>
      <span class="swatch"><i style="background:var(--cobalt)"></i>Cobalt #1E44C6</span>
      <span class="swatch"><i style="background:var(--forest)"></i>Forest #1D4639</span>
    </div>
  </div>
  ${folio("09", "The campaign system", "Print · Social · Story · Carousel")}
`, "", "system", "Campaign system");

// ---------------------------------------------------------------------------
// 10 — Social launch sequence
// ---------------------------------------------------------------------------
const socialTile = (inner, bg, fg) => `
  <div style="position:relative;width:372px;height:465px;overflow:hidden;background:${bg};color:${fg};border:1px solid rgba(23,20,15,.24);box-shadow:0 3px 4px rgba(50,35,15,.12),0 28px 50px -26px rgba(50,35,15,.48);padding:28px 26px;display:flex;flex-direction:column;">
    ${inner}
  </div>`;

const tile1 = socialTile(`
  <div class="gridlines" style="opacity:.8;background-image:linear-gradient(90deg,rgba(23,20,15,.08) 1px,transparent 1px);"></div>
  <div class="row between" style="position:relative;z-index:2;border-bottom:1.5px solid var(--ink);padding-bottom:12px;">
    <div class="row" style="gap:9px;"><img src="${IMG.logo}" style="width:27px;height:27px;border-radius:8px;" alt=""><span class="mono" style="font-size:7.5px;font-weight:700;">Kairos</span></div>
    <span class="mono" style="font-size:7px;color:var(--mute);">01 / 03</span>
  </div>
  <div style="position:relative;z-index:2;margin-top:42px;">
    <div class="mono" style="font-size:7.5px;color:var(--verm);">A question</div>
    <div class="serif" style="margin-top:12px;font-size:63px;line-height:.94;letter-spacing:-.02em;">Where did the hours <span class="ital" style="color:var(--verm);">actually</span> go?</div>
  </div>
  <div style="position:relative;z-index:2;margin-top:auto;border-top:1px solid var(--rule);padding-top:14px;display:flex;justify-content:space-between;align-items:center;">
    <span class="mono" style="font-size:7px;color:var(--mute);">Time well spent.</span>
    <span class="mono" style="font-size:9px;color:var(--verm);">→</span>
  </div>
`, "var(--paper)", "var(--ink)");

const tile2 = socialTile(`
  <div class="gridlines" style="opacity:.65;background-image:linear-gradient(90deg,rgba(250,245,234,.1) 1px,transparent 1px);"></div>
  <div style="position:absolute;right:-38px;bottom:-46px;opacity:.38;">${dialSvg(250, "rgba(250,245,234,.75)", "rgba(250,245,234,.85)", 1.4)}</div>
  <div class="row between" style="position:relative;z-index:2;border-bottom:1px solid rgba(250,245,234,.36);padding-bottom:12px;">
    <span class="mono" style="font-size:7.5px;color:var(--cream);">The proof</span>
    <span class="mono" style="font-size:7px;color:rgba(250,245,234,.7);">02 / 03</span>
  </div>
  <div class="serif" style="position:relative;z-index:2;margin-top:26px;font-size:51px;line-height:.96;letter-spacing:-.018em;color:var(--cream);">One calm surface for the whole week.</div>
  <div style="position:relative;z-index:2;margin-top:22px;background:#fcf8f0;padding:8px;border:1px solid rgba(23,20,15,.22);transform:rotate(-1.5deg);box-shadow:0 14px 28px -18px rgba(0,0,0,.5);">
    <img src="${IMG.timer}" alt="" style="display:block;width:100%;height:auto;">
  </div>
  <div style="position:relative;z-index:2;margin-top:auto;border-top:1px solid rgba(250,245,234,.36);padding-top:14px;display:flex;justify-content:space-between;align-items:center;">
    <span class="mono" style="font-size:7px;color:rgba(250,245,234,.78);">Timers · Calendar · Goals</span>
    <span class="mono" style="font-size:9px;color:var(--cream);">→</span>
  </div>
`, "var(--cobalt)", "var(--cream)");

const tile3 = socialTile(`
  <div class="gridlines" style="opacity:.75;background-image:linear-gradient(90deg,rgba(23,20,15,.09) 1px,transparent 1px);"></div>
  <div class="row between" style="position:relative;z-index:2;border-bottom:1.5px solid var(--ink);padding-bottom:12px;">
    <div class="row" style="gap:9px;"><img src="${IMG.logo}" style="width:27px;height:27px;border-radius:8px;" alt=""><span class="mono" style="font-size:7.5px;font-weight:700;">Kairos</span></div>
    <span class="mono" style="font-size:7px;">03 / 03</span>
  </div>
  <div class="serif" style="position:relative;z-index:2;margin-top:52px;font-size:86px;line:.78;letter-spacing:-.03em;">Own your <span class="ital" style="color:var(--cream);">hours.</span></div>
  <div style="position:relative;z-index:2;margin-top:auto;border-top:1.5px solid var(--ink);padding-top:14px;display:flex;justify-content:space-between;align-items:center;">
    <span class="mono" style="font-size:7px;font-weight:700;">kairos-app.live</span>
    <span style="background:var(--ink);color:var(--cream);border-radius:999px;padding:8px 13px;font-size:8px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;">Free to start →</span>
  </div>
`, "var(--verm)", "var(--ink)");

const sequenceRow = (day, title, body, color) => `
  <div style="display:flex;gap:21px;border-top:1px solid var(--rule);padding:18px 0 20px;">
    <div class="mono" style="font-size:8px;color:${color};width:54px;padding-top:4px;">${day}</div>
    <div style="flex:1;">
      <div style="font-size:14px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;">${title}</div>
      <div style="margin-top:7px;font-size:14.5px;line-height:1.54;color:var(--mute);">${body}</div>
    </div>
  </div>`;

const slide10 = slide(`
  <div class="gridlines"></div>
  ${masthead("Campaign Presentation · 2026", "09 — Daily pages")}
  <div class="reveal" style="position:absolute;left:64px;top:134px;z-index:10;">
    <div class="kicker" style="color:var(--verm);">09 / Daily pages — Social launch</div>
    <div class="serif" style="margin-top:12px;font-size:132px;line:.84;letter-spacing:-.03em;">Three days. <span class="ital" style="color:var(--verm);">One argument.</span></div>
  </div>
  <div class="reveal serif" style="position:absolute;left:1240px;top:196px;width:600px;font-size:29px;line-height:1.16;color:var(--ink-soft);text-align:right;z-index:10;">Teaser → proof → invitation. Built for a single launch week.</div>
  <div class="reveal" style="position:absolute;left:64px;top:332px;display:flex;gap:26px;z-index:10;">
    <div>
      ${tile1}
      <div class="caption"><span><b>Day 01</b> — The question</span><span>4:5 · Teaser</span></div>
    </div>
    <div>
      ${tile2}
      <div class="caption"><span><b>Day 02</b> — The proof</span><span>4:5 · Product</span></div>
    </div>
    <div>
      ${tile3}
      <div class="caption"><span><b>Day 03</b> — The invitation</span><span>4:5 · CTA</span></div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:1312px;top:330px;width:540px;z-index:10;">
    ${sequenceRow("DAY 01", "Ask the question", "“Most trackers tell you how many hours you worked. Kairos asks whether they went where you meant them to.”", "var(--verm)")}
    ${sequenceRow("DAY 02", "Show the proof", "One-click timers, an editable week calendar, goals that roll up. Real work — no mock UI.", "var(--cobalt)")}
    ${sequenceRow("DAY 03", "Make the invitation", "“Own your hours. Free to start — web, macOS, Windows, Android. No ads.”", "var(--forest)")}
    <div class="rule-h"></div>
    <div class="mono" style="margin-top:16px;font-size:8px;color:var(--faint);line-height:1.85;">Formats / 4:5 · 9:16 · 1:1 · 16:9<br>Channels / Instagram · TikTok · LinkedIn · X</div>
  </div>
  ${folio("10", "Daily pages / Social launch", "Question · Proof · Invitation")}
`, "", "social", "Social launch sequence");

// ---------------------------------------------------------------------------
// 11 — Campaign extensions
// ---------------------------------------------------------------------------
const slide11 = slide(`
  <div class="gridlines"></div>
  ${masthead("Campaign Presentation · 2026", "10 — Out in the world")}
  <div class="reveal" style="position:absolute;left:64px;top:130px;z-index:10;">
    <div class="kicker" style="color:var(--verm);">10 / Out in the world</div>
    <div class="serif" style="margin-top:12px;font-size:128px;line:.84;letter-spacing:-.03em;">Built to <span class="ital" style="color:var(--verm);">travel.</span></div>
  </div>
  <div class="reveal serif" style="position:absolute;left:1250px;top:196px;width:595px;font-size:29px;line-height:1.16;color:var(--ink-soft);text-align:right;z-index:10;">One art direction, adaptable from a billboard to a status bar.</div>

  <!-- Billboard -->
  <div class="reveal" style="position:absolute;left:64px;top:326px;width:900px;z-index:10;transform:rotate(-.7deg);">
    <div style="position:relative;width:900px;height:310px;background:var(--cobalt);color:var(--cream);overflow:hidden;box-shadow:0 3px 4px rgba(20,30,80,.18),0 32px 54px -28px rgba(20,30,80,.5);padding:30px 38px;display:flex;flex-direction:column;justify-content:space-between;">
      <div class="gridlines" style="opacity:.7;background-image:linear-gradient(90deg,rgba(250,245,234,.1) 1px,transparent 1px);"></div>
      <div style="position:absolute;right:-58px;top:-62px;opacity:.38;">${dialSvg(270, "rgba(250,245,234,.75)", "rgba(250,245,234,.85)", 1.4)}</div>
      <div class="row between" style="position:relative;z-index:2;"><div class="row" style="gap:11px;"><img src="${IMG.logo}" style="width:34px;height:34px;border-radius:10px;" alt=""><span class="mono" style="font-size:8.5px;font-weight:700;">Kairos</span></div><span class="mono" style="font-size:7.5px;color:rgba(250,245,234,.72);">Out of home / 48-sheet</span></div>
      <div class="serif" style="position:relative;z-index:2;font-size:78px;line-height:.92;letter-spacing:-.02em;max-width:760px;">Where did your hours go?</div>
      <div class="row between" style="position:relative;z-index:2;"><span class="mono" style="font-size:7.5px;font-weight:600;">Time well spent.</span><span class="mono" style="font-size:7.5px;color:rgba(250,245,234,.8);">kairos-app.live</span></div>
    </div>
    <div class="caption"><span><b>Billboard</b> — 48-sheet</span><span>OOH / 3:1</span></div>
  </div>

  <!-- Brand guardrails -->
  <div class="reveal" style="position:absolute;left:64px;top:706px;width:900px;z-index:10;">
    <div style="border-top:2.5px solid var(--ink);border-bottom:1px solid var(--rule);padding:24px 0 22px;display:flex;gap:36px;">
      <div style="flex:1;">
        <div class="mono" style="font-size:8px;color:var(--verm);">The one-line test</div>
        <div class="serif" style="margin-top:10px;font-size:41px;line-height:1.06;letter-spacing:-.01em;">If it doesn’t make the hours feel visible, it isn’t Kairos.</div>
      </div>
      <div style="width:250px;border-left:1px solid var(--rule);padding-left:26px;">
        <div class="mono" style="font-size:8px;color:var(--faint);">Art direction</div>
        <div style="margin-top:10px;font-size:13.5px;line-height:1.56;color:var(--mute);">Printed editorial world: paper, ink, serif, folios; product UI framed as exhibits, not hero screenshots.</div>
      </div>
    </div>
    <div class="row" style="margin-top:20px;gap:18px;flex-wrap:wrap;">
      <span class="swatch"><i style="background:var(--paper)"></i>Paper</span>
      <span class="swatch"><i style="background:var(--ink)"></i>Ink</span>
      <span class="swatch"><i style="background:var(--verm)"></i>Vermilion</span>
      <span class="swatch"><i style="background:var(--cobalt)"></i>Cobalt</span>
      <span class="swatch"><i style="background:var(--forest)"></i>Forest</span>
      <span class="swatch"><i style="background:var(--ochre)"></i>Ochre</span>
    </div>
  </div>

  <!-- Press ad -->
  <div class="reveal" style="position:absolute;left:1038px;top:304px;width:808px;z-index:10;transform:rotate(1deg);">
    <div style="position:relative;background:#fcf8ee;border:1px solid rgba(23,20,15,.22);box-shadow:0 3px 4px rgba(50,35,15,.12),0 30px 50px -28px rgba(50,35,15,.5);padding:30px 34px;height:332px;">
      <div class="row between" style="border-bottom:1.5px solid var(--ink);padding-bottom:10px;">
        <span class="mono" style="font-size:7.5px;">Kairos — The Time Issue</span>
        <span class="mono" style="font-size:7.5px;color:var(--mute);">Print / Full page</span>
      </div>
      <div class="serif" style="margin-top:16px;font-size:98px;line:.86;letter-spacing:-.02em;">Time well <span class="ital" style="color:var(--verm);">spent.</span></div>
      <div style="position:absolute;left:34px;right:34px;bottom:26px;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;">
        <p class="body-copy" style="max-width:455px;font-size:15px;line-height:1.5;">A calm time tracker for people who want to know whether their hours match their intentions.</p>
        <div class="mono" style="font-size:8px;font-weight:600;white-space:nowrap;">kairos-app.live</div>
      </div>
    </div>
    <div class="caption"><span><b>Editorial</b> — press page</span><span>Print / 808 × 332</span></div>
  </div>

  <!-- Transit poster and social square -->
  <div class="reveal" style="position:absolute;left:1038px;top:716px;width:214px;z-index:10;transform:rotate(-2.2deg);">
    <div style="position:relative;width:214px;height:264px;background:var(--verm);color:var(--ink);overflow:hidden;padding:20px 18px;box-shadow:0 26px 42px -24px rgba(80,30,15,.5);">
      <div class="row between"><img src="${IMG.logo}" style="width:22px;height:22px;border-radius:7px;" alt=""><span class="mono" style="font-size:6px;">Transit</span></div>
      <div class="serif" style="margin-top:32px;font-size:52px;line:.82;letter-spacing:-.02em;">Own your <span class="ital" style="color:var(--cream);">hours.</span></div>
      <div class="mono" style="position:absolute;left:18px;bottom:16px;font-size:6px;font-weight:700;">kairos-app.live</div>
    </div>
    <div class="caption"><span><b>Transit</b> — poster</span><span>4:5</span></div>
  </div>
  <div class="reveal" style="position:absolute;left:1300px;top:736px;width:236px;z-index:10;transform:rotate(1.8deg);">
    <div style="position:relative;width:236px;height:236px;background:var(--forest);color:var(--cream);overflow:hidden;padding:22px;box-shadow:0 26px 42px -24px rgba(10,30,24,.55);">
      <div style="position:absolute;right:-24px;bottom:-28px;opacity:.35;">${dialSvg(170, "rgba(250,245,234,.7)", "rgba(250,245,234,.8)", 1.5)}</div>
      <div class="row between" style="position:relative;z-index:2;"><span class="mono" style="font-size:6.5px;">Social / Feed</span><span class="mono" style="font-size:6.5px;">1:1</span></div>
      <div class="serif" style="position:relative;z-index:2;margin-top:26px;font-size:41px;line:.95;">A day, <span class="ital" style="color:var(--ochre);">accounted for.</span></div>
    </div>
    <div class="caption"><span><b>Social</b> — feed tile</span><span>1:1</span></div>
  </div>
  <div class="reveal" style="position:absolute;left:1574px;top:724px;width:272px;z-index:10;">
    <div style="border:1.5px solid var(--ink);padding:22px 22px 20px;background:rgba(255,255,255,.22);">
      <div class="mono" style="font-size:8px;color:var(--faint);">Campaign line</div>
      <div class="serif ital" style="margin-top:8px;font-size:40px;line:1.0;color:var(--ink);">Own your hours.</div>
      <div class="mono" style="margin-top:20px;font-size:8px;color:var(--faint);">Product line</div>
      <div class="serif" style="margin-top:6px;font-size:36px;line:1.0;color:var(--verm);">Time well spent.</div>
    </div>
    <div class="caption"><span><b>Two lines</b> — always on</span><span>Campaign / 2026</span></div>
  </div>
  ${folio("11", "Out in the world", "Billboard · Press · Transit · Social")}
`, "", "extensions", "Campaign extensions");

// ---------------------------------------------------------------------------
// 12 — Close / Back cover (cobalt)
// ---------------------------------------------------------------------------
const slide12 = slide(`
  <div style="position:absolute;inset:0;background:
    radial-gradient(ellipse 62% 58% at 86% 8%, rgba(122,160,255,.22), transparent 68%),
    radial-gradient(ellipse 46% 56% at 4% 100%, rgba(10,20,80,.35), transparent 70%),
    linear-gradient(155deg,#244bd0 0%,#1e44c6 56%,#1839aa 100%);"></div>
  <div class="gridlines" style="opacity:.65;background-image:linear-gradient(90deg, rgba(250,245,234,.09) 1px, transparent 1px);"></div>
  <div style="position:absolute;right:-90px;top:150px;opacity:.3;">${dialSvg(760, "rgba(250,245,234,.7)", "rgba(250,245,234,.85)", 1.2)}</div>
  ${masthead("Back cover · Campaign 01 / 2026", "", true)}
  <div class="reveal" style="position:absolute;left:64px;top:150px;width:1320px;z-index:10;">
    <div class="kicker" style="color:rgba(250,245,234,.82);">The invitation</div>
    <div class="serif" style="margin-top:14px;font-size:220px;line-height:.84;letter-spacing:-.035em;color:var(--cream);">
      <div>Time well</div>
      <div class="ital" style="color:#f1b24a;font-size:250px;line-height:.8;">spent.</div>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:70px;top:690px;width:1000px;z-index:12;">
    <div class="serif" style="font-size:39px;line-height:1.12;color:rgba(250,245,234,.9);">Own your hours. Start free at kairos-app.live.</div>
    <div class="row" style="margin-top:22px;gap:14px;">
      <span class="pill pill-cream" style="font-size:12px;padding:15px 23px;">Start tracking free →</span>
      <span class="mono" style="font-size:8.5px;color:rgba(250,245,234,.7);">Free forever · No ads</span>
    </div>
  </div>
  <div class="reveal" style="position:absolute;left:1410px;top:224px;width:390px;z-index:10;">
    <div style="position:relative;width:390px;height:390px;border:1.5px solid rgba(250,245,234,.7);display:flex;align-items:center;justify-content:center;background:rgba(250,245,234,.06);">
      <div style="position:absolute;inset:24px;border:1px solid rgba(250,245,234,.35);"></div>
      <img src="${IMG.logo}" alt="" style="position:relative;z-index:2;width:220px;height:220px;border-radius:58px;box-shadow:0 28px 50px -24px rgba(0,0,10,.7);transform:rotate(-3deg);">
    </div>
    <div style="margin-top:24px;text-align:center;">
      <div class="mono" style="font-size:9px;color:rgba(250,245,234,.82);">Kairos — The Time Issue</div>
      <div class="mono" style="margin-top:8px;font-size:7.5px;color:rgba(250,245,234,.5);">Vol. 01 · Campaign 01 · 2026</div>
    </div>
  </div>
  ${folio("12", "Kairos — Time well spent.", "Free forever · Web / macOS / Windows / Android", true)}
`, "on-color", "close", "Back cover");

const SLIDES = [
  { name: "01-cover", html: slide1 },
  { name: "02-editors-note", html: slide2 },
  { name: "03-the-readers", html: slide3 },
  { name: "04-big-idea", html: slide4 },
  { name: "05-focus", html: slide5 },
  { name: "06-calendar", html: slide6 },
  { name: "07-goals-habits", html: slide7 },
  { name: "08-everywhere", html: slide8 },
  { name: "09-campaign-system", html: slide9 },
  { name: "10-daily-pages", html: slide10 },
  { name: "11-out-in-the-world", html: slide11 },
  { name: "12-back-cover", html: slide12 },
];

const slidesHtml = SLIDES.map((s) => s.html).join("\n");

const staticHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Kairos — The Time Issue · Campaign Presentation</title>
<style>${CSS}</style></head>
<body class="export"><div class="deck-stage"><div class="deck-frame">${slidesHtml}</div></div></body></html>`;

const interactiveHtml = `<!doctype html>
<html lang="en" class="deck-mode"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Kairos — The Time Issue · Campaign Presentation</title>
<style>${CSS}</style></head>
<body class="deck-mode">
<div class="deck-stage" id="stage"><div class="deck-frame" id="deck">${slidesHtml}</div></div>
<div class="deck-progress"><i id="progress"></i></div>
<div class="deck-hud"><span><b id="counter">01</b> / ${String(SLIDES.length).padStart(2, "0")}</span><span id="slideName">${SLIDES[0].name}</span></div>
<script>
(() => {
  const slides = Array.from(document.querySelectorAll("#deck .slide"));
  const frame = document.getElementById("deck");
  const counter = document.getElementById("counter");
  const progress = document.getElementById("progress");
  const slideName = document.getElementById("slideName");
  let index = 0;
  const fit = () => {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    frame.style.transform = "scale(" + scale + ")";
  };
  const show = (next) => {
    index = Math.max(0, Math.min(slides.length - 1, next));
    slides.forEach((slide, i) => slide.classList.toggle("active", i === index));
    counter.textContent = String(index + 1).padStart(2, "0");
    progress.style.width = (((index + 1) / slides.length) * 100) + "%";
    slideName.textContent = slides[index].dataset.name || "";
    history.replaceState(null, "", "#" + (index + 1));
  };
  const fromHash = () => {
    const n = Number(location.hash.replace("#", ""));
    show(Number.isFinite(n) && n >= 1 && n <= slides.length ? n - 1 : 0);
  };
  window.addEventListener("resize", fit);
  document.addEventListener("keydown", (event) => {
    if (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter"].includes(event.key)) {
      event.preventDefault(); show(index + 1);
    } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(event.key)) {
      event.preventDefault(); show(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault(); show(0);
    } else if (event.key === "End") {
      event.preventDefault(); show(slides.length - 1);
    } else if (event.key.toLowerCase() === "f") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    }
  });
  document.getElementById("stage").addEventListener("click", (event) => {
    if (event.clientX < window.innerWidth * 0.28) show(index - 1);
    else show(index + 1);
  });
  window.addEventListener("hashchange", fromHash);
  fit();
  fromHash();
})();
</script>
</body></html>`;

fs.writeFileSync(path.join(OUT, "kairos-campaign-deck.html"), interactiveHtml);

const browserInst = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browserInst.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.setContent(staticHtml, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);

const slideLocator = page.locator(".slide");
for (let i = 0; i < SLIDES.length; i++) {
  await slideLocator.nth(i).screenshot({ path: path.join(SLIDES_DIR, `${SLIDES[i].name}.png`) });
  console.log(`slide ${i + 1}/${SLIDES.length}: ${SLIDES[i].name}.png`);
}

await page.pdf({
  path: path.join(OUT, "kairos-campaign-deck.pdf"),
  width: "1920px",
  height: "1080px",
  printBackground: true,
  preferCSSPageSize: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
});
console.log("kairos-campaign-deck.pdf");
await page.close();
await browserInst.close();

import { chromium } from "../../web/node_modules/playwright-core/index.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const OUT = path.join(ROOT, "marketing");

const read = (rel) => fs.readFileSync(path.join(ROOT, rel));
const dataUri = (rel, mime = "image/png") =>
  `data:${mime};base64,${read(rel).toString("base64")}`;
const fontUri = (rel) =>
  `data:font/woff2;base64,${read(rel).toString("base64")}`;

const FONTS = `
@font-face { font-family: 'Manrope'; font-style: normal; font-weight: 200 800; src: url(${fontUri("marketing/src/fonts/manrope.woff2")}) format('woff2'); }
@font-face { font-family: 'Instrument Serif'; font-style: normal; font-weight: 400; src: url(${fontUri("marketing/src/fonts/instrument-serif.woff2")}) format('woff2'); }
@font-face { font-family: 'Instrument Serif'; font-style: italic; font-weight: 400; src: url(${fontUri("marketing/src/fonts/instrument-serif-italic.woff2")}) format('woff2'); }
@font-face { font-family: 'Geist Mono'; font-style: normal; font-weight: 100 900; src: url(${fontUri("marketing/src/fonts/geist-mono.woff2")}) format('woff2'); }
`;

const IMG = {
  logo: dataUri("web/public/brand/kairos-mark.png"),
  dashboard: dataUri("web/docs/screenshots/dashboard.png"),
  timer: dataUri("web/docs/screenshots/timer.png"),
  calendar: dataUri("web/docs/screenshots/calendar.png"),
  goals: dataUri("web/docs/screenshots/goals.png"),
  analytics: dataUri("web/docs/screenshots/analytics.png"),
  macTimer: dataUri("web/public/brand/mac-timer.png"),
  macMenubar: dataUri("web/public/brand/mac-menubar.png"),
  macPopover: dataUri("web/public/brand/mac-popover.png"),
  sage: dataUri("web/docs/screenshots/mobile/sage-lcd.webp", "image/webp"),
  amber: dataUri("web/docs/screenshots/mobile/amber-crt.webp", "image/webp"),
  vaporwave: dataUri("web/docs/screenshots/mobile/vaporwave.webp", "image/webp"),
  glass: dataUri("web/docs/screenshots/mobile/glass-obsidian.webp", "image/webp"),
  blueprint: dataUri("web/docs/screenshots/mobile/blueprint.webp", "image/webp"),
  newsprint: dataUri("web/docs/screenshots/mobile/newsprint.webp", "image/webp"),
  yellow: dataUri("web/docs/screenshots/mobile/yellow-contrast.webp", "image/webp"),
};

const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.42'/></svg>`,
)}")`;

const BASE = `
${FONTS}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 100%; height: 100%; background: #07090a; color: #f5f1e8; font-family: 'Manrope', -apple-system, sans-serif; -webkit-font-smoothing: antialiased; overflow: hidden; }
.stage { position: relative; width: 100%; height: 100%; overflow: hidden; background: #07090a; }
.grain { position: absolute; inset: 0; pointer-events: none; z-index: 30; opacity: .18; mix-blend-mode: overlay; background-image: ${NOISE}; background-size: 180px 180px; }
.gridlines { position: absolute; inset: 0; pointer-events: none; background-image: linear-gradient(90deg, rgba(245,241,232,.045) 1px, transparent 1px); background-size: calc(100% / 12) 100%; }
.vignette { position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 180px 50px rgba(0,0,0,.55); }
.mono { font-family: 'Geist Mono', monospace; font-weight: 500; letter-spacing: .18em; text-transform: uppercase; }
.serif { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; }
.outline { color: transparent; -webkit-text-stroke: 2px #f5f1e8; }
.lime { color: #d6ff3f; }
.row { display: flex; align-items: center; }
.between { justify-content: space-between; }
.brand { display: inline-flex; align-items: center; gap: 13px; }
.brand img { width: 38px; height: 38px; border-radius: 11px; box-shadow: 0 6px 20px rgba(0,0,0,.45); }
.brand .name { font-size: 20px; font-weight: 800; letter-spacing: .2em; }
.brand .sub { font-size: 9px; color: rgba(245,241,232,.45); letter-spacing: .2em; margin-top: 2px; }
.pill { display: inline-flex; align-items: center; gap: 10px; border-radius: 999px; padding: 12px 20px; font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
.pill-lime { background: #d6ff3f; color: #08090a; box-shadow: 0 0 50px -16px rgba(214,255,63,.8); }
.pill-ghost { border: 1px solid rgba(245,241,232,.22); color: rgba(245,241,232,.82); background: rgba(245,241,232,.04); }
.dot { width: 7px; height: 7px; border-radius: 50%; background: #d6ff3f; box-shadow: 0 0 12px rgba(214,255,63,.8); }
.kicker { display: inline-flex; align-items: center; gap: 10px; font-family: 'Geist Mono', monospace; font-size: 11px; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: #d6ff3f; }
.kicker::before { content: ''; width: 24px; height: 1px; background: #d6ff3f; opacity: .6; }
.browser { position: relative; overflow: hidden; border-radius: 24px; border: 1px solid rgba(245,241,232,.16); background: #0b0d10; box-shadow: 0 70px 130px -45px rgba(0,0,0,.95), 0 30px 60px -30px rgba(0,0,0,.85), 0 0 100px -35px rgba(214,255,63,.24), inset 0 1px 0 rgba(255,255,255,.12); }
.browser-top { height: 34px; display: flex; align-items: center; justify-content: space-between; padding: 0 14px; background: linear-gradient(180deg, #15181e, #0d0f13); border-bottom: 1px solid rgba(255,255,255,.07); }
.dots { display: flex; gap: 6px; }
.dots i { width: 8px; height: 8px; display: block; border-radius: 50%; background: rgba(245,241,232,.18); }
.dots i:nth-child(3) { background: rgba(214,255,63,.75); }
.browser-title { font-family: 'Geist Mono', monospace; font-size: 8px; letter-spacing: .18em; text-transform: uppercase; color: rgba(245,241,232,.35); }
.browser-view { position: relative; background: #0b0d11; }
.browser-view img { display: block; width: 100%; height: auto; }
.browser-view::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(115deg, rgba(255,255,255,.08), transparent 24%, transparent 78%, rgba(255,255,255,.03)); mix-blend-mode: screen; }
.phone { position: relative; padding: 3px; border-radius: 44px; background: linear-gradient(145deg, #f1f1f6 0%, #a9abb6 12%, #5a5c68 28%, #242630 48%, #12141b 62%, #474a56 80%, #c4c6d0 100%); box-shadow: 0 42px 80px -34px rgba(0,0,0,.96), 0 14px 28px -14px rgba(0,0,0,.92), inset 0 1px 0 rgba(255,255,255,.34), inset 0 -1px 0 rgba(0,0,0,.55); }
.phone-inner { border-radius: 41px; padding: 5px; background: linear-gradient(180deg, #14161c, #08090c); box-shadow: inset 0 1px 0 rgba(255,255,255,.1); }
.phone-screen { position: relative; overflow: hidden; border-radius: 36px; background: #000; box-shadow: inset 0 0 0 1px rgba(0,0,0,.7); }
.phone-screen img { display: block; width: 100%; height: auto; }
.phone-screen::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(115deg, rgba(255,255,255,.18), rgba(255,255,255,.035) 20%, transparent 34%, transparent 72%, rgba(255,255,255,.07) 86%, transparent); opacity: .65; mix-blend-mode: screen; border-radius: 36px; box-shadow: inset 0 0 1px rgba(255,255,255,.2), inset 0 0 22px rgba(0,0,0,.38); }
.phone-hole { position: absolute; z-index: 3; top: 13px; left: 50%; width: 12px; height: 12px; margin-left: -6px; border-radius: 50%; background: #020307; box-shadow: inset 0 0 0 1px rgba(255,255,255,.16), 0 0 0 1px rgba(0,0,0,.7); }
.phone-hole::after { content: ''; position: absolute; left: 3px; top: 3px; width: 3px; height: 3px; border-radius: 50%; background: rgba(127,198,255,.72); }
.phone-btn { position: absolute; width: 4px; border-radius: 3px; background: linear-gradient(180deg, #e4e5eb, #7c7f8b 24%, #30323c 58%, #8f929f); box-shadow: inset 1px 0 0 rgba(255,255,255,.32), 0 1px 2px rgba(0,0,0,.65); }
.phone-btn.l1 { left: -3px; top: 19%; height: 40px; }
.phone-btn.l2 { left: -3px; top: 28%; height: 64px; }
.phone-btn.r1 { right: -3px; top: 23%; height: 76px; }
.footer-rule { height: 1px; background: linear-gradient(90deg, rgba(245,241,232,.22), rgba(245,241,232,.05)); }
`;

const browser = (img, title = "Kairos — Home") => `
  <div class="browser">
    <div class="browser-top">
      <span class="dots"><i></i><i></i><i></i></span>
      <span class="browser-title">${title}</span>
      <span class="browser-title">kairos-app.live</span>
    </div>
    <div class="browser-view"><img src="${img}" alt=""></div>
  </div>`;

const phone = (img, extra = "", hole = true) => `
  <div class="phone ${extra}">
    <span class="phone-btn l1"></span><span class="phone-btn l2"></span><span class="phone-btn r1"></span>
    <div class="phone-inner">
      <div class="phone-screen">
        ${hole ? '<span class="phone-hole"></span>' : ""}
        <img src="${img}" alt="">
      </div>
    </div>
  </div>`;

const brandTop = (left = "Time well spent", right = "Own your hours — 01") => `
  <div class="row between" style="position:absolute;left:64px;right:64px;top:44px;z-index:10;">
    <div class="brand">
      <img src="${IMG.logo}" alt="">
      <div><div class="name">KAIROS</div><div class="sub mono">${left}</div></div>
    </div>
    <div class="row" style="gap:16px;">
      <span class="mono" style="font-size:10px;color:rgba(245,241,232,.36);">${right}</span>
      <span class="dot"></span>
    </div>
  </div>`;

const pageHtml = (w, h, body, css = "") => `<!doctype html>
<html><head><meta charset="utf-8"><style>${BASE}
html,body{width:${w}px;height:${h}px;}
${css}</style></head><body><div class="stage">${body}<div class="grain"></div><div class="vignette"></div></div></body></html>`;

// ---------------------------------------------------------------------------
// 1. Key art — 1600 × 900
// ---------------------------------------------------------------------------
const keyArt = pageHtml(1600, 900, `
  <div class="gridlines" style="opacity:.7;"></div>
  <div style="position:absolute;inset:0;background:
    radial-gradient(ellipse 62% 62% at 12% 10%, rgba(214,255,63,.16), transparent 64%),
    radial-gradient(ellipse 55% 62% at 88% 68%, rgba(244,133,98,.17), transparent 68%),
    radial-gradient(ellipse 38% 42% at 78% 18%, rgba(92,133,255,.10), transparent 72%),
    linear-gradient(155deg, #07090a 0%, #06080a 52%, #090b0c 100%);"></div>
  <div class="mono" style="position:absolute;right:66px;bottom:58px;font-size:166px;line-height:.8;font-weight:800;color:transparent;-webkit-text-stroke:1px rgba(245,241,232,.055);letter-spacing:-.08em;">00:31:07</div>
  ${brandTop("Time well spent", "Campaign 01 / 2026")}
  <div style="position:absolute;left:64px;top:152px;width:700px;z-index:10;">
    <div class="kicker">A calm time tracker</div>
    <div style="margin-top:20px;font-size:154px;line-height:.82;font-weight:800;letter-spacing:-.075em;text-transform:uppercase;">
      <div>OWN</div>
      <div>YOUR</div>
      <div class="outline" style="-webkit-text-stroke-width:2.2px;">HOURS.</div>
    </div>
    <div class="serif" style="margin-top:24px;width:560px;font-size:31px;line-height:1.15;letter-spacing:-.01em;color:rgba(245,241,232,.78);">
      A quiet record of where the hours actually went — and whether the week matched your intent.
    </div>
    <div class="row" style="gap:16px;margin-top:26px;">
      <div class="pill pill-lime">Start tracking free <span style="font-size:16px;margin-left:2px;">→</span></div>
      <div class="pill pill-ghost mono" style="font-size:10px;letter-spacing:.16em;padding:13px 18px;">kairos-app.live</div>
    </div>
  </div>

  <div style="position:absolute;left:720px;top:168px;width:1010px;transform:perspective(1900px) rotateY(-12deg) rotateX(3deg) rotateZ(1.2deg);transform-style:preserve-3d;z-index:6;">
    <div style="position:absolute;-inset:80px;background:
      radial-gradient(ellipse 52% 50% at 46% 44%, rgba(214,255,63,.20), transparent 70%),
      radial-gradient(ellipse 44% 55% at 68% 64%, rgba(244,133,98,.22), transparent 72%);
      filter:blur(50px);"></div>
    <div style="position:relative;">
      ${browser(IMG.dashboard, "Kairos — Home")}
    </div>
  </div>

  <!-- floating live status card -->
  <div style="position:absolute;left:702px;top:132px;z-index:12;display:flex;align-items:center;gap:12px;padding:13px 18px;border-radius:18px;border:1px solid rgba(245,241,232,.16);background:rgba(12,14,16,.82);backdrop-filter:blur(18px);box-shadow:0 28px 60px -24px rgba(0,0,0,.85);transform:rotate(-2deg);">
    <span class="dot"></span>
    <span class="mono" style="font-size:10px;color:rgba(245,241,232,.56);">Live now</span>
    <span style="font-family:'Geist Mono',monospace;font-size:23px;font-weight:700;color:#f5f1e8;letter-spacing:-.02em;">00:31:07</span>
    <span style="height:18px;width:1px;background:rgba(245,241,232,.15);"></span>
    <span style="font-size:12px;font-weight:700;color:rgba(245,241,232,.72);">Startup Work</span>
  </div>

  <!-- floating week stat -->
  <div style="position:absolute;left:1360px;top:660px;z-index:12;width:212px;padding:18px 20px;border-radius:20px;border:1px solid rgba(214,255,63,.26);background:rgba(10,12,10,.88);backdrop-filter:blur(18px);box-shadow:0 30px 70px -26px rgba(0,0,0,.9), 0 0 40px -20px rgba(214,255,63,.45);transform:rotate(2deg);">
    <div class="mono" style="font-size:8px;color:rgba(245,241,232,.42);">This week</div>
    <div style="font-size:36px;font-weight:800;letter-spacing:-.055em;margin-top:4px;">42h 45m</div>
    <div style="margin-top:8px;font-size:11px;font-weight:700;color:#d6ff3f;">↗ 202% vs last week</div>
  </div>

  <div style="position:absolute;left:64px;right:64px;bottom:42px;z-index:14;">
    <div class="footer-rule"></div>
    <div class="row between" style="margin-top:18px;">
      <div class="row" style="gap:22px;">
        <span class="mono" style="font-size:9px;color:rgba(245,241,232,.54);">Web</span>
        <span class="mono" style="font-size:9px;color:rgba(245,241,232,.54);">macOS</span>
        <span class="mono" style="font-size:9px;color:rgba(245,241,232,.54);">Windows</span>
        <span class="mono" style="font-size:9px;color:rgba(245,241,232,.54);">Android</span>
      </div>
      <span class="mono" style="font-size:9px;color:rgba(245,241,232,.34);">Private by default · Offline-ready · No ads</span>
    </div>
  </div>
`);

// ---------------------------------------------------------------------------
// 2. Launch banner — 1200 × 630
// ---------------------------------------------------------------------------
const launchBanner = pageHtml(1200, 630, `
  <div style="position:absolute;inset:0;background:
    radial-gradient(ellipse 60% 70% at 8% 10%, rgba(214,255,63,.16), transparent 65%),
    radial-gradient(ellipse 56% 70% at 90% 64%, rgba(244,133,98,.20), transparent 70%),
    linear-gradient(150deg,#07090a,#080a0b);"></div>
  <div class="gridlines" style="opacity:.65;"></div>
  <div style="position:absolute;left:46px;top:36px;z-index:10;" class="brand">
    <img src="${IMG.logo}" alt="" style="width:32px;height:32px;border-radius:9px;">
    <div><div class="name" style="font-size:17px;">KAIROS</div><div class="sub mono">Time well spent</div></div>
  </div>
  <div style="position:absolute;right:46px;top:48px;z-index:10;" class="mono">
    <span style="font-size:9px;color:rgba(245,241,232,.38);">Free to start · No card required</span>
  </div>
  <div style="position:absolute;left:46px;top:134px;z-index:10;width:620px;">
    <div class="kicker" style="font-size:9px;">A calm time tracker</div>
    <div style="margin-top:18px;font-size:118px;line-height:.82;font-weight:800;letter-spacing:-.075em;text-transform:uppercase;">
      <div>OWN YOUR</div>
      <div class="outline" style="-webkit-text-stroke-width:1.8px;">HOURS.</div>
    </div>
    <div class="serif" style="margin-top:22px;max-width:470px;font-size:25px;line-height:1.15;color:rgba(245,241,232,.76);">
      Know whether your hours matched your intent.
    </div>
    <div class="row" style="gap:12px;margin-top:24px;">
      <div class="pill pill-lime" style="font-size:10px;padding:11px 17px;">Start free <span style="font-size:13px;">→</span></div>
      <span class="mono" style="font-size:9px;color:rgba(245,241,232,.46);">kairos-app.live</span>
    </div>
  </div>
  <div style="position:absolute;left:640px;top:122px;width:700px;transform:perspective(1400px) rotateY(-9deg) rotateX(2deg) rotateZ(.8deg);z-index:6;">
    <div style="position:absolute;inset:-50px;background:radial-gradient(ellipse at 50% 50%, rgba(214,255,63,.18), rgba(244,133,98,.12) 45%, transparent 72%);filter:blur(38px);"></div>
    <div style="position:relative;">${browser(IMG.dashboard, "Kairos — Home")}</div>
  </div>
  <div style="position:absolute;left:590px;bottom:70px;z-index:12;display:flex;align-items:center;gap:10px;padding:10px 15px;border-radius:14px;border:1px solid rgba(245,241,232,.16);background:rgba(10,12,14,.86);backdrop-filter:blur(16px);box-shadow:0 24px 50px -22px rgba(0,0,0,.9);transform:rotate(-1.8deg);">
    <span class="dot"></span>
    <span class="mono" style="font-size:8px;color:rgba(245,241,232,.45);">Live</span>
    <span style="font-family:'Geist Mono',monospace;font-size:19px;font-weight:700;">00:31:07</span>
  </div>
  <div style="position:absolute;left:46px;right:46px;bottom:26px;z-index:14;">
    <div class="footer-rule"></div>
    <div class="row between" style="margin-top:12px;">
      <span class="mono" style="font-size:8px;color:rgba(245,241,232,.46);">Web · macOS · Windows · Android</span>
      <span class="mono" style="font-size:8px;color:rgba(245,241,232,.3);">Private by default · Offline-ready</span>
    </div>
  </div>
`);

// ---------------------------------------------------------------------------
// 3. Social square — 1080 × 1080
// ---------------------------------------------------------------------------
const socialSquare = pageHtml(1080, 1080, `
  <div style="position:absolute;inset:0;background:
    radial-gradient(ellipse 64% 60% at 95% 4%, rgba(214,255,63,.17), transparent 64%),
    radial-gradient(ellipse 55% 60% at 8% 92%, rgba(244,133,98,.19), transparent 68%),
    linear-gradient(160deg,#07090a,#080a0b);"></div>
  <div class="gridlines" style="opacity:.55;"></div>
  <div style="position:absolute;right:-120px;top:34px;width:520px;height:520px;border-radius:50%;border:1px solid rgba(214,255,63,.16);box-shadow:inset 0 0 100px rgba(214,255,63,.06);"></div>
  <div style="position:absolute;right:-70px;top:84px;width:420px;height:420px;border-radius:50%;border:1px solid rgba(214,255,63,.10);"></div>
  <div class="row between" style="position:absolute;left:64px;right:64px;top:44px;z-index:10;">
    <div class="brand">
      <img src="${IMG.logo}" alt="">
      <div><div class="name">KAIROS</div><div class="sub mono">Time well spent</div></div>
    </div>
    <div class="row" style="gap:16px;">
      <span class="mono" style="font-size:10px;color:rgba(245,241,232,.36);">Issue 01 / Focus</span>
      <span class="dot"></span>
    </div>
  </div>
  <div style="position:absolute;left:64px;right:64px;top:142px;z-index:10;">
    <div class="row between">
      <div class="kicker">The calm time tracker</div>
      <div class="mono" style="font-size:9px;color:rgba(245,241,232,.38);">OWN YOUR HOURS.</div>
    </div>
    <div style="margin-top:22px;font-size:176px;line-height:.8;font-weight:800;letter-spacing:-.08em;text-transform:uppercase;">
      <div>OWN YOUR</div>
      <div class="outline" style="-webkit-text-stroke-width:2.2px;">HOURS.</div>
    </div>
  </div>
  <div class="serif" style="position:absolute;left:64px;top:490px;width:620px;z-index:11;font-size:31px;line-height:1.12;color:rgba(245,241,232,.82);">
    Know whether your hours matched your intent.
  </div>
  <div style="position:absolute;left:64px;top:584px;z-index:10;display:flex;align-items:center;gap:10px;">
    <div class="pill pill-lime" style="font-size:10px;padding:10px 16px;">Free to start <span style="font-size:13px;">→</span></div>
    <div class="pill pill-ghost mono" style="font-size:8px;padding:10px 14px;">kairos-app.live</div>
  </div>
  <!-- sticker -->
  <div style="position:absolute;left:842px;top:470px;z-index:14;width:150px;height:150px;border-radius:50%;background:#d6ff3f;color:#08090a;display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(9deg);box-shadow:0 24px 50px -22px rgba(0,0,0,.8), 0 0 50px -14px rgba(214,255,63,.6);">
    <div style="font-family:'Geist Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.13em;line-height:1.55;text-transform:uppercase;">Free<br>forever<br>plan ✦</div>
  </div>
  <div style="position:absolute;left:56px;top:654px;width:1010px;transform:perspective(1600px) rotateX(2deg) rotateY(-5deg) rotateZ(-1.1deg);z-index:8;">
    <div style="position:absolute;inset:-55px;background:radial-gradient(ellipse at 50% 55%, rgba(244,133,98,.2), rgba(214,255,63,.10) 45%, transparent 72%);filter:blur(46px);"></div>
    <div style="position:relative;">${browser(IMG.dashboard, "Kairos — Home")}</div>
  </div>
`, `
.stage { background: #07090a; }
`);;

// ---------------------------------------------------------------------------
// 4. Story — 1080 × 1920
// ---------------------------------------------------------------------------
const story = pageHtml(1080, 1920, `
  <div style="position:absolute;inset:0;background:
    radial-gradient(ellipse 80% 42% at 50% 6%, rgba(214,255,63,.16), transparent 66%),
    radial-gradient(ellipse 74% 46% at 12% 76%, rgba(244,133,98,.16), transparent 70%),
    radial-gradient(ellipse 64% 50% at 92% 90%, rgba(92,133,255,.11), transparent 72%),
    linear-gradient(165deg,#07090a,#080a0b 60%,#06080a);"></div>
  <div class="gridlines" style="opacity:.45;"></div>
  <div style="position:absolute;left:-150px;top:990px;width:640px;height:640px;border-radius:50%;border:1px solid rgba(214,255,63,.12);"></div>
  <div style="position:absolute;right:-190px;top:1150px;width:600px;height:600px;border-radius:50%;border:1px solid rgba(245,241,232,.07);"></div>
  ${brandTop("Time well spent", "Story / 01")}
  <div style="position:absolute;left:64px;right:64px;top:164px;z-index:10;">
    <div class="kicker" style="font-size:12px;">A calm time tracker</div>
    <div style="margin-top:30px;font-size:204px;line-height:.8;font-weight:800;letter-spacing:-.08em;text-transform:uppercase;">
      <div>OWN</div>
      <div>YOUR</div>
      <div class="outline" style="-webkit-text-stroke-width:2.4px;">HOURS.</div>
    </div>
    <div class="serif" style="margin-top:34px;max-width:720px;font-size:39px;line-height:1.12;color:rgba(245,241,232,.8);">
      A calm record of where the week actually went.
    </div>
  </div>
  <div style="position:absolute;left:100px;right:100px;top:788px;z-index:8;transform:perspective(1500px) rotateX(2deg) rotateZ(-.8deg);">
    <div style="position:absolute;inset:-45px;background:radial-gradient(ellipse at 50% 50%, rgba(214,255,63,.18), rgba(244,133,98,.15) 48%, transparent 72%);filter:blur(42px);"></div>
    <div style="position:relative;">${browser(IMG.dashboard, "Kairos — Home")}</div>
  </div>

  <div style="position:absolute;left:84px;top:1248px;width:190px;z-index:12;transform:rotate(-4deg);">${phone(IMG.sage)}</div>
  <div style="position:absolute;left:446px;top:1206px;width:190px;z-index:14;transform:rotate(1.5deg);">${phone(IMG.amber)}</div>
  <div style="position:absolute;right:84px;top:1250px;width:190px;z-index:12;transform:rotate(4.5deg);">${phone(IMG.glass)}</div>

  <div style="position:absolute;left:64px;right:64px;bottom:104px;z-index:20;">
    <div class="row between" style="align-items:flex-end;">
      <div>
        <div class="mono" style="font-size:10px;color:rgba(245,241,232,.4);margin-bottom:12px;">Start in the next thirty seconds</div>
        <div class="pill pill-lime" style="font-size:16px;padding:17px 28px;">Start tracking free <span style="font-size:21px;">→</span></div>
      </div>
      <div style="text-align:right;">
        <div class="mono" style="font-size:11px;color:rgba(245,241,232,.55);">kairos-app.live</div>
        <div class="mono" style="font-size:8px;color:rgba(245,241,232,.3);margin-top:7px;">No card required</div>
      </div>
    </div>
  </div>
  <div style="position:absolute;left:64px;right:64px;bottom:54px;z-index:20;">
    <div class="footer-rule"></div>
    <div class="row between" style="margin-top:14px;">
      <span class="mono" style="font-size:8px;color:rgba(245,241,232,.42);">Web · macOS · Windows · Android</span>
      <span class="mono" style="font-size:8px;color:rgba(245,241,232,.3);">Private by default · No ads</span>
    </div>
  </div>
`);

// ---------------------------------------------------------------------------
// Carousel helpers / shared chrome — 1080 × 1350
// ---------------------------------------------------------------------------
const carouselBase = (w, h, body, bgCss = "") => pageHtml(w, h, `
  <div style="position:absolute;inset:0;background:${bgCss || "radial-gradient(ellipse 60% 55% at 90% 8%, rgba(214,255,63,.15), transparent 64%), radial-gradient(ellipse 55% 60% at 10% 88%, rgba(244,133,98,.18), transparent 70%), linear-gradient(160deg,#07090a,#080a0b)"};"></div>
  <div class="gridlines" style="opacity:.5;"></div>
  <div class="row between" style="position:absolute;left:54px;right:54px;top:38px;z-index:20;">
    <div class="brand">
      <img src="${IMG.logo}" alt="" style="width:32px;height:32px;border-radius:9px;">
      <div><div class="name" style="font-size:17px;">KAIROS</div><div class="sub mono">Time well spent</div></div>
    </div>
    <span class="mono" style="font-size:9px;color:rgba(245,241,232,.35);">Campaign / 2026</span>
  </div>
  <div style="position:absolute;left:54px;right:54px;bottom:34px;z-index:20;">
    <div class="footer-rule"></div>
    <div class="row between" style="margin-top:13px;">
      <span class="mono" style="font-size:8px;color:rgba(245,241,232,.44);">kairos-app.live</span>
      <span class="mono" style="font-size:8px;color:rgba(245,241,232,.3);">Private · calm · built for focus</span>
    </div>
  </div>
  ${body}
`);

const carouselFocus = carouselBase(1080, 1350, `
  <div class="row between" style="position:absolute;left:54px;right:54px;top:105px;z-index:15;">
    <div class="kicker">01 — Focus</div>
    <div class="mono" style="font-size:9px;color:rgba(245,241,232,.35);">Timer + Pomodoro</div>
  </div>
  <div style="position:absolute;left:54px;right:54px;top:148px;z-index:15;">
    <div style="font-size:126px;line-height:.83;font-weight:800;letter-spacing:-.075em;text-transform:uppercase;">
      <div>ONE CLICK.</div>
      <div class="outline" style="-webkit-text-stroke-width:1.8px;">ZERO CEREMONY.</div>
    </div>
    <div class="serif" style="margin-top:25px;max-width:760px;font-size:34px;line-height:1.15;color:rgba(245,241,232,.76);">
      Start the clock first. Choose the project later.
    </div>
  </div>
  <div style="position:absolute;left:62px;top:524px;width:975px;z-index:8;transform:perspective(1500px) rotateY(-2deg) rotateX(1deg);">
    <div style="position:absolute;inset:-48px;background:radial-gradient(ellipse at 50% 48%, rgba(244,133,98,.22), rgba(214,255,63,.1) 48%, transparent 72%);filter:blur(42px);"></div>
    <div style="position:relative;">${browser(IMG.timer, "Kairos — Timer")}</div>
  </div>
  <div style="position:absolute;left:62px;top:1148px;z-index:16;display:flex;align-items:center;gap:11px;padding:12px 17px;border-radius:15px;border:1px solid rgba(214,255,63,.28);background:rgba(9,11,10,.86);backdrop-filter:blur(16px);">
    <span class="dot"></span><span class="mono" style="font-size:9px;color:rgba(245,241,232,.52);">Live timer</span>
    <span style="font-family:'Geist Mono',monospace;font-size:21px;font-weight:700;">00:31:07</span>
    <span style="height:16px;width:1px;background:rgba(245,241,232,.16);"></span>
    <span style="font-size:12px;font-weight:700;color:rgba(245,241,232,.7);">Pause, resume, switch mid-session.</span>
  </div>
`, `radial-gradient(ellipse 58% 55% at 92% 8%, rgba(244,133,98,.18), transparent 65%), radial-gradient(ellipse 50% 50% at 8% 88%, rgba(214,255,63,.14), transparent 70%), linear-gradient(160deg,#07090a,#080a0b)`);

const carouselCalendar = carouselBase(1080, 1350, `
  <div class="row between" style="position:absolute;left:54px;right:54px;top:105px;z-index:15;">
    <div class="kicker">02 — Calendar</div>
    <div class="mono" style="font-size:9px;color:rgba(245,241,232,.35);">Week as a canvas</div>
  </div>
  <div style="position:absolute;left:54px;right:54px;top:148px;z-index:15;">
    <div style="font-size:126px;line-height:.83;font-weight:800;letter-spacing:-.075em;text-transform:uppercase;">
      <div>FIX YOUR WEEK</div>
      <div class="outline" style="-webkit-text-stroke-width:1.8px;">IN SECONDS.</div>
    </div>
    <div class="serif" style="margin-top:25px;max-width:760px;font-size:34px;line-height:1.15;color:rgba(245,241,232,.76);">
      Drag to create. Drag to move. Right-click to edit.
    </div>
  </div>
  <div style="position:absolute;left:62px;top:524px;width:975px;z-index:8;transform:perspective(1500px) rotateY(2deg) rotateX(1deg);">
    <div style="position:absolute;inset:-48px;background:radial-gradient(ellipse at 50% 48%, rgba(78,141,255,.23), rgba(214,255,63,.09) 48%, transparent 72%);filter:blur(42px);"></div>
    <div style="position:relative;">${browser(IMG.calendar, "Kairos — Calendar")}</div>
  </div>
  <div style="position:absolute;right:62px;top:1148px;z-index:16;display:flex;align-items:center;gap:11px;padding:12px 17px;border-radius:15px;border:1px solid rgba(245,241,232,.16);background:rgba(9,11,12,.86);backdrop-filter:blur(16px);">
    <span class="mono" style="font-size:9px;color:rgba(245,241,232,.52);">Every entry stays editable</span>
    <span style="height:16px;width:1px;background:rgba(245,241,232,.16);"></span>
    <span style="font-size:12px;font-weight:700;color:#d6ff3f;">Drag · resize · rewrite</span>
  </div>
`, `radial-gradient(ellipse 60% 55% at 90% 8%, rgba(79,141,255,.17), transparent 65%), radial-gradient(ellipse 52% 50% at 8% 88%, rgba(214,255,63,.13), transparent 70%), linear-gradient(160deg,#07090a,#080a0b)`);

const carouselGoals = carouselBase(1080, 1350, `
  <div class="row between" style="position:absolute;left:54px;right:54px;top:105px;z-index:15;">
    <div class="kicker" style="color:#7affd0;">03 — Goals &amp; Habits</div>
    <div class="mono" style="font-size:9px;color:rgba(245,241,232,.35);">Intent, measured</div>
  </div>
  <div style="position:absolute;left:54px;right:54px;top:148px;z-index:15;">
    <div style="font-size:126px;line-height:.83;font-weight:800;letter-spacing:-.075em;text-transform:uppercase;">
      <div>GOALS THAT</div>
      <div class="outline" style="-webkit-text-stroke-width:1.8px;">TELL THE TRUTH.</div>
    </div>
    <div class="serif" style="margin-top:25px;max-width:790px;font-size:34px;line-height:1.15;color:rgba(245,241,232,.76);">
      Targets that roll up across projects. Streaks counted in minutes — not checkboxes.
    </div>
  </div>
  <div style="position:absolute;left:62px;top:524px;width:975px;z-index:8;transform:perspective(1500px) rotateY(-2deg) rotateX(1deg);">
    <div style="position:absolute;inset:-48px;background:radial-gradient(ellipse at 50% 48%, rgba(61,220,156,.20), rgba(242,193,92,.14) 48%, transparent 72%);filter:blur(42px);"></div>
    <div style="position:relative;">${browser(IMG.goals, "Kairos — Goals & Habits")}</div>
  </div>
  <div style="position:absolute;left:62px;top:1148px;z-index:16;display:flex;align-items:center;gap:11px;padding:12px 17px;border-radius:15px;border:1px solid rgba(122,255,208,.24);background:rgba(9,11,11,.86);backdrop-filter:blur(16px);">
    <span class="dot" style="background:#3ddc9c;box-shadow:0 0 12px rgba(61,220,156,.8);"></span>
    <span class="mono" style="font-size:9px;color:rgba(245,241,232,.52);">Daily · weekly · monthly</span>
    <span style="height:16px;width:1px;background:rgba(245,241,232,.16);"></span>
    <span style="font-size:12px;font-weight:700;color:rgba(245,241,232,.74);">Watch the week match the promise.</span>
  </div>
`, `radial-gradient(ellipse 60% 55% at 90% 8%, rgba(61,220,156,.15), transparent 65%), radial-gradient(ellipse 52% 50% at 8% 88%, rgba(242,193,92,.15), transparent 70%), linear-gradient(160deg,#07090a,#080a0b)`);

const carouselEverywhere = carouselBase(1080, 1350, `
  <div class="row between" style="position:absolute;left:54px;right:54px;top:105px;z-index:15;">
    <div class="kicker" style="color:#ffb17f;">04 — Everywhere</div>
    <div class="mono" style="font-size:9px;color:rgba(245,241,232,.35);">Web · Desktop · Android</div>
  </div>
  <div style="position:absolute;left:54px;right:54px;top:148px;z-index:15;">
    <div style="font-size:126px;line-height:.83;font-weight:800;letter-spacing:-.075em;text-transform:uppercase;">
      <div>YOUR TIMER.</div>
      <div class="outline" style="-webkit-text-stroke-width:1.8px;">EVERY SURFACE.</div>
    </div>
    <div class="serif" style="margin-top:25px;max-width:820px;font-size:34px;line-height:1.15;color:rgba(245,241,232,.76);">
      Web, macOS, Windows, and Android. Offline when the Wi-Fi drops.
    </div>
  </div>
  <div style="position:absolute;left:210px;top:488px;width:660px;z-index:8;transform:rotate(-1.5deg);">
    <div style="position:absolute;inset:-42px;background:radial-gradient(ellipse at 50% 48%, rgba(214,255,63,.18), rgba(244,133,98,.16) 48%, transparent 72%);filter:blur(42px);"></div>
    <div style="position:relative;">${browser(IMG.macTimer, "Kairos for Mac")}</div>
  </div>
  <div style="position:absolute;left:58px;top:500px;width:440px;height:60px;z-index:11;overflow:hidden;border-radius:15px;border:1px solid rgba(245,241,232,.16);box-shadow:0 30px 60px -26px rgba(0,0,0,.9);transform:rotate(-2.5deg);background:#0c0e11;">
    <img src="${IMG.macMenubar}" style="display:block;width:440px;height:auto;">
  </div>
  <div style="position:absolute;left:60px;top:916px;width:160px;z-index:12;transform:rotate(-5deg);">${phone(IMG.sage, "", false)}</div>
  <div style="position:absolute;right:60px;top:916px;width:160px;z-index:12;transform:rotate(5deg);">${phone(IMG.amber, "", false)}</div>
  <div style="position:absolute;left:460px;top:880px;width:160px;z-index:16;transform:rotate(1deg);">${phone(IMG.glass, "", false)}</div>
`, `radial-gradient(ellipse 58% 52% at 92% 8%, rgba(244,133,98,.18), transparent 65%), radial-gradient(ellipse 50% 50% at 8% 88%, rgba(92,133,255,.15), transparent 70%), radial-gradient(ellipse 40% 40% at 50% 72%, rgba(214,255,63,.11), transparent 70%), linear-gradient(160deg,#07090a,#080a0b)`);

// ---------------------------------------------------------------------------
// 8. README banner — 1600 × 400
// ---------------------------------------------------------------------------
const readmeBanner = pageHtml(1600, 400, `
  <div style="position:absolute;inset:0;background:
    radial-gradient(ellipse 50% 100% at 92% 40%, rgba(244,133,98,.22), transparent 70%),
    radial-gradient(ellipse 46% 100% at 8% 4%, rgba(214,255,63,.17), transparent 68%),
    linear-gradient(120deg,#07090a,#080a0b);"></div>
  <div class="gridlines" style="opacity:.55;"></div>
  <div style="position:absolute;left:56px;top:46px;z-index:10;" class="brand">
    <img src="${IMG.logo}" alt="" style="width:42px;height:42px;border-radius:12px;">
    <div><div class="name" style="font-size:22px;">KAIROS</div><div class="sub mono">Time well spent</div></div>
  </div>
  <div style="position:absolute;left:56px;top:132px;z-index:10;">
    <div style="font-size:116px;line-height:.82;font-weight:800;letter-spacing:-.075em;text-transform:uppercase;">OWN YOUR <span class="outline" style="-webkit-text-stroke-width:1.8px;">HOURS.</span></div>
    <div class="serif" style="margin-top:17px;font-size:27px;color:rgba(245,241,232,.72);">A calm time tracker that asks whether your hours matched your intent.</div>
  </div>
  <div style="position:absolute;left:1080px;top:52px;width:600px;transform:perspective(1300px) rotateY(-13deg) rotateZ(1.2deg);z-index:6;">
    <div style="position:absolute;inset:-40px;background:radial-gradient(ellipse at 50% 50%, rgba(214,255,63,.2), rgba(244,133,98,.16) 48%, transparent 72%);filter:blur(34px);"></div>
    <div style="position:relative;transform:scale(1.12);transform-origin:top left;">${browser(IMG.dashboard, "Kairos — Home")}</div>
  </div>
  <div style="position:absolute;left:58px;bottom:32px;z-index:12;" class="row">
    <span class="mono" style="font-size:9px;color:rgba(245,241,232,.5);">Web · macOS · Windows · Android</span>
    <span style="width:4px;height:4px;border-radius:50%;background:rgba(214,255,63,.7);margin:0 14px;"></span>
    <span class="mono" style="font-size:9px;color:rgba(245,241,232,.35);">kairos-app.live</span>
  </div>
`);

// ---------------------------------------------------------------------------
// Render PNGs
// ---------------------------------------------------------------------------
const shots = [
  ["kairos-key-art-1600x900.png", 1600, 900, keyArt],
  ["kairos-launch-banner-1200x630.png", 1200, 630, launchBanner],
  ["kairos-social-square-1080x1080.png", 1080, 1080, socialSquare],
  ["kairos-story-1080x1920.png", 1080, 1920, story],
  ["kairos-carousel-01-focus-1080x1350.png", 1080, 1350, carouselFocus],
  ["kairos-carousel-02-calendar-1080x1350.png", 1080, 1350, carouselCalendar],
  ["kairos-carousel-03-goals-1080x1350.png", 1080, 1350, carouselGoals],
  ["kairos-carousel-04-everywhere-1080x1350.png", 1080, 1350, carouselEverywhere],
  ["kairos-readme-banner-1600x400.png", 1600, 400, readmeBanner],
];

fs.mkdirSync(OUT, { recursive: true });
const browserInst = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browserInst.newPage({ deviceScaleFactor: 1 });
for (const [file, width, height, html] of shots) {
  await page.setViewportSize({ width, height });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, file) });
  console.log(file);
}
await page.close();

// ---------------------------------------------------------------------------
// Press kit — 4 pages, 16:9 PDF
// ---------------------------------------------------------------------------
const pressCss = `
.page { width: 1600px; height: 900px; position: relative; overflow: hidden; page-break-after: always; background: #07090a; }
.page:last-child { page-break-after: auto; }
.pad { padding: 70px 76px; }
.page > div:not([style*="position:absolute"]) { position: relative; z-index: 2; }
`;
const swatches = [
  ["#07090a", "Obsidian"], ["#f5f1e8", "Ivory"], ["#d6ff3f", "Acid Lime"],
  ["#f48562", "Ember"], ["#7c6cf6", "Ultraviolet"], ["#3ddc9c", "Mint"],
].map(([hex, name]) => `<div style="flex:1;"><div style="height:74px;border-radius:14px;background:${hex};border:1px solid rgba(255,255,255,.12);"></div><div style="margin-top:10px;font-size:11px;font-weight:700;">${name}</div><div class="mono" style="font-size:8px;color:rgba(245,241,232,.38);margin-top:3px;">${hex}</div></div>`).join("");

const pressKit = `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}
@page { size: 1600px 900px; margin: 0; }
body { width: 1600px; height: auto; overflow: visible; }
${pressCss}
</style></head><body>
<div class="stage" style="width:1600px;height:auto;background:#07090a;overflow:visible;">
<!-- PAGE 1 -->
<section class="page">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse 62% 60% at 12% 10%, rgba(214,255,63,.16), transparent 64%),radial-gradient(ellipse 55% 62% at 88% 68%, rgba(244,133,98,.18), transparent 68%),linear-gradient(155deg,#07090a,#06080a 52%,#090b0c);"></div>
  <div class="gridlines" style="opacity:.65;"></div>
  ${brandTop("Press & brand kit", "2026 / Media kit")}
  <div style="position:absolute;left:72px;top:182px;width:740px;z-index:10;">
    <div class="kicker">Kairos press kit</div>
    <div style="margin-top:20px;font-size:148px;line-height:.82;font-weight:800;letter-spacing:-.075em;text-transform:uppercase;"><div>OWN</div><div>YOUR</div><div class="outline" style="-webkit-text-stroke-width:2.2px;">HOURS.</div></div>
    <div class="serif" style="margin-top:26px;max-width:560px;font-size:30px;line-height:1.15;color:rgba(245,241,232,.8);">A calm time tracker for people who want to know whether their hours match their intentions.</div>
  </div>
  <div style="position:absolute;left:840px;top:172px;width:850px;transform:perspective(1700px) rotateY(-10deg) rotateX(2deg) rotateZ(1deg);z-index:6;">
    <div style="position:absolute;inset:-70px;background:radial-gradient(ellipse at 50% 50%, rgba(214,255,63,.2), rgba(244,133,98,.16) 50%, transparent 72%);filter:blur(45px);"></div>
    <div style="position:relative;">${browser(IMG.dashboard, "Kairos — Home")}</div>
  </div>
  <div style="position:absolute;left:72px;right:72px;bottom:52px;z-index:14;">
    <div class="footer-rule"></div>
    <div class="row between" style="margin-top:18px;">
      <span class="mono" style="font-size:10px;color:rgba(245,241,232,.54);">kairos-app.live</span>
      <span class="mono" style="font-size:10px;color:rgba(245,241,232,.35);">Media kit · 2026</span>
    </div>
  </div>
</section>

<!-- PAGE 2 -->
<section class="page pad">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse 46% 50% at 95% 0%, rgba(214,255,63,.10), transparent 65%),radial-gradient(ellipse 45% 55% at 0% 100%, rgba(244,133,98,.11), transparent 70%),#080a0b;"></div>
  <div class="row between">
    <div class="brand"><img src="${IMG.logo}" alt=""><div><div class="name" style="font-size:18px;">KAIROS</div><div class="sub mono">Brand overview</div></div></div>
    <span class="mono" style="font-size:9px;color:rgba(245,241,232,.35);">02 / Press kit</span>
  </div>
  <div style="margin-top:72px;display:grid;grid-template-columns:1.1fr .9fr;gap:72px;">
    <div>
      <div class="kicker">What is Kairos</div>
      <div style="margin-top:24px;font-size:78px;line-height:.88;font-weight:800;letter-spacing:-.06em;text-transform:uppercase;">TIME TRACKING<br><span class="outline" style="-webkit-text-stroke-width:1.6px;">THAT RESPECTS</span><br>YOUR FOCUS.</div>
      <p style="margin-top:14px;max-width:710px;font-size:21px;line-height:1.55;color:rgba(245,241,232,.63);">Kairos is a dark-first personal time-tracking workspace built around one question: did the week match your intent? One-click timers, an editable week calendar, roll-up goals and habits, Pomodoro, and honest analytics — on web, macOS, Windows, and Android.</p>
      <div style="margin-top:34px;display:grid;grid-template-columns:1fr 1fr;gap:14px;">
        <div style="padding:22px 24px;border-radius:20px;border:1px solid rgba(214,255,63,.25);background:rgba(214,255,63,.06);"><div class="mono" style="font-size:9px;color:#d6ff3f;">Free forever</div><div style="font-size:21px;font-weight:800;margin-top:7px;">$0</div><div style="font-size:12px;line-height:1.55;color:rgba(245,241,232,.55);margin-top:6px;">Unlimited tracking, full week calendar, history, core analytics. Up to 5 active projects &amp; 3 active goals.</div></div>
        <div style="padding:22px 24px;border-radius:20px;border:1px solid rgba(245,241,232,.16);background:rgba(255,255,255,.03);"><div class="mono" style="font-size:9px;color:rgba(245,241,232,.48);">Kairos Pro</div><div style="font-size:21px;font-weight:800;margin-top:7px;">$6/mo · $60/yr</div><div style="font-size:12px;line-height:1.55;color:rgba(245,241,232,.55);margin-top:6px;">Unlimited projects &amp; goals, Pomodoro, advanced analytics, and styled Android timer themes.</div></div>
      </div>
    </div>
    <div>
      <div style="border:1px solid rgba(245,241,232,.12);border-radius:24px;padding:28px 30px;background:rgba(255,255,255,.025);">
        <div class="mono" style="font-size:9px;color:rgba(245,241,232,.38);">Brand at a glance</div>
        <div style="margin-top:20px;display:grid;gap:17px;">
          ${[
            ["Product", "Kairos — time tracking &amp; focus"],
            ["Tagline", "Time well spent."],
            ["Campaign line", "Own your hours."],
            ["Voice", "Calm, direct, proof-led. Never gamified."],
            ["Palette", "Obsidian · Ivory · Acid Lime · Ember"],
            ["Type", "Manrope · Instrument Serif · Geist Mono"],
            ["Platforms", "Web · macOS 14+ · Windows 11 · Android 8+"],
            ["Links", "kairos-app.live · kairos-app.live/download"],
          ].map(([k,v]) => `<div style="display:grid;grid-template-columns:110px 1fr;gap:16px;align-items:start;"><div class="mono" style="font-size:8px;color:rgba(245,241,232,.33);padding-top:4px;">${k}</div><div style="font-size:14px;line-height:1.35;color:rgba(245,241,232,.78);">${v}</div></div>`).join("")}
        </div>
      </div>
      <div style="display:flex;gap:10px;margin-top:26px;">${swatches}</div>
    </div>
  </div>
  <div style="position:absolute;left:76px;right:76px;bottom:42px;"><div class="footer-rule"></div><div class="row between" style="margin-top:13px;"><span class="mono" style="font-size:8px;color:rgba(245,241,232,.4);">Kairos press kit · 2026</span><span class="mono" style="font-size:8px;color:rgba(245,241,232,.3);">kairos-app.live</span></div></div>
</section>

<!-- PAGE 3 -->
<section class="page pad">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse 50% 50% at 12% 0%, rgba(214,255,63,.08), transparent 68%),radial-gradient(ellipse 50% 55% at 100% 100%, rgba(244,133,98,.1), transparent 70%),#080a0b;"></div>
  <div class="row between">
    <div class="brand"><img src="${IMG.logo}" alt=""><div><div class="name" style="font-size:18px;">KAIROS</div><div class="sub mono">Product gallery</div></div></div>
    <span class="mono" style="font-size:9px;color:rgba(245,241,232,.35);">03 / Press kit</span>
  </div>
  <div style="margin-top:40px;"><div class="kicker">One calm surface for the whole week</div><div style="margin-top:12px;font-size:54px;line-height:.9;font-weight:800;letter-spacing:-.055em;text-transform:uppercase;">TRACK. SHAPE. <span class="outline" style="-webkit-text-stroke-width:1.5px;">REFLECT.</span></div></div>
  <div style="margin-top:22px;display:grid;grid-template-columns:1.85fr 1fr;gap:20px;align-items:start;">
    <div style="border-radius:24px;border:1px solid rgba(245,241,232,.13);background:#0c0e11;padding:10px;overflow:hidden;"><img src="${IMG.timer}" style="width:100%;border-radius:16px;display:block;"><div class="row between" style="padding:12px 10px 5px;"><span class="mono" style="font-size:9px;color:#d6ff3f;">01 / Focus timer</span><span style="font-size:12px;color:rgba(245,241,232,.48);">One-click timers &amp; Pomodoro</span></div></div>
    <div style="display:grid;gap:16px;">
      <div style="border-radius:24px;border:1px solid rgba(245,241,232,.13);background:#0c0e11;padding:10px;overflow:hidden;"><div style="height:216px;overflow:hidden;border-radius:16px;"><img src="${IMG.calendar}" style="width:100%;height:100%;object-fit:cover;object-position:top center;display:block;"></div><div class="row between" style="padding:9px 8px 3px;"><span class="mono" style="font-size:9px;color:#d6ff3f;">02 / Calendar</span><span style="font-size:11px;color:rgba(245,241,232,.45);">Drag, resize, rewrite</span></div></div>
      <div style="border-radius:24px;border:1px solid rgba(245,241,232,.13);background:#0c0e11;padding:10px;overflow:hidden;"><div style="height:216px;overflow:hidden;border-radius:16px;"><img src="${IMG.goals}" style="width:100%;height:100%;object-fit:cover;object-position:top center;display:block;"></div><div class="row between" style="padding:9px 8px 3px;"><span class="mono" style="font-size:9px;color:#d6ff3f;">03 / Goals &amp; habits</span><span style="font-size:11px;color:rgba(245,241,232,.45);">Roll-ups and streaks</span></div></div>
    </div>
  </div>
  <div style="position:absolute;left:76px;right:76px;bottom:42px;"><div class="footer-rule"></div><div class="row between" style="margin-top:13px;"><span class="mono" style="font-size:8px;color:rgba(245,241,232,.4);">Screenshots: kairos-app.live · demo@kairos.app</span><span class="mono" style="font-size:8px;color:rgba(245,241,232,.3);">Desktop &amp; mobile companions included</span></div></div>
</section>

<!-- PAGE 4 -->
<section class="page pad">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse 50% 50% at 88% 6%, rgba(214,255,63,.1), transparent 68%),radial-gradient(ellipse 50% 55% at 0% 100%, rgba(244,133,98,.12), transparent 70%),#080a0b;"></div>
  <div class="row between">
    <div class="brand"><img src="${IMG.logo}" alt=""><div><div class="name" style="font-size:18px;">KAIROS</div><div class="sub mono">Copy &amp; assets</div></div></div>
    <span class="mono" style="font-size:9px;color:rgba(245,241,232,.35);">04 / Press kit</span>
  </div>
  <div style="margin-top:56px;display:grid;grid-template-columns:1fr 1fr;gap:52px;">
    <div>
      <div class="kicker">Boilerplate</div>
      <p style="margin-top:20px;font-size:23px;line-height:1.45;color:rgba(245,241,232,.82);">Kairos is a calm, dark-first time-tracking workspace for people who want to know whether their hours match their intentions. Start a timer in one click, shape the week on a drag-and-drop calendar, and let goals and habits roll up across projects — on the web, macOS, Windows, and Android.</p>
      <div style="margin-top:38px;" class="kicker">Ready-to-post captions</div>
      <div style="margin-top:18px;display:grid;gap:14px;">
        <div style="border:1px solid rgba(245,241,232,.12);border-radius:18px;padding:20px 22px;background:rgba(255,255,255,.025);"><div class="mono" style="font-size:8px;color:#d6ff3f;">Launch post</div><div style="margin-top:9px;font-size:15px;line-height:1.55;color:rgba(245,241,232,.78);">Most trackers tell you how many hours you worked. Kairos asks a better question: did your hours go where you meant them to? One-click timers, a drag-and-drop week calendar, roll-up goals, and calm analytics — free to start. <span style="color:#d6ff3f;">kairos-app.live</span></div></div>
        <div style="border:1px solid rgba(245,241,232,.12);border-radius:18px;padding:20px 22px;background:rgba(255,255,255,.025);"><div class="mono" style="font-size:8px;color:#d6ff3f;">Short social</div><div style="margin-top:9px;font-size:15px;line-height:1.55;color:rgba(245,241,232,.78);">Own your hours. A calm time tracker that respects your focus — web, macOS, Windows, and Android. Free to start, no card required. <span style="color:#d6ff3f;">kairos-app.live</span></div></div>
      </div>
    </div>
    <div>
      <div class="kicker">Campaign asset library</div>
      <div style="margin-top:20px;display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        ${[
          ["Key art", "1600 × 900", "kairos-key-art-1600x900.png"],
          ["Launch banner", "1200 × 630", "kairos-launch-banner-1200x630.png"],
          ["Social square", "1080 × 1080", "kairos-social-square-1080x1080.png"],
          ["Story", "1080 × 1920", "kairos-story-1080x1920.png"],
          ["Carousel 01 · Focus", "1080 × 1350", "kairos-carousel-01-focus-1080x1350.png"],
          ["Carousel 02 · Calendar", "1080 × 1350", "kairos-carousel-02-calendar-1080x1350.png"],
          ["Carousel 03 · Goals", "1080 × 1350", "kairos-carousel-03-goals-1080x1350.png"],
          ["Carousel 04 · Everywhere", "1080 × 1350", "kairos-carousel-04-everywhere-1080x1350.png"],
          ["README banner", "1600 × 400", "kairos-readme-banner-1600x400.png"],
        ].map(([name, size, file]) => `<div style="border:1px solid rgba(245,241,232,.1);border-radius:14px;padding:14px 15px;background:rgba(255,255,255,.02);"><div style="font-size:12px;font-weight:700;">${name}</div><div class="mono" style="font-size:7px;color:rgba(245,241,232,.35);margin-top:5px;">${size}</div></div>`).join("")}
      </div>
      <div style="margin-top:28px;border-radius:20px;border:1px solid rgba(214,255,63,.24);background:rgba(214,255,63,.05);padding:22px 24px;">
        <div class="mono" style="font-size:8px;color:#d6ff3f;">Quick links</div>
        <div style="margin-top:12px;font-size:14px;line-height:1.9;color:rgba(245,241,232,.72);">Web app · <span style="color:#f5f1e8;">kairos-app.live</span><br>Download · <span style="color:#f5f1e8;">kairos-app.live/download</span><br>Demo · <span style="color:#f5f1e8;">demo@kairos.app / demo1234</span><br>Support · <span style="color:#f5f1e8;">support@kairos-app.live</span></div>
      </div>
    </div>
  </div>
  <div style="position:absolute;left:76px;right:76px;bottom:42px;"><div class="footer-rule"></div><div class="row between" style="margin-top:13px;"><span class="mono" style="font-size:8px;color:rgba(245,241,232,.4);">Kairos press kit · 2026</span><span class="mono" style="font-size:8px;color:rgba(245,241,232,.3);">Everything is editable · export available</span></div></div>
</section>
</div></body></html>`;

const pressPage = await browserInst.newPage({ viewport: { width: 1600, height: 900 } });
await pressPage.setContent(pressKit, { waitUntil: "load" });
await pressPage.evaluate(() => document.fonts.ready);
await pressPage.waitForTimeout(300);
await pressPage.pdf({
  path: path.join(OUT, "kairos-press-kit.pdf"),
  width: "1600px",
  height: "900px",
  printBackground: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
});
console.log("kairos-press-kit.pdf");
if (process.env.MARKETING_PREVIEW) {
  const pages = pressPage.locator(".page");
  for (let i = 0; i < await pages.count(); i++) {
    await pages.nth(i).screenshot({ path: `/tmp/kairos-press-page-${i + 1}.png` });
  }
}
await pressPage.close();
await browserInst.close();

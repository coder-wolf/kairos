import Image from "next/image";
import mobileAmberCrt from "../../../docs/screenshots/mobile/amber-crt.webp";
import mobileBlueprint from "../../../docs/screenshots/mobile/blueprint.webp";
import mobileGlassObsidian from "../../../docs/screenshots/mobile/glass-obsidian.webp";
import mobileGreenCrt from "../../../docs/screenshots/mobile/green-crt.webp";
import mobileVaporwave from "../../../docs/screenshots/mobile/vaporwave.webp";
import mobileMonoInk from "../../../docs/screenshots/mobile/mono-ink.webp";
import mobileNewsprint from "../../../docs/screenshots/mobile/newsprint.webp";
import mobileSageLcd from "../../../docs/screenshots/mobile/sage-lcd.webp";
import mobileStudioMetal from "../../../docs/screenshots/mobile/studio-metal.webp";
import mobileYellow from "../../../docs/screenshots/mobile/yellow-contrast.webp";

export type MobileTheme = {
  name: string;
  category: string;
  image: typeof mobileGlassObsidian;
  glow: string;
  tilt: number;
  lift: number;
};

export const retroThemes: MobileTheme[] = [
  {
    name: "Sage LCD '83",
    category: "Retro",
    image: mobileSageLcd,
    glow: "#b9d78c",
    tilt: -4,
    lift: 9,
  },
  {
    name: "Amber CRT",
    category: "Retro",
    image: mobileAmberCrt,
    glow: "#ffb32d",
    tilt: -2,
    lift: 4,
  },
  {
    name: "Green Phosphor CRT",
    category: "Retro",
    image: mobileGreenCrt,
    glow: "#4dff78",
    tilt: 0,
    lift: 0,
  },
  {
    name: "Vaporwave '86",
    category: "Retro",
    image: mobileVaporwave,
    glow: "#ff4fd8",
    tilt: 2,
    lift: 4,
  },
  {
    name: "Blueprint Drafting",
    category: "Retro",
    image: mobileBlueprint,
    glow: "#4f9dff",
    tilt: 4,
    lift: 9,
  },
];

export const otherThemes: MobileTheme[] = [
  {
    name: "Glass Obsidian",
    category: "Glass / Aurora",
    image: mobileGlassObsidian,
    glow: "#4f8df7",
    tilt: -2,
    lift: 6,
  },
  {
    name: "Studio Metal",
    category: "Tactile",
    image: mobileStudioMetal,
    glow: "#b8c2cc",
    tilt: -1,
    lift: 3,
  },
  {
    name: "Mono Ink",
    category: "Minimal",
    image: mobileMonoInk,
    glow: "#e5e5e5",
    tilt: 0,
    lift: 0,
  },
  {
    name: "Newsprint",
    category: "Paper / Print",
    image: mobileNewsprint,
    glow: "#e8dfcf",
    tilt: 1,
    lift: 3,
  },
  {
    name: "Black on Yellow",
    category: "High Contrast",
    image: mobileYellow,
    glow: "#ffe234",
    tilt: 2,
    lift: 6,
  },
];

export const mobileThemes: MobileTheme[] = [...retroThemes, ...otherThemes];

export function MobileThemePhone({
  theme,
  index,
  className = "",
}: {
  theme: MobileTheme;
  index: number;
  className?: string;
}) {
  return (
    <figure className={`group relative shrink-0 snap-center hover:z-20 ${className}`}>
      <div
        className="theme-fan-item relative"
        style={
          {
            "--theme-tilt": `${theme.tilt}deg`,
            "--theme-lift": `${theme.lift}px`,
          } as React.CSSProperties
        }
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-7 -inset-y-8 rounded-[3.5rem] opacity-55 blur-3xl transition-opacity duration-700 group-hover:opacity-90"
          style={{
            background: `radial-gradient(ellipse at 50% 50%, ${theme.glow}80, transparent 68%)`,
          }}
        />
        <div className="theme-phone-frame relative rounded-[2.28rem] p-[2px]">
          <span aria-hidden className="theme-phone-button theme-phone-button-left top-[19%] h-6" />
          <span aria-hidden className="theme-phone-button theme-phone-button-left top-[29%] h-10" />
          <span aria-hidden className="theme-phone-button theme-phone-button-right top-[24%] h-12" />
          <div className="rounded-[calc(2.28rem-2px)] bg-gradient-to-b from-[#16171d] to-[#08090d] p-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-1px_0_rgba(255,255,255,0.04)]">
            <div className="rounded-[calc(2.28rem-12px)] border border-black/80 bg-black p-[1.5px] shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
              <div className="theme-phone-screen relative overflow-hidden rounded-[1.88rem] bg-black">
                <Image
                  src={theme.image}
                  alt={`${theme.name} Android timer theme`}
                  placeholder="blur"
                  sizes="(min-width: 1024px) 190px, 178px"
                  className="h-auto w-full"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-[7px] z-20 h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-[#020307] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16),0_0_0_1px_rgba(0,0,0,0.7)]"
                >
                  <span className="absolute left-[1.4px] top-[1.4px] h-[2.2px] w-[2.2px] rounded-full bg-[#7fc6ff]/75" />
                </span>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[1.88rem] shadow-[inset_0_0_1px_rgba(255,255,255,0.18),inset_0_0_22px_rgba(0,0,0,0.42)]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.20),rgba(255,255,255,0.045)_20%,transparent_34%,transparent_72%,rgba(255,255,255,0.075)_86%,transparent)] opacity-70 mix-blend-screen"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/[0.08] to-transparent"
                />
              </div>
            </div>
          </div>
        </div>
        <figcaption className="relative mt-4 text-center">
          <p
            className="font-mono text-[8.5px] font-medium uppercase tracking-[0.18em]"
            style={{ color: theme.glow }}
          >
            {String(index + 1).padStart(2, "0")} / {theme.category}
          </p>
          <p className="mt-1 text-[12px] font-semibold tracking-[-0.01em] text-white/85">{theme.name}</p>
        </figcaption>
      </div>
    </figure>
  );
}


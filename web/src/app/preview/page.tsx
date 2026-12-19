import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PREVIEW_VARIANTS } from "@/components/preview/variants/shared";

function PreviewCardVisual({ variant }: { variant: (typeof PREVIEW_VARIANTS)[number] }) {
  const isDark = variant.id === "linear" || variant.id === "glass";
  return (
    <div
      className="relative h-44 overflow-hidden rounded-2xl border"
      style={{
        background:
          variant.id === "linear"
            ? "radial-gradient(ellipse 70% 90% at 50% 0%, rgba(139,124,246,0.35), transparent 65%), #08090b"
            : variant.id === "pastel"
              ? "radial-gradient(ellipse 70% 80% at 15% 10%, #e4d5ff, transparent 65%), radial-gradient(ellipse 60% 80% at 88% 20%, #ffd9cc, transparent 65%), radial-gradient(ellipse 60% 80% at 55% 100%, #c9f4e2, transparent 70%), #fbf7ff"
              : variant.id === "glass"
                ? "radial-gradient(ellipse 60% 80% at 25% 0%, rgba(111,143,255,0.4), transparent 65%), radial-gradient(ellipse 60% 80% at 80% 15%, rgba(199,124,255,0.3), transparent 65%), #05060b"
                : variant.id === "editorial"
                  ? "radial-gradient(ellipse 70% 80% at 80% 0%, #f2c9b8, transparent 70%), #f6f1e7"
                  : "linear-gradient(135deg, #f4f4f0 0%, #ebeae3 100%)",
        borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(20,18,14,0.12)",
      }}
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: isDark
            ? "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)"
            : "linear-gradient(to right, rgba(20,18,14,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,18,14,0.06) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div className="relative flex h-full flex-col justify-between p-5" style={{ color: variant.text }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src="/brand/kairos-mark.png"
              alt=""
              width={22}
              height={22}
              className="h-[22px] w-[22px] rounded-md"
            />
            <span className="text-[12px] font-bold tracking-[-0.03em]">kairos</span>
          </div>
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] opacity-45">
            {variant.number} / {variant.label}
          </span>
        </div>

        {variant.id === "pastel" ? (
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[24px] font-extrabold leading-[0.92] tracking-[-0.06em]">
                Make time feel
                <br />
                <span className="bg-gradient-to-r from-[#7b5cff] via-[#ff7a59] to-[#ff9f43] bg-clip-text text-transparent">
                  like yours.
                </span>
              </p>
              <div className="mt-3 flex gap-2">
                <span className="rounded-full bg-[#211735] px-3 py-1.5 text-[8.5px] font-bold text-white">start free</span>
                <span className="rounded-full border border-[#211735]/15 bg-white/70 px-3 py-1.5 text-[8.5px] font-bold">download</span>
              </div>
            </div>
            <div className="hidden h-20 w-28 rotate-[-4deg] rounded-xl border border-white bg-white/75 p-2 sm:block">
              <div className="h-2 w-10 rounded-full bg-[#7b5cff]/40" />
              <p className="mt-1.5 font-mono text-[12px] font-semibold">24:18</p>
              <div className="mt-2 flex gap-1">
                <span className="h-2 w-2 rounded-full bg-[#ff7a59]" />
                <span className="h-2 w-2 rounded-full bg-[#2fbf8f]" />
                <span className="h-2 w-2 rounded-full bg-[#ffc246]" />
              </div>
            </div>
          </div>
        ) : variant.id === "editorial" ? (
          <div className="flex items-end justify-between gap-3">
            <p className="font-serif text-[38px] leading-[0.82] tracking-[-0.04em] text-[#191611]">
              Time,
              <br />
              <span className="italic text-[#c94a2c]">well spent.</span>
            </p>
            <div className="hidden w-24 rotate-[2deg] rounded-[2px] border border-[#191611]/20 bg-[#fbf8f1] p-1.5 shadow-sm sm:block">
              <div className="h-12 rounded-[1px] bg-[#191611]" />
              <div className="mt-1.5 h-1 w-8 bg-[#191611]/20" />
              <div className="mt-1 h-1 w-12 bg-[#191611]/10" />
            </div>
          </div>
        ) : variant.id === "technical" ? (
          <div className="flex items-end justify-between gap-3">
            <p className="text-[31px] font-bold leading-[0.8] tracking-[-0.07em] text-[#090909]">
              TRACK
              <br />
              TIME.
            </p>
            <div className="hidden h-16 w-20 border-2 border-[#090909] bg-[#090909] p-1 font-mono text-[5px] text-white/60 sm:block">
              <p><span className="text-[#ff4d00]">$</span> kairos start</p>
              <p className="text-white/35">→ 00:00:00</p>
              <p className="mt-1 text-[#ff4d00]">▌</p>
            </div>
          </div>
        ) : (
          <div className="flex items-end justify-between gap-3">
            <div>
              <p
                className={
                  variant.id === "linear"
                    ? "bg-gradient-to-b from-white via-white to-white/55 bg-clip-text text-[29px] font-semibold leading-[0.88] tracking-[-0.055em] text-transparent"
                    : "text-[29px] font-semibold leading-[0.88] tracking-[-0.055em]"
                }
              >
                {variant.id === "linear" ? (
                  <>
                    Time tracking,
                    <br />
                    without the
                    <br />
                    busywork.
                  </>
                ) : (
                  <>
                    Command
                    <br />
                    <span className={variant.id === "glass" ? "bg-gradient-to-r from-[#8b9cff] via-[#b486ff] to-[#ff9dd7] bg-clip-text text-transparent" : ""}>
                      your time.
                    </span>
                  </>
                )}
              </p>
              <div className="mt-3 flex gap-2">
                <span
                  className={
                    variant.id === "linear"
                      ? "rounded-lg bg-white px-3 py-1.5 text-[8.5px] font-semibold text-[#08090b]"
                      : "rounded-lg bg-gradient-to-r from-[#6f8fff] via-[#8b7cff] to-[#c77cff] px-3 py-1.5 text-[8.5px] font-semibold text-white"
                  }
                >
                  start free
                </span>
                <span className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[8.5px] font-semibold text-white/70">
                  download
                </span>
              </div>
            </div>
            <div
              className={
                variant.id === "linear"
                  ? "hidden w-24 rotate-[2deg] rounded-xl border border-white/10 bg-white/[0.04] p-2 sm:block"
                  : "hidden w-24 rotate-[2deg] rounded-xl border border-white/15 bg-white/[0.07] p-2 backdrop-blur sm:block"
              }
            >
              <div className="h-1.5 w-10 rounded-full bg-white/20" />
              <p className="mt-1.5 font-mono text-[11px] font-semibold">17h 12m</p>
              <div className="mt-2 flex h-6 items-end gap-1">
                {[40, 75, 55, 90, 60].map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-[2px] bg-[#8b9cf6]"
                    style={{ height: `${h}%`, opacity: i === 3 ? 1 : 0.5 }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PreviewGalleryPage() {
  return (
    <div className="min-h-dvh bg-[#0b0c10] text-white antialiased">
      <header className="border-b border-white/[0.08]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Kairos home">
            <Image src="/brand/kairos-mark.png" alt="" width={28} height={28} className="h-7 w-7 rounded-[8px]" />
            <span className="text-[15px] font-bold tracking-[-0.03em]">kairos</span>
            <span className="ml-2 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/45">
              Design review
            </span>
          </Link>
          <Link href="/" className="text-[12px] font-medium text-white/50 transition-colors hover:text-white">
            Back to live site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a99cff]">
            Landing + downloads · 5 directions
          </p>
          <h1 className="mt-4 text-[38px] font-semibold leading-[1.02] tracking-[-0.05em] md:text-[54px]">
            Pick the next Kairos
            <br />
            <span className="text-white/40">landing page direction.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[14.5px] leading-7 text-white/50">
            Each direction includes a complete landing page and a matching downloads page. Open both, compare
            them, then tell me the number you want and I&apos;ll promote that pair to the production{" "}
            <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[12px] text-white/70">/</code>{" "}
            and{" "}
            <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[12px] text-white/70">/download</code>{" "}
            routes.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {PREVIEW_VARIANTS.map((variant) => (
            <article
              key={variant.id}
              className="flex flex-col rounded-3xl border border-white/[0.09] bg-[#101116] p-4 transition-colors hover:border-white/[0.18]"
            >
              <PreviewCardVisual variant={variant} />
              <div className="flex flex-1 flex-col px-2 pb-1 pt-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] font-semibold text-[#a99cff]">{variant.number}</span>
                      <h2 className="text-[22px] font-semibold tracking-[-0.035em]">{variant.name}</h2>
                    </div>
                    <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-white/35">
                      {variant.label}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1 pt-1" aria-hidden>
                    {variant.swatches.map((color) => (
                      <span
                        key={color}
                        className="h-3.5 w-3.5 rounded-full border border-white/15"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-3 max-w-xl text-[13px] leading-6 text-white/50">{variant.description}</p>
                <div className="mt-6 flex flex-col gap-2.5 border-t border-white/[0.07] pt-5 sm:flex-row">
                  <Link
                    href={`/preview/${variant.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 text-[12.5px] font-semibold text-[#08090b] transition-colors hover:bg-white/90"
                  >
                    View landing <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                  <Link
                    href={`/preview/${variant.id}/download`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 text-[12.5px] font-semibold text-white/80 transition-colors hover:border-white/25 hover:text-white"
                  >
                    View downloads <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            </article>
          ))}

          <article className="flex flex-col justify-between rounded-3xl border border-dashed border-white/[0.12] bg-white/[0.02] p-8 lg:col-span-1">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
                How choosing works
              </p>
              <h2 className="mt-3 text-[24px] font-semibold leading-tight tracking-[-0.035em]">
                Pick a number.
                <br />
                <span className="text-white/40">Both pages change together.</span>
              </h2>
              <p className="mt-3 max-w-md text-[13px] leading-6 text-white/45">
                Production <code className="font-mono text-[11px] text-white/65">/</code> and{" "}
                <code className="font-mono text-[11px] text-white/65">/download</code> stay untouched while
                you compare. Once you choose, I&apos;ll promote the matching landing and downloads pair
                together and wire all navigation links.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {PREVIEW_VARIANTS.map((variant) => (
                <span
                  key={variant.id}
                  className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] text-white/55"
                >
                  {variant.number} · {variant.name}
                </span>
              ))}
            </div>
          </article>
        </div>
      </main>

      <footer className="border-t border-white/[0.07]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-6 text-[11px] text-white/30 sm:flex-row sm:items-center md:px-8">
          <p>© {new Date().getFullYear()} Kairos. Design review previews are noindexed.</p>
          <Link href="/" className="font-medium text-white/45 hover:text-white">
            Back to production site
          </Link>
        </div>
      </footer>
    </div>
  );
}

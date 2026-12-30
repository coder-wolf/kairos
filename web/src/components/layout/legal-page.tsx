import Link from "next/link";
import { ArrowRight, FileText, Receipt, ShieldCheck } from "lucide-react";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { SiteFooter } from "@/components/layout/site-footer";

export type LegalPageSlug = "terms" | "privacy" | "refund";

const legalPages = [
  {
    slug: "terms" as const,
    href: "/terms",
    label: "Terms of Service",
    description: "The rules for using Kairos.",
    icon: FileText,
  },
  {
    slug: "privacy" as const,
    href: "/privacy",
    label: "Privacy Policy",
    description: "What we collect, and what we never collect.",
    icon: ShieldCheck,
  },
  {
    slug: "refund" as const,
    href: "/refund",
    label: "Refund Policy",
    description: "Cancellations, refunds, and billing help.",
    icon: Receipt,
  },
];

export const LEGAL_LAST_UPDATED = "December 12, 2026";
export const SUPPORT_EMAIL = "support@kairos-app.live";

export function LegalPage({
  title,
  intro,
  current,
  signedIn,
  children,
}: {
  title: string;
  intro: string;
  current: LegalPageSlug;
  signedIn: boolean;
  children: React.ReactNode;
}) {
  const related = legalPages.filter((page) => page.slug !== current);

  return (
    <div className="min-h-dvh bg-bg text-text">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-contrast"
      >
        Skip to content
      </a>

      <SiteNavbar signedIn={signedIn} />

      <main id="main">
        <section className="relative overflow-hidden border-b border-border/60" aria-labelledby="legal-heading">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 55% 45% at 50% -10%, color-mix(in srgb, var(--primary) 22%, transparent), transparent 70%)",
            }}
          />
          <div className="relative mx-auto w-full max-w-6xl px-5 pb-12 pt-12 md:px-8 md:pb-16 md:pt-16">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                <FileText className="h-3 w-3 text-primary" aria-hidden />
                Legal · Kairos
              </p>
              <h1
                id="legal-heading"
                className="mt-4 text-[34px] font-extrabold leading-[1.06] tracking-[-0.045em] md:text-[48px]"
              >
                {title}
              </h1>
              <p className="mt-4 text-[14px] leading-7 text-muted md:text-[15px]">{intro}</p>
              <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">
                Last updated: {LEGAL_LAST_UPDATED}
              </p>
            </div>
          </div>
        </section>

        <section className="py-12 md:py-16">
          <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
            <div className="grid gap-10 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-14">
              <aside className="lg:sticky lg:top-24 lg:self-start">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-2">Legal pages</p>
                <nav aria-label="Legal pages" className="mt-3 space-y-2">
                  {legalPages.map((page) => {
                    const Icon = page.icon;
                    const isCurrent = page.slug === current;
                    return (
                      <Link prefetch={false}
                        key={page.slug}
                        href={page.href}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
                          isCurrent
                            ? "border-primary/40 bg-primary-soft text-text"
                            : "border-border bg-surface text-muted hover:border-border-strong hover:text-text"
                        }`}
                      >
                        <Icon
                          className={`mt-0.5 h-4 w-4 shrink-0 ${isCurrent ? "text-primary" : "text-muted-2"}`}
                          aria-hidden
                        />
                        <span>
                          <span className="block text-[12.5px] font-bold">{page.label}</span>
                          <span className="mt-0.5 block text-[11px] leading-5 text-muted-2">{page.description}</span>
                        </span>
                      </Link>
                    );
                  })}
                </nav>

                <div className="mt-4 rounded-2xl border border-border bg-surface p-3.5">
                  <p className="text-[11px] font-bold text-text">Questions?</p>
                  <p className="mt-1 text-[11px] leading-5 text-muted">
                    Email{" "}
                    <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-primary hover:underline">
                      {SUPPORT_EMAIL}
                    </a>{" "}
                    and we&apos;ll help.
                  </p>
                </div>
              </aside>

              <article
                className="max-w-3xl text-[13.5px] leading-7 text-muted [&_a]:font-semibold [&_a]:text-primary [&_a]:underline-offset-2 hover:[&_a]:underline [&_h2]:mt-10 [&_h2]:text-[19px] [&_h2]:font-extrabold [&_h2]:leading-snug [&_h2]:tracking-[-0.02em] [&_h2]:text-text [&_h2:first-child]:mt-0 [&_h3]:mt-6 [&_h3]:text-[14px] [&_h3]:font-bold [&_h3]:text-text [&_li]:pl-1 [&_li::marker]:text-muted-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5"
              >
                {children}

                <div className="mt-12 border-t border-border/60 pt-6">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-2">Related</p>
                  <ul className="mt-3 list-none space-y-2 !pl-0">
                    {related.map((page) => (
                      <li key={page.slug} className="!pl-0">
                        <Link prefetch={false}
                          href={page.href}
                          className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-primary hover:underline"
                        >
                          {page.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter signedIn={signedIn} />
    </div>
  );
}

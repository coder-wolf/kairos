import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Checkout complete",
  description: "Your Kairos Pro checkout is complete.",
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout_id?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawCheckoutId = Array.isArray(params.checkout_id) ? params.checkout_id[0] : params.checkout_id;
  const checkoutId = rawCheckoutId?.trim() ? rawCheckoutId.trim() : null;
  const session = await getSession();
  const signedIn = Boolean(session);

  return (
    <div className="min-h-dvh bg-bg text-text">
      <SiteNavbar signedIn={signedIn} />

      <main className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 55% 45% at 50% -10%, color-mix(in srgb, var(--primary) 22%, transparent), transparent 70%)",
          }}
        />
        <section className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-5 py-20 text-center md:px-8 md:py-28">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-success-soft text-success">
            <CheckCircle2 className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-2">Checkout complete</p>
          <h1 className="mt-3 max-w-xl text-[34px] font-extrabold leading-[1.06] tracking-[-0.045em] md:text-[48px]">
            You&apos;re all set
            <span className="text-primary">.</span>
          </h1>
          <p className="mt-4 max-w-md text-[14px] leading-7 text-muted md:text-[15px]">
            Thanks for supporting Kairos. Polar is confirming your subscription now, and Pro features will unlock as
            soon as the confirmation arrives — usually within a few seconds.
          </p>
          {checkoutId ? (
            <p className="mt-4 rounded-full border border-border bg-surface/80 px-3.5 py-1.5 font-mono text-[11px] text-muted">
              Checkout ID: {checkoutId}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link prefetch={false}
              href={signedIn ? "/billing" : "/login?next=/billing"}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-contrast transition-colors hover:bg-primary-hover"
            >
              {signedIn ? "View billing" : "Sign in to view billing"} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link prefetch={false}
              href={signedIn ? "/dashboard" : "/"}
              className="inline-flex h-10 items-center rounded-xl border border-border-strong bg-surface px-4 text-sm font-semibold transition-colors hover:bg-surface-2"
            >
              {signedIn ? "Open dashboard" : "Back home"}
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter signedIn={signedIn} />
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";

type SiteNavbarProps = {
  signedIn: boolean;
  active?: "download";
};

export function SiteNavbar({ signedIn, active }: SiteNavbarProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <Link prefetch={false} href="/" className="flex items-center gap-2.5" aria-label="Kairos home">
          <Image src="/brand/kairos-mark.png" alt="" width={32} height={32} className="h-8 w-8 rounded-[9px]" />
          <span className="text-[17px] font-extrabold tracking-[-0.03em]">kairos</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 text-[12px] font-semibold text-muted md:flex">
          <Link prefetch={false} href="/#features" className="transition-colors hover:text-text">Features</Link>
          <Link prefetch={false} href="/#how-it-works" className="transition-colors hover:text-text">How it works</Link>
          <Link prefetch={false} href="/#pricing" className="transition-colors hover:text-text">Pricing</Link>
          <Link prefetch={false}
            href="/download"
            className={
              active === "download"
                ? "inline-flex items-center gap-1.5 text-text"
                : "inline-flex items-center gap-1.5 transition-colors hover:text-text"
            }
          >
            <Download className="h-3.5 w-3.5" /> Downloads
          </Link>
          <Link prefetch={false} href="/#faq" className="transition-colors hover:text-text">FAQ</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link prefetch={false}
            href="/download"
            aria-label="Downloads"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-text md:hidden"
          >
            <Download className="h-4 w-4" />
          </Link>
          {signedIn ? (
            <Link prefetch={false}
              href="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-[12px] font-bold text-primary-contrast shadow-[0_10px_30px_-12px_var(--primary)] transition-transform hover:-translate-y-px"
            >
              Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link prefetch={false}
                href="/login"
                className="inline-flex h-9 items-center rounded-full px-3.5 text-[12px] font-bold text-muted transition-colors hover:bg-surface-2 hover:text-text"
              >
                Log in
              </Link>
              <Link prefetch={false}
                href="/signup"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-[12px] font-bold text-primary-contrast shadow-[0_10px_30px_-12px_var(--primary)] transition-transform hover:-translate-y-px"
              >
                Start free <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

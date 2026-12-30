import Image from "next/image";
import Link from "next/link";

export function SiteFooter({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="border-t border-border/60 bg-surface/40">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-5 px-5 py-8 text-[11px] text-muted-2 md:flex-row md:items-center md:px-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <Image src="/brand/kairos-mark.png" alt="" width={24} height={24} className="h-6 w-6 rounded-md" />
            <span className="font-semibold text-muted">kairos</span>
          </div>
          <p>© {new Date().getFullYear()} Kairos. Time well spent.</p>
        </div>

        <div className="flex flex-col gap-3 md:items-end">
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold text-muted">
            <Link prefetch={false} href="/" className="hover:text-text">Home</Link>
            <Link prefetch={false} href="/#features" className="hover:text-text">Features</Link>
            <Link prefetch={false} href="/#pricing" className="hover:text-text">Pricing</Link>
            <Link prefetch={false} href="/download" className="hover:text-text">Download</Link>
            <Link prefetch={false} href={signedIn ? "/dashboard" : "/login"} className="hover:text-text">
              {signedIn ? "Dashboard" : "Log in"}
            </Link>
            <a href="https://github.com/coder-wolf/kairos" className="hover:text-text" rel="noreferrer" target="_blank">GitHub</a>
          </nav>
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold">
            <Link prefetch={false} href="/terms" className="hover:text-text">Terms</Link>
            <Link prefetch={false} href="/privacy" className="hover:text-text">Privacy</Link>
            <Link prefetch={false} href="/refund" className="hover:text-text">Refund Policy</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

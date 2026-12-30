"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { LABS } from "@/lib/labs";

export function LabSwitcher({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const pathname = usePathname();
  const router = useRouter();
  const slug = pathname.split("/")[2] || "aperture";
  const idx = Math.max(0, LABS.findIndex((l) => l.slug === slug));
  const lab = LABS[idx] || LABS[0];
  const prev = LABS[(idx - 1 + LABS.length) % LABS.length];
  const next = LABS[(idx + 1) % LABS.length];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "[") router.push(`/labs/${prev.slug}`);
      if (e.key === "]") router.push(`/labs/${next.slug}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev.slug, next.slug, router]);

  return (
    <div className={`lab-switcher lab-switcher--${tone}`} role="navigation" aria-label="Dashboard lab switcher">
      <Link prefetch={false} href="/labs" className="ls-all" title="All dashboards">
        <LayoutGrid size={13} />
        <span>Labs</span>
      </Link>
      <span className="ls-sep" />
      <Link prefetch={false} href={`/labs/${prev.slug}`} className="ls-arrow" aria-label={`Previous: ${prev.name}`} title={`${prev.name} · [`}>
        <ChevronLeft size={14} />
      </Link>
      <span className="ls-meta">
        <b>{lab.index}</b> / {LABS.length} <span className="ls-name">{lab.name}</span>
      </span>
      <Link prefetch={false} href={`/labs/${next.slug}`} className="ls-arrow" aria-label={`Next: ${next.name}`} title={`${next.name} · ]`}>
        <ChevronRight size={14} />
      </Link>
    </div>
  );
}

import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7.125" fill="#1B1C20" />
      <path
        d="M23.347 15.356A7.375 7.375 0 1 1 20.231 9.959"
        stroke="#F7F2E8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M16 16L20.625 12" stroke="#E8623C" strokeWidth="1.4375" strokeLinecap="round" />
      <circle cx="16" cy="16" r="1.1875" fill="#F7F2E8" />
      <circle cx="16" cy="16" r="0.5625" fill="#E8623C" />
      <circle cx="22.1875" cy="11.0625" r="0.5625" fill="#E7A43A" />
    </svg>
  );
}

export function Brand({
  compact = false,
  className,
  href = "/dashboard",
}: {
  compact?: boolean;
  className?: string;
  href?: string;
}) {
  return (
    <Link prefetch={false} href={href} className={cn("group flex items-center gap-2.5", className)}>
      <BrandMark size={compact ? 28 : 32} className="transition-transform duration-300 group-hover:-rotate-6" />
      {!compact ? (
        <span className="text-[17px] font-extrabold tracking-[-0.03em]">
          kairos
        </span>
      ) : null}
    </Link>
  );
}

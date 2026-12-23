import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ light, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="CaterPro home">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brass text-white shadow-card">
        <UtensilsCrossed className="h-5 w-5" />
      </span>
      <span className={cn("font-display text-[26px] leading-none tracking-wide", light ? "text-ivory" : "text-forest")}>
        Cater<span className="text-brass">Pro</span>
      </span>
    </Link>
  );
}

export function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

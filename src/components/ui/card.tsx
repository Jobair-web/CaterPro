import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-forest/10 bg-white shadow-card", className)} {...props} />;
}
export function Badge({ className, tone = "neutral", children }: {
  className?: string; tone?: "neutral" | "green" | "brass" | "amber" | "red" | "blue"; children: React.ReactNode;
}) {
  const tones = {
    neutral: "bg-forest/8 text-forest", green: "bg-emerald-100 text-emerald-900",
    brass: "bg-brass/20 text-brass-dark", amber: "bg-amber-100 text-amber-900",
    red: "bg-red-100 text-red-800", blue: "bg-sky-100 text-sky-900",
  } as const;
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", tones[tone], className)}>{children}</span>;
}

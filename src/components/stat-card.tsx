import type { LucideIcon } from "lucide-react";
import { Card } from "./ui";
export function StatCard({ label, value, hint, icon: Icon }: {
  label: string; value: React.ReactNode; hint?: string; icon: LucideIcon;
}) {
  return (
    <Card className="flex items-start justify-between gap-4 p-5 transition-shadow hover:shadow-lift">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wider text-ink/55 uppercase">{label}</p>
        <p className="mt-1.5 truncate font-display text-[28px] leading-none text-forest">{value}</p>
        {hint && <p className="mt-1.5 text-xs text-ink/55">{hint}</p>}
      </div>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brass/15 text-brass-dark">
        <Icon className="h-5 w-5" />
      </span>
    </Card>
  );
}
export function PageHeader({ title, description, action }: {
  title: string; description?: string; action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl text-forest sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink/65">{description}</p>}
      </div>
      {action}
    </div>
  );
}

"use client";
import { AlertTriangle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-shimmer rounded-xl bg-forest/10", className)} />;
}
export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-forest/70" role="status">
      <Loader2 className="h-8 w-8 animate-spin text-brass" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
export function CardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading packages">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-card">
          <Skeleton className="h-52 rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" /><Skeleton className="h-10 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-2xl border border-forest/10 bg-white p-5 shadow-card" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-11 w-full" />)}
    </div>
  );
}
export function EmptyState({ title, description, action }: {
  title: string; description?: string; action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-forest/25 bg-white/60 px-6 py-14 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brass/15 text-brass-dark">
        <Inbox className="h-7 w-7" />
      </span>
      <h3 className="font-display text-2xl text-forest">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-ink/65">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center" role="alert">
      <AlertTriangle className="mb-3 h-8 w-8 text-red-600" />
      <h3 className="font-display text-2xl text-red-900">Something went wrong</h3>
      <p className="mt-2 max-w-md text-sm text-red-800/80">{message || "We could not load this data."}</p>
      {onRetry && <Button variant="outline" className="mt-5" onClick={onRetry}><RefreshCw className="h-4 w-4" /> Try again</Button>}
    </div>
  );
}

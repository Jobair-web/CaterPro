"use client";
import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui";
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-700">
        <AlertTriangle className="h-8 w-8" />
      </span>
      <h1 className="mt-6 font-display text-5xl text-forest">Something went wrong</h1>
      <p className="mt-3 text-ink/65">An unexpected error occurred. Please try again — your bookings and account are safe.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}><RotateCcw className="h-4 w-4" /> Try again</Button>
        <Link href="/"><Button variant="outline">Back to home</Button></Link>
      </div>
    </main>
  );
}

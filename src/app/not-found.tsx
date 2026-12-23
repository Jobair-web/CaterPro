import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui";
export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brass/15 text-brass-dark">
        <Compass className="h-8 w-8" />
      </span>
      <p className="mt-6 text-sm font-bold tracking-[0.25em] text-brass-dark uppercase">404</p>
      <h1 className="mt-2 font-display text-5xl text-forest">This page is off the menu</h1>
      <p className="mt-3 text-ink/65">The page you are looking for does not exist or may have been moved.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/"><Button>Back to home</Button></Link>
        <Link href="/packages"><Button variant="outline">Browse catering services</Button></Link>
      </div>
    </main>
  );
}

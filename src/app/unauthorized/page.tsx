import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui";
export const metadata = { title: "Unauthorized" };
export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-700">
        <ShieldAlert className="h-8 w-8" />
      </span>
      <p className="mt-6 text-sm font-bold tracking-[0.25em] text-red-700 uppercase">403</p>
      <h1 className="mt-2 font-display text-5xl text-forest">Unauthorized</h1>
      <p className="mt-3 text-ink/65">
        Your account does not have access to this area. If you believe this is a mistake,
        please contact CaterPro support.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/"><Button>Back to home</Button></Link>
        <Link href="/login"><Button variant="outline">Sign in with another account</Button></Link>
      </div>
    </main>
  );
}

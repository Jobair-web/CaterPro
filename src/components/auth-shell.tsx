"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";
import { Button, Card } from "./ui";

export function GoogleButton({ callbackURL }: { callbackURL: string }) {
  const [loading, setLoading] = useState(false);
  const onGoogle = async () => {
    setLoading(true);
    try {
      let result = await signIn.social({ provider: "google", callbackURL });
      for (let attempt = 0; attempt < 2 && result.error && (result.error.status ?? 0) >= 500; attempt++) {
        await new Promise((r) => setTimeout(r, 1500));
        result = await signIn.social({ provider: "google", callbackURL });
      }
      const { error } = result;
      if (error) { toast.error(error.message || "Google sign-in failed. Please try again."); setLoading(false); }
    } catch {
      toast.error("Google sign-in failed. Please try again.");
      setLoading(false);
    }
  };
  return (
    <Button type="button" variant="outline" size="lg" className="w-full" loading={loading} onClick={onGoogle}>
      {!loading && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
          <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"/>
          <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"/>
          <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"/>
          <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"/>
        </svg>
      )}
      Continue with Google
    </Button>
  );
}

export function AuthShell({ title, subtitle, children, footer }: {
  title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode;
}) {
  return (
    <main className="mx-auto grid max-w-6xl items-stretch gap-0 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
      <div className="relative hidden overflow-hidden rounded-l-3xl shadow-lift lg:block">
        <Image src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=80"
          alt="A beautifully catered celebration table" fill sizes="50vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-forest-dark/45" />
        <div className="absolute inset-x-0 bottom-0 p-9 text-ivory">
          <p className="font-display text-3xl leading-snug">“The food arrived hot, the guests were delighted — and we paid after the event.”</p>
          <p className="mt-3 text-sm text-ivory/75">— A CaterPro host</p>
        </div>
      </div>
      <Card className="rounded-3xl p-7 sm:p-9 lg:rounded-l-none">
        <h1 className="font-display text-4xl text-forest">{title}</h1>
        <p className="mt-2 text-sm text-ink/65">{subtitle}</p>
        <div className="mt-7">{children}</div>
        <p className="mt-6 text-center text-sm text-ink/65">{footer}</p>
        <p className="mt-3 text-center">
          <Link href="/" className="text-sm font-medium text-brass-dark hover:underline">← Back to home</Link>
        </p>
      </Card>
    </main>
  );
}

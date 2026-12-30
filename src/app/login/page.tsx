"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { authClient, clearTokenCache, dashboardPathForRole, signIn, signOut, useSession } from "@/lib/auth-client";
import { AuthShell, GoogleButton } from "@/components/auth-shell";
import { Button, FieldError, Input, Label, Spinner } from "@/components/ui";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
type Values = z.infer<typeof schema>;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callback = searchParams.get("callback");
  const { data: session, isPending } = useSession();
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema) });
  const errors = form.formState.errors;

  // Already signed in (session resolved) → go to the right dashboard / callback.
  useEffect(() => {
    if (isPending || !session?.user) return;
    const user = session.user as NonNullable<typeof session>["user"] & { role?: string; isActive?: boolean };
    if (user.isActive === false) {
      void (async () => {
        await signOut(); clearTokenCache();
        toast.error("Your account has been deactivated. Please contact CaterPro support.");
      })();
      return;
    }
    router.replace(callback || dashboardPathForRole(user.role));
  }, [isPending, session, callback, router]);

  const onSubmit = async (values: Values) => {
    setSubmitting(true);
    try {
      // Auto-retry on server errors only (never on wrong credentials): a
      // transient database hiccup must never surface as a failed sign-in.
      let result = await signIn.email({ email: values.email.trim(), password: values.password });
      for (let attempt = 0; attempt < 2 && result.error && (result.error.status ?? 0) >= 500; attempt++) {
        await new Promise((r) => setTimeout(r, 1500));
        result = await signIn.email({ email: values.email.trim(), password: values.password });
      }
      const { error } = result;
      if (error) {
        toast.error(
          error.status === 401 || /invalid/i.test(error.message ?? "")
            ? "Invalid email or password. Please check your credentials and try again."
            : error.message || "Sign-in failed. Please try again.");
        return;
      }
      clearTokenCache();
      const { data } = await authClient.getSession();
      const user = data?.user as (NonNullable<typeof data>["user"] & { role?: string; isActive?: boolean }) | undefined;
      if (user?.isActive === false) {
        await signOut(); clearTokenCache();
        toast.error("Your account has been deactivated. Please contact CaterPro support.");
        return;
      }
      toast.success(`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}!`);
      router.push(callback || dashboardPathForRole(user?.role));
      router.refresh();
    } catch {
      toast.error("Sign-in failed. Please check your connection and try again.");
    } finally { setSubmitting(false); }
  };

  if (isPending) return <main className="py-20"><Spinner label="Checking your session…" /></main>;

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage bookings, packages and payments."
      footer={<>New to CaterPro? <Link href="/register" className="font-semibold text-brass-dark hover:underline">Create an account</Link></>}>
      <GoogleButton callbackURL={callback || "/dashboard/customer"} />
      <div className="my-6 flex items-center gap-3 text-xs font-semibold tracking-wider text-ink/45 uppercase">
        <span className="h-px flex-1 bg-forest/15" /> or with email <span className="h-px flex-1 bg-forest/15" />
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="login-email">Email *</Label>
          <Input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" {...form.register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <Label htmlFor="login-password">Password *</Label>
          <Input id="login-password" type="password" autoComplete="current-password" placeholder="Your password" {...form.register("password")} />
          <FieldError message={errors.password?.message} />
        </div>
        <Button type="submit" size="lg" className="w-full" loading={submitting}>Sign in</Button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="py-20"><Spinner label="Loading sign-in…" /></main>}>
      <LoginContent />
    </Suspense>
  );
}

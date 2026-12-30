"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { clearTokenCache, dashboardPathForRole, signUp, useSession } from "@/lib/auth-client";
import { AuthShell, GoogleButton } from "@/components/auth-shell";
import { Button, FieldError, Input, Label, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2, "Your full name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(6, "Enter a valid phone number"),
  image: z.string().optional(),
  password: z.string()
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Include an uppercase letter")
    .regex(/[a-z]/, "Include a lowercase letter")
    .regex(/[0-9]/, "Include a number"),
  confirmPassword: z.string(),
}).refine((v) => v.password === v.confirmPassword, {
  message: "Passwords do not match", path: ["confirmPassword"],
});
type Values = z.infer<typeof schema>;

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callback = searchParams.get("callback");
  const { data: session, isPending } = useSession();
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema) });
  const errors = form.formState.errors;
  const password = form.watch("password") ?? "";
  const rules = [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "Uppercase & lowercase letters", ok: /[A-Z]/.test(password) && /[a-z]/.test(password) },
    { label: "At least one number", ok: /[0-9]/.test(password) },
  ];

  useEffect(() => {
    if (isPending || !session?.user) return;
    const user = session.user as NonNullable<typeof session>["user"] & { role?: string };
    router.replace(callback || dashboardPathForRole(user.role));
  }, [isPending, session, callback, router]);

  const onSubmit = async (values: Values) => {
    setSubmitting(true);
    try {
      // NOTE: role is never sent — BetterAuth additionalFields marks it input:false,
      // so every new account starts as "customer" (admins promote managers later).
      const payload = {
        name: values.name.trim(), email: values.email.trim(), password: values.password,
        image: values.image?.trim() || undefined,
        phone: values.phone.trim(),
      } as Parameters<typeof signUp.email>[0];
      let result = await signUp.email(payload);
      for (let attempt = 0; attempt < 2 && result.error && (result.error.status ?? 0) >= 500; attempt++) {
        await new Promise((r) => setTimeout(r, 1500));
        result = await signUp.email(payload);
      }
      const { error } = result;
      if (error) {
        toast.error(/already|exists/i.test(error.message ?? "")
          ? "An account with this email already exists. Try signing in instead."
          : error.message || "Registration failed. Please try again.");
        return;
      }
      clearTokenCache();
      toast.success("Account created — welcome to CaterPro!");
      router.push(callback || "/dashboard/customer");
      router.refresh();
    } catch {
      toast.error("Registration failed. Please check your connection and try again.");
    } finally { setSubmitting(false); }
  };

  if (isPending) return <main className="py-20"><Spinner label="Checking your session…" /></main>;

  return (
    <AuthShell title="Create your account"
      subtitle="Book catering for your next event — pay only after it is completed."
      footer={<>Already have an account? <Link href="/login" className="font-semibold text-brass-dark hover:underline">Sign in</Link></>}>
      <GoogleButton callbackURL={callback || "/dashboard/customer"} />
      <div className="my-6 flex items-center gap-3 text-xs font-semibold tracking-wider text-ink/45 uppercase">
        <span className="h-px flex-1 bg-forest/15" /> or with email <span className="h-px flex-1 bg-forest/15" />
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="reg-name">Full name *</Label>
          <Input id="reg-name" autoComplete="name" placeholder="Your full name" {...form.register("name")} />
          <FieldError message={errors.name?.message} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="reg-email">Email *</Label>
            <Input id="reg-email" type="email" autoComplete="email" placeholder="you@example.com" {...form.register("email")} />
            <FieldError message={errors.email?.message} />
          </div>
          <div>
            <Label htmlFor="reg-phone">Phone *</Label>
            <Input id="reg-phone" autoComplete="tel" placeholder="01XXXXXXXXX" {...form.register("phone")} />
            <FieldError message={errors.phone?.message} />
          </div>
        </div>
        <div>
          <Label htmlFor="reg-image">Profile image URL (optional)</Label>
          <Input id="reg-image" placeholder="https://…" {...form.register("image")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="reg-password">Password *</Label>
            <Input id="reg-password" type="password" autoComplete="new-password" placeholder="Create a strong password" {...form.register("password")} />
            <FieldError message={errors.password?.message} />
          </div>
          <div>
            <Label htmlFor="reg-confirm">Confirm password *</Label>
            <Input id="reg-confirm" type="password" autoComplete="new-password" placeholder="Repeat your password" {...form.register("confirmPassword")} />
            <FieldError message={errors.confirmPassword?.message} />
          </div>
        </div>
        <ul className="space-y-1.5 text-sm">
          {rules.map((rule) => (
            <li key={rule.label} className={cn("flex items-center gap-2", rule.ok ? "text-emerald-700" : "text-ink/50")}>
              <Check className="h-4 w-4" /> {rule.label}
            </li>
          ))}
        </ul>
        <Button type="submit" size="lg" className="w-full" loading={submitting}>Create account</Button>
        <p className="text-center text-xs leading-relaxed text-ink/55">
          Catering partners: create your account, then contact CaterPro to be promoted to a manager account.
        </p>
      </form>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<main className="py-20"><Spinner label="Loading registration…" /></main>}>
      <RegisterContent />
    </Suspense>
  );
}

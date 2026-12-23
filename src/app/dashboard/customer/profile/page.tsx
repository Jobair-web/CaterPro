"use client";
import { useApi } from "@/hooks/use-api";
import { useSession } from "@/lib/auth-client";
import type { User } from "@/types";
import { ProfileForm } from "@/components/profile-form";
import { PageHeader } from "@/components/stat-card";
import { ErrorState, Skeleton } from "@/components/ui";

export default function CustomerProfile() {
  const { data: session } = useSession();
  const me = useApi<User>("/api/me");
  const user: User | null = me.data ?? (session?.user
    ? { ...(session.user as unknown as User), role: "customer", isActive: true }
    : null);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="My Profile" description="Keep your contact details up to date for booking updates." />
      {me.loading && !user ? (
        <div className="space-y-4"><Skeleton className="h-64" /><Skeleton className="h-12 w-40" /></div>
      ) : me.error && !user ? (
        <ErrorState message={me.error} onRetry={me.refetch} />
      ) : user ? (
        <ProfileForm key={user.id} user={user} onSaved={() => void me.refetch()} />
      ) : null}
    </div>
  );
}

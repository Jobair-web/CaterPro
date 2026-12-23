"use client";
import { useApi } from "@/hooks/use-api";
import { useSession } from "@/lib/auth-client";
import type { User } from "@/types";
import { ProfileForm } from "@/components/profile-form";
import { PageHeader } from "@/components/stat-card";
import { ErrorState, Skeleton } from "@/components/ui";

export default function ManagerProfile() {
  const { data: session } = useSession();
  const me = useApi<User>("/api/me");
  const user: User | null = me.data ?? (session?.user
    ? { ...(session.user as unknown as User), role: "manager", isActive: true }
    : null);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Profile & Business" description="Your personal details and the business profile customers see." />
      {me.loading && !user ? (
        <div className="space-y-4"><Skeleton className="h-64" /><Skeleton className="h-64" /></div>
      ) : me.error && !user ? (
        <ErrorState message={me.error} onRetry={me.refetch} />
      ) : user ? (
        <ProfileForm key={user.id} user={user} withBusiness onSaved={() => void me.refetch()} />
      ) : null}
    </div>
  );
}

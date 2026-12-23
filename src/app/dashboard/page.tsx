"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardPathForRole, useSession } from "@/lib/auth-client";
import { Spinner } from "@/components/ui";
export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { router.replace("/login?callback=/dashboard"); return; }
    const user = session.user as NonNullable<typeof session>["user"] & { role?: string };
    router.replace(dashboardPathForRole(user.role));
  }, [isPending, session, router]);
  return <main className="py-20"><Spinner label="Opening your dashboard…" /></main>;
}

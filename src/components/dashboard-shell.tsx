"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3, Bell, CalendarDays, ClipboardList, FolderTree, Heart, LayoutDashboard,
  LogOut, Menu, Package, Receipt, Store, UserRound, Users, UtensilsCrossed, Wallet, X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { clearTokenCache, dashboardPathForRole, signOut, useSession } from "@/lib/auth-client";
import { apiGet } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";
import { Logo } from "./brand";
import { Button, Skeleton, Spinner } from "./ui";

interface NavItem { href: string; label: string; icon: LucideIcon; }
const NAV: Record<Role, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/packages", label: "Browse Packages", icon: UtensilsCrossed },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: ClipboardList },
    { href: "/dashboard/customer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/customer/profile", label: "Profile", icon: UserRound },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manager/packages", label: "My Packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Bookings", icon: ClipboardList },
    { href: "/dashboard/manager/events", label: "Events & Calendar", icon: CalendarDays },
    { href: "/dashboard/manager/payments", label: "Payments", icon: Wallet },
    { href: "/dashboard/manager/profile", label: "Profile & Business", icon: Store },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/admin/managers", label: "Managers", icon: Store },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/bookings", label: "Bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
  ],
};

/**
 * Session-pending-aware role guard: shows a skeleton while the session loads and
 * only redirects once the session has resolved — a logged-in user refreshing the
 * page is never bounced to /login.
 */
export function DashboardShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = session?.user as (NonNullable<typeof session>["user"] & { role?: string; isActive?: boolean }) | undefined;
  // The session role can lag behind the database right after sign-in (stale
  // cached session), which used to bounce admins/managers to /unauthorized.
  // Verify the authoritative role from the API before deciding anything.
  const [verifiedRole, setVerifiedRole] = useState<string | null>(null);
  const [roleChecked, setRoleChecked] = useState(false);
  const sessionRole = user?.role;
  const userId = user?.id;

  useEffect(() => { setSidebarOpen(false); }, [pathname]);
  useEffect(() => {
    if (isPending || !userId) return;
    if (sessionRole === role) { setVerifiedRole(role); setRoleChecked(true); return; }
    let cancelled = false;
    setRoleChecked(false);
    void (async () => {
      for (let attempt = 0; attempt < 3 && !cancelled; attempt++) {
        try {
          const me = await apiGet<{ role?: string }>("/api/me");
          if (cancelled) return;
          setVerifiedRole(me?.role ?? sessionRole ?? "customer");
          setRoleChecked(true);
          return;
        } catch {
          // Server may still be waking up; wait and retry before deciding.
          await new Promise((r) => setTimeout(r, 2000));
        }
      }
      if (!cancelled) { setVerifiedRole(sessionRole ?? "customer"); setRoleChecked(true); }
    })();
    return () => { cancelled = true; };
  }, [isPending, userId, sessionRole, role]);

  useEffect(() => {
    if (isPending) return; // never redirect while session is still loading
    if (!user) {
      router.replace(`/login?callback=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.isActive === false) {
      void (async () => {
        await signOut(); clearTokenCache();
        toast.error("Your account has been deactivated. Please contact CaterPro support.");
        router.replace("/login");
      })();
      return;
    }
    if (!roleChecked) return; // never show /unauthorized on an unverified role
    if (verifiedRole !== role) router.replace(dashboardPathForRole(verifiedRole));
  }, [isPending, user, role, pathname, router, roleChecked, verifiedRole]);

  if (isPending || !user || !roleChecked || verifiedRole !== role || user.isActive === false) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <Skeleton className="hidden h-[480px] lg:block" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-64" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
            </div>
            <Spinner label="Loading your dashboard…" />
          </div>
        </div>
      </div>
    );
  }

  const items = NAV[role];
  const isActiveLink = (href: string) =>
    href === `/dashboard/${role}` ? pathname === href : pathname.startsWith(href);
  const logout = async () => {
    await signOut(); clearTokenCache();
    toast.success("Signed out. See you soon!");
    router.push("/login"); router.refresh();
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-forest text-ivory">
      <div className="flex items-center justify-between px-5 py-5">
        <Logo light href={`/dashboard/${role}`} />
        <button className="cursor-pointer lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
          <X className="h-6 w-6" />
        </button>
      </div>
      <div className="mx-5 mb-4 flex items-center gap-3 rounded-2xl bg-white/8 p-3.5">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="h-11 w-11 rounded-full object-cover" />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brass font-bold text-white">
            {(user.name || user.email || "U").charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-ivory/60 capitalize">{role} account</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Dashboard">
        {items.map((item) => (
          <Link key={item.href} href={item.href}
            className={cn("flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
              isActiveLink(item.href) ? "bg-brass text-white shadow-card" : "text-ivory/80 hover:bg-white/10 hover:text-ivory")}>
            <item.icon className="h-4.5 w-4.5 shrink-0" /> {item.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-1 px-3 py-4">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-ivory/80 transition hover:bg-white/10">
          <UtensilsCrossed className="h-4.5 w-4.5" /> Back to website
        </Link>
        <button onClick={logout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm text-red-300 transition hover:bg-red-500/15">
          <LogOut className="h-4.5 w-4.5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex max-w-[1440px] items-stretch">
      <aside className="sticky top-0 hidden h-dvh w-[264px] shrink-0 lg:block">{sidebar}</aside>
      {sidebarOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-forest-dark/60" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] shadow-lift">{sidebar}</aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-forest/10 bg-ivory/92 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-forest hover:bg-forest/5 lg:hidden"
            onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">
            <Menu className="h-6 w-6" />
          </button>
          <p className="hidden font-display text-xl text-forest capitalize lg:block">{role} Dashboard</p>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-brass/15 px-3 py-1.5 text-xs font-semibold text-brass-dark sm:flex">
              <Bell className="h-3.5 w-3.5" /> Pay after completion
            </span>
            <Button variant="outline" size="sm" onClick={logout}><LogOut className="h-4 w-4" /> Logout</Button>
          </div>
        </div>
        <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

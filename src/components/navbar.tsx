"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck, ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { authClient, clearTokenCache, dashboardPathForRole, signOut, useSession } from "@/lib/auth-client";
import { apiGet, apiPatch } from "@/lib/api";
import { asArray } from "@/lib/normalize";
import { cn, timeAgo } from "@/lib/utils";
import type { AppNotification } from "@/types";
import { Logo } from "./brand";
import { Button, Skeleton } from "./ui";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user as (NonNullable<typeof session>["user"] & { role?: string; isActive?: boolean }) | undefined;
  const [drawer, setDrawer] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setDrawer(false); setMenuOpen(false); setBellOpen(false); }, [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
      if (!bellRef.current?.contains(e.target as Node)) setBellOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const loadNotifications = async () => {
    try { setNotifications(asArray<AppNotification>(await apiGet("/api/notifications"))); }
    catch { /* bell stays quiet if API is unreachable */ }
  };
  useEffect(() => { if (user) void loadNotifications(); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const unread = notifications.filter((n) => !(n.isRead ?? n.read)).length;

  const handleLogout = async () => {
    await signOut();
    clearTokenCache();
    toast.success("Signed out. See you soon!");
    router.push("/login");
    router.refresh();
  };
  const markAllRead = async () => {
    try {
      await apiPatch("/api/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, read: true })));
    } catch { toast.error("Could not mark notifications as read."); }
  };
  const markRead = async (n: AppNotification) => {
    const id = String(n.id ?? n._id ?? "");
    if (!id || (n.isRead ?? n.read)) return;
    try {
      await apiPatch(`/api/notifications/${id}/read`);
      setNotifications((prev) => prev.map((x) => (String(x.id ?? x._id) === id ? { ...x, isRead: true, read: true } : x)));
    } catch { /* ignore */ }
  };
  void authClient;

  return (
    <header className="sticky top-0 z-50 border-b border-forest/10 bg-ivory/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}
              className={cn("rounded-full px-4 py-2 text-sm font-medium transition hover:bg-forest/5 hover:text-brass-dark",
                pathname === l.href ? "text-brass-dark" : "text-forest")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {isPending ? (
            <Skeleton className="h-10 w-32 rounded-full" />
          ) : user ? (
            <>
              <div className="relative" ref={bellRef}>
                <button onClick={() => { setBellOpen((v) => !v); if (!bellOpen) void loadNotifications(); }}
                  aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
                  className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-forest transition hover:bg-forest/5">
                  <Bell className="h-5 w-5" />
                  {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {bellOpen && (
                    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                      className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-lift">
                      <div className="flex items-center justify-between border-b border-forest/10 px-4 py-3">
                        <p className="font-display text-lg text-forest">Notifications</p>
                        {unread > 0 && (
                          <button onClick={markAllRead} className="flex cursor-pointer items-center gap-1 text-xs font-medium text-brass-dark hover:underline">
                            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="px-4 py-8 text-center text-sm text-ink/55">No notifications yet.</p>
                        ) : notifications.slice(0, 12).map((n, i) => (
                          <button key={String(n.id ?? n._id ?? i)} onClick={() => markRead(n)}
                            className={cn("block w-full cursor-pointer px-4 py-3 text-left transition hover:bg-ivory",
                              !(n.isRead ?? n.read) && "bg-brass/10")}>
                            <p className="text-sm font-medium text-forest">{n.title || "Update"}</p>
                            {n.message && <p className="mt-0.5 line-clamp-2 text-sm text-ink/65">{n.message}</p>}
                            <p className="mt-1 text-xs text-ink/45">{timeAgo(n.createdAt)}</p>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenuOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menuOpen}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-forest/15 bg-white py-1.5 pr-3 pl-1.5 transition hover:border-brass">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-sm font-bold text-ivory">
                      {(user.name || user.email || "U").charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-28 truncate text-sm font-medium text-forest sm:block">{user.name}</span>
                  <ChevronDown className="h-4 w-4 text-ink/50" />
                </button>
                <AnimatePresence>
                  {menuOpen && (
                    <motion.div role="menu" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                      className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-forest/10 bg-white py-2 shadow-lift">
                      <div className="border-b border-forest/10 px-4 py-2.5">
                        <p className="truncate text-sm font-semibold text-forest">{user.name}</p>
                        <p className="truncate text-xs text-ink/55">{user.email} · {user.role ?? "customer"}</p>
                      </div>
                      <Link href={dashboardPathForRole(user.role)} role="menuitem"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink/80 transition hover:bg-ivory">
                        <LayoutDashboard className="h-4 w-4 text-brass" /> Dashboard
                      </Link>
                      <button onClick={handleLogout} role="menuitem"
                        className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-700 transition hover:bg-red-50">
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login"><Button variant="ghost">Login</Button></Link>
              <Link href="/register"><Button>Register</Button></Link>
            </div>
          )}
          <button className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-forest transition hover:bg-forest/5 lg:hidden"
            onClick={() => setDrawer((v) => !v)} aria-label="Toggle menu" aria-expanded={drawer}>
            {drawer ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {drawer && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-forest/10 bg-ivory lg:hidden" aria-label="Mobile">
            <div className="space-y-1 px-4 py-4">
              {LINKS.map((l) => (
                <Link key={l.href} href={l.href}
                  className={cn("block rounded-xl px-4 py-3 font-medium transition hover:bg-forest/5",
                    pathname === l.href ? "text-brass-dark" : "text-forest")}>
                  {l.label}
                </Link>
              ))}
              {!isPending && !user && (
                <div className="flex gap-3 px-2 pt-3">
                  <Link href="/login" className="flex-1"><Button variant="outline" className="w-full">Login</Button></Link>
                  <Link href="/register" className="flex-1"><Button className="w-full">Register</Button></Link>
                </div>
              )}
              {!isPending && user && (
                <Link href={dashboardPathForRole(user.role)} className="block px-2 pt-3">
                  <Button className="w-full"><LayoutDashboard className="h-4 w-4" /> Go to Dashboard</Button>
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

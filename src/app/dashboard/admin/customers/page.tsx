"use client";
import { useEffect, useState } from "react";
import { Eye, Power, Search, ShieldCheck, Store } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiPatch, friendlyError } from "@/lib/api";
import { asArray, idOf } from "@/lib/normalize";
import { formatDate } from "@/lib/utils";
import type { Role, User } from "@/types";
import { DataTable, Td } from "@/components/data-table";
import { PageHeader } from "@/components/stat-card";
import { Badge, Button, ConfirmDialog, EmptyState, ErrorState, Input, Modal, TableSkeleton } from "@/components/ui";

export default function AdminCustomers() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);
  const query = useApi<User[]>(`/api/admin/customers${debounced ? `?q=${encodeURIComponent(debounced)}` : ""}`);
  const customers = asArray<User>(query.data);
  const [details, setDetails] = useState<User | null>(null);
  const [confirm, setConfirm] = useState<{ user: User; patch: { role?: Role; isActive?: boolean }; title: string; description: string; label: string } | null>(null);
  const [acting, setActing] = useState(false);

  const apply = async () => {
    if (!confirm) return;
    setActing(true);
    try {
      await apiPatch(`/api/admin/users/${idOf(confirm.user)}`, confirm.patch);
      toast.success("User updated successfully.");
      setConfirm(null);
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not update the user.")); }
    finally { setActing(false); }
  };

  return (
    <div>
      <PageHeader title="Customers" description="Search users, promote partners, and manage account access."
        action={(
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-ink/40" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email…" aria-label="Search customers" className="pl-10" />
          </div>
        )} />
      {query.loading ? <TableSkeleton /> :
        query.error ? <ErrorState message={query.error} onRetry={query.refetch} /> :
        customers.length === 0 ? (
          <EmptyState title="No customers found"
            description={debounced ? `Nothing matches “${debounced}”.` : "Registered customers will appear here."}
            action={debounced ? <Button onClick={() => setSearch("")}>Clear search</Button> : undefined} />
        ) : (
          <DataTable headers={["Customer", "Phone", "Role", "Joined", "Status", "Actions"]} minWidth={900}>
            {customers.map((u) => (
              <tr key={idOf(u)} className="transition hover:bg-ivory/70">
                <Td>
                  <span className="flex items-center gap-3">
                    {u.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={u.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest font-bold text-ivory">
                        {(u.name || "C").charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span>
                      <span className="block font-medium text-forest">{u.name}</span>
                      <span className="block text-xs text-ink/55">{u.email}</span>
                    </span>
                  </span>
                </Td>
                <Td>{u.phone || "—"}</Td>
                <Td><Badge tone={u.role === "admin" ? "brass" : u.role === "manager" ? "blue" : "neutral"}>{u.role}</Badge></Td>
                <Td>{formatDate(u.createdAt)}</Td>
                <Td><Badge tone={u.isActive === false ? "red" : "green"}>{u.isActive === false ? "Deactivated" : "Active"}</Badge></Td>
                <Td>
                  <div className="flex flex-wrap gap-1.5">
                    <Button size="sm" variant="outline" onClick={() => setDetails(u)}>
                      <Eye className="h-4 w-4" /> View
                    </Button>
                    {u.role !== "manager" && (
                      <Button size="sm" variant="ghost" onClick={() => setConfirm({
                        user: u, patch: { role: "manager" }, title: "Promote to Manager?",
                        description: `${u.name} will become a catering manager and can publish packages and receive bookings.`,
                        label: "Yes, promote to Manager",
                      })}>
                        <Store className="h-4 w-4" /> Manager
                      </Button>
                    )}
                    {u.role !== "admin" && (
                      <Button size="sm" variant="ghost" onClick={() => setConfirm({
                        user: u, patch: { role: "admin" }, title: "Promote to Admin?",
                        description: `${u.name} will gain full platform access, including user and payment management.`,
                        label: "Yes, promote to Admin",
                      })}>
                        <ShieldCheck className="h-4 w-4" /> Admin
                      </Button>
                    )}
                    <Button size="sm" variant="ghost"
                      className={u.isActive === false ? "text-emerald-700 hover:bg-emerald-50" : "text-red-700 hover:bg-red-50"}
                      onClick={() => setConfirm({
                        user: u, patch: { isActive: u.isActive === false },
                        title: u.isActive === false ? "Reactivate this user?" : "Deactivate this user?",
                        description: u.isActive === false
                          ? `${u.name} will be able to sign in again.`
                          : `${u.name} will be signed out and unable to access CaterPro until reactivated.`,
                        label: u.isActive === false ? "Yes, reactivate" : "Yes, deactivate",
                      })}>
                      <Power className="h-4 w-4" /> {u.isActive === false ? "Activate" : "Deactivate"}
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </DataTable>
        )}

      <Modal open={!!details} onClose={() => setDetails(null)} title="Customer details">
        {details && (
          <dl className="grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
            {[
              ["Name", details.name], ["Email", details.email],
              ["Phone", details.phone || "—"], ["Role", details.role],
              ["Status", details.isActive === false ? "Deactivated" : "Active"],
              ["Joined", formatDate(details.createdAt)],
              ["Business", details.businessProfile?.businessName || "—"],
              ["Wishlist items", String(details.wishlist?.length ?? 0)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-forest/8 pb-2">
                <dt className="text-ink/55">{k}</dt><dd className="text-right font-medium break-all text-ink/85">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </Modal>
      <ConfirmDialog open={!!confirm} loading={acting} danger={confirm?.patch.isActive === false}
        title={confirm?.title ?? ""} description={confirm?.description}
        confirmLabel={confirm?.label ?? "Confirm"} onConfirm={apply} onClose={() => setConfirm(null)} />
    </div>
  );
}

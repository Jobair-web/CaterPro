"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, Plus, Power } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiGet, apiPatch, apiPost, friendlyError } from "@/lib/api";
import { asArray, bookingTitle, idOf, pkgTitle } from "@/lib/normalize";
import { formatDate } from "@/lib/utils";
import type { Booking, CateringPackage, User } from "@/types";
import { DataTable, Td } from "@/components/data-table";
import { PageHeader } from "@/components/stat-card";
import { Badge, Button, ConfirmDialog, EmptyState, ErrorState, FieldError, Input, Label, Modal, Spinner, TableSkeleton, Textarea } from "@/components/ui";

const schema = z.object({
  name: z.string().min(2, "Manager name is required"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Include an uppercase letter")
    .regex(/[a-z]/, "Include a lowercase letter")
    .regex(/[0-9]/, "Include a number"),
  phone: z.string().optional(),
  businessName: z.string().optional(),
  businessDescription: z.string().optional(),
  businessAddress: z.string().optional(),
});
type Values = z.infer<typeof schema>;

interface ManagerDetails { user?: User; manager?: User; packages?: CateringPackage[]; bookings?: Booking[]; }

export default function AdminManagers() {
  const query = useApi<User[]>("/api/admin/managers");
  const managers = asArray<User>(query.data);
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<User | null>(null);
  const [toggling, setToggling] = useState(false);
  const [details, setDetails] = useState<{ user: User; data: ManagerDetails | null; loading: boolean } | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema) });
  const errors = form.formState.errors;

  const addManager = async (values: Values) => {
    setSaving(true);
    try {
      await apiPost("/api/admin/managers", {
        name: values.name.trim(), email: values.email.trim(), password: values.password,
        businessProfile: {
          businessName: values.businessName?.trim() || undefined,
          description: values.businessDescription?.trim() || undefined,
          contactNumber: values.phone?.trim() || undefined,
          address: values.businessAddress?.trim() || undefined,
        },
      });
      toast.success("Manager account created. Share the credentials with them securely.");
      form.reset(); setAddOpen(false);
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not create the manager account.")); }
    finally { setSaving(false); }
  };
  const toggleActive = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      await apiPatch(`/api/admin/users/${idOf(toggleTarget)}`, { isActive: !(toggleTarget.isActive ?? true) });
      toast.success(toggleTarget.isActive === false ? "Manager reactivated." : "Manager deactivated — they will be signed out.");
      setToggleTarget(null);
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not update the manager.")); }
    finally { setToggling(false); }
  };
  const openDetails = async (user: User) => {
    setDetails({ user, data: null, loading: true });
    try {
      const data = await apiGet<ManagerDetails>(`/api/admin/managers/${idOf(user)}`);
      setDetails({ user, data, loading: false });
    } catch (err) {
      toast.error(friendlyError(err, "Could not load manager details."));
      setDetails({ user, data: null, loading: false });
    }
  };
  const detailUser = details?.data?.user ?? details?.data?.manager ?? details?.user;
  const detailPackages = asArray<CateringPackage>(details?.data?.packages);
  const detailBookings = asArray<Booking>(details?.data?.bookings);

  return (
    <div>
      <PageHeader title="Managers" description="Catering partners. Manager accounts are created by admins only."
        action={<Button onClick={() => setAddOpen(true)}><Plus className="h-4.5 w-4.5" /> Add manager</Button>} />
      {query.loading ? <TableSkeleton /> :
        query.error ? <ErrorState message={query.error} onRetry={query.refetch} /> :
        managers.length === 0 ? (
          <EmptyState title="No managers yet" description="Add your first catering partner to start receiving bookings."
            action={<Button onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" /> Add manager</Button>} />
        ) : (
          <DataTable headers={["Manager", "Business", "Contact", "Joined", "Status", "Actions"]} minWidth={860}>
            {managers.map((m) => (
              <tr key={idOf(m)} className="transition hover:bg-ivory/70">
                <Td>
                  <span className="flex items-center gap-3">
                    {m.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest font-bold text-ivory">
                        {(m.name || "M").charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span>
                      <span className="block font-medium text-forest">{m.name}</span>
                      <span className="block text-xs text-ink/55">{m.email}</span>
                    </span>
                  </span>
                </Td>
                <Td>{m.businessProfile?.businessName || "—"}</Td>
                <Td>{m.phone || m.businessProfile?.contactNumber || m.businessProfile?.phone || "—"}</Td>
                <Td>{formatDate(m.createdAt)}</Td>
                <Td><Badge tone={m.isActive === false ? "red" : "green"}>{m.isActive === false ? "Deactivated" : "Active"}</Badge></Td>
                <Td>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="outline" onClick={() => openDetails(m)}>
                      <Eye className="h-4 w-4" /> Details
                    </Button>
                    <Button size="sm" variant="ghost"
                      className={m.isActive === false ? "text-emerald-700 hover:bg-emerald-50" : "text-red-700 hover:bg-red-50"}
                      onClick={() => setToggleTarget(m)}>
                      <Power className="h-4 w-4" /> {m.isActive === false ? "Activate" : "Deactivate"}
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </DataTable>
        )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} wide title="Add a catering manager">
        <form onSubmit={form.handleSubmit(addManager)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="mgr-name">Full name *</Label>
              <Input id="mgr-name" placeholder="Manager name" {...form.register("name")} />
              <FieldError message={errors.name?.message} />
            </div>
            <div>
              <Label htmlFor="mgr-email">Email *</Label>
              <Input id="mgr-email" type="email" placeholder="manager@example.com" {...form.register("email")} />
              <FieldError message={errors.email?.message} />
            </div>
            <div>
              <Label htmlFor="mgr-password">Temporary password *</Label>
              <Input id="mgr-password" type="text" placeholder="Strong temporary password" {...form.register("password")} />
              <FieldError message={errors.password?.message} />
            </div>
            <div>
              <Label htmlFor="mgr-phone">Phone</Label>
              <Input id="mgr-phone" placeholder="01XXXXXXXXX" {...form.register("phone")} />
            </div>
            <div>
              <Label htmlFor="mgr-biz">Business name</Label>
              <Input id="mgr-biz" placeholder="e.g. Royal Feast Catering" {...form.register("businessName")} />
            </div>
            <div>
              <Label htmlFor="mgr-address">Business address</Label>
              <Input id="mgr-address" placeholder="Area, city" {...form.register("businessAddress")} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="mgr-desc">About the business</Label>
              <Textarea id="mgr-desc" placeholder="Cuisine, experience, service areas…" {...form.register("businessDescription")} />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" loading={saving}>Create manager</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!details} onClose={() => setDetails(null)} wide
        title={detailUser ? `${detailUser.name} — manager details` : "Manager details"}>
        {details?.loading ? <Spinner label="Loading manager details…" /> : detailUser && (
          <div className="space-y-6">
            <dl className="grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
              {[
                ["Email", detailUser.email],
                ["Phone", detailUser.phone || detailUser.businessProfile?.contactNumber || "—"],
                ["Business", detailUser.businessProfile?.businessName || "—"],
                ["Address", detailUser.businessProfile?.address || "—"],
                ["Status", detailUser.isActive === false ? "Deactivated" : "Active"],
                ["Joined", formatDate(detailUser.createdAt)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-forest/8 pb-2">
                  <dt className="text-ink/55">{k}</dt><dd className="text-right font-medium text-ink/85">{v}</dd>
                </div>
              ))}
            </dl>
            <div>
              <h3 className="font-display text-xl text-forest">Packages ({detailPackages.length})</h3>
              {detailPackages.length === 0 ? <p className="mt-2 text-sm text-ink/60">No packages yet.</p> : (
                <ul className="mt-2 space-y-1.5 text-sm text-ink/80">
                  {detailPackages.map((p) => <li key={idOf(p)}>• {pkgTitle(p)}</li>)}
                </ul>
              )}
            </div>
            <div>
              <h3 className="font-display text-xl text-forest">Bookings ({detailBookings.length})</h3>
              {detailBookings.length === 0 ? <p className="mt-2 text-sm text-ink/60">No bookings yet.</p> : (
                <ul className="mt-2 space-y-1.5 text-sm text-ink/80">
                  {detailBookings.slice(0, 10).map((b) => (
                    <li key={idOf(b)}>• {bookingTitle(b)} — {formatDate(b.eventDate)}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!toggleTarget} danger={toggleTarget?.isActive !== false} loading={toggling}
        title={toggleTarget?.isActive === false ? "Reactivate this manager?" : "Deactivate this manager?"}
        description={toggleTarget
          ? toggleTarget.isActive === false
            ? `${toggleTarget.name} will be able to sign in and manage bookings again.`
            : `${toggleTarget.name} will be signed out and unable to access CaterPro until reactivated.`
          : undefined}
        confirmLabel={toggleTarget?.isActive === false ? "Yes, reactivate" : "Yes, deactivate"}
        onConfirm={toggleActive} onClose={() => setToggleTarget(null)} />
    </div>
  );
}

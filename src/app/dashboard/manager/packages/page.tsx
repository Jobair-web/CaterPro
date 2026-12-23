"use client";
import Image from "next/image";
import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiDelete, apiPatch, apiPost, friendlyError } from "@/lib/api";
import {
  asArray, pkgCategoryName, pkgId, pkgImages, pkgMenu, pkgMinGuests, pkgPrice, pkgPublished, pkgTitle,
} from "@/lib/normalize";
import { formatBDT } from "@/lib/utils";
import type { Category, CateringPackage } from "@/types";
import { formToPayload, PackageForm, type PackageFormValues } from "@/components/package-form";
import { PageHeader } from "@/components/stat-card";
import { Badge, Button, Card, CardSkeletonGrid, ConfirmDialog, EmptyState, ErrorState, Modal } from "@/components/ui";

export default function ManagerPackages() {
  const packagesQuery = useApi<CateringPackage[]>("/api/manager/packages");
  const categoriesQuery = useApi<Category[]>("/api/categories", { auth: false });
  const packages = asArray<CateringPackage>(packagesQuery.data);
  const categories = asArray<Category>(categoriesQuery.data);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const openCreate = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (pkg: CateringPackage) => { setEditing(pkg); setFormOpen(true); };

  const submit = async (values: PackageFormValues) => {
    setSaving(true);
    try {
      const payload = formToPayload(values);
      if (editing) {
        await apiPatch(`/api/manager/packages/${pkgId(editing)}`, payload);
        toast.success("Package updated.");
      } else {
        await apiPost("/api/manager/packages", payload);
        toast.success("Package created — customers can now book it.");
      }
      setFormOpen(false); setEditing(null);
      await packagesQuery.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not save the package.")); }
    finally { setSaving(false); }
  };
  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiDelete(`/api/manager/packages/${pkgId(deleteTarget)}`);
      toast.success("Package deleted.");
      setDeleteTarget(null);
      await packagesQuery.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not delete the package.")); }
    finally { setDeleting(false); }
  };
  const togglePublished = async (pkg: CateringPackage) => {
    const next = !pkgPublished(pkg);
    setTogglingId(pkgId(pkg));
    try {
      await apiPatch(`/api/manager/packages/${pkgId(pkg)}`, {
        isPublished: next, published: next, isAvailable: next, available: next,
      });
      toast.success(next ? "Package published." : "Package hidden from customers.");
      await packagesQuery.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not update visibility.")); }
    finally { setTogglingId(null); }
  };

  return (
    <div>
      <PageHeader title="My Packages" description="Menus live inside each package — no separate menu page needed."
        action={<Button onClick={openCreate}><Plus className="h-4.5 w-4.5" /> New package</Button>} />
      {packagesQuery.loading ? <CardSkeletonGrid /> :
        packagesQuery.error ? <ErrorState message={packagesQuery.error} onRetry={packagesQuery.refetch} /> :
        packages.length === 0 ? (
          <EmptyState title="No packages yet"
            description="Create your first catering package with its full menu, per-person price and minimum guests."
            action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Create package</Button>} />
        ) : (
          <div className="grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <Card key={pkgId(pkg)} className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lift">
                <div className="relative h-48 shrink-0">
                  <Image src={pkgImages(pkg)[0]} alt={pkgTitle(pkg)} fill sizes="(max-width:640px) 100vw,33vw" className="object-cover" />
                  <Badge tone={pkgPublished(pkg) ? "green" : "red"} className="absolute top-3 left-3 bg-white/95">
                    {pkgPublished(pkg) ? "Published" : "Hidden"}
                  </Badge>
                  <Badge tone="brass" className="absolute top-3 right-3 bg-ivory/95">{pkgCategoryName(pkg)}</Badge>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-[22px] leading-snug text-forest">{pkgTitle(pkg)}</h2>
                  <p className="mt-1.5 line-clamp-2 text-sm text-ink/65">{pkg.description || "—"}</p>
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
                    <span className="font-display text-xl text-forest">{formatBDT(pkgPrice(pkg))}<span className="text-xs text-ink/55"> /person</span></span>
                    <span className="flex items-center gap-1"><Users className="h-4 w-4 text-brass" />Min {pkgMinGuests(pkg)}</span>
                    <span>{pkgMenu(pkg).length} menu items</span>
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <Button size="sm" variant="outline" onClick={() => openEdit(pkg)}>
                      <Pencil className="h-4 w-4" /> Edit
                    </Button>
                    <Button size="sm" variant="ghost" loading={togglingId === pkgId(pkg)} onClick={() => togglePublished(pkg)}>
                      {pkgPublished(pkg) ? <><EyeOff className="h-4 w-4" /> Hide</> : <><Eye className="h-4 w-4" /> Publish</>}
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setDeleteTarget(pkg)}>
                      <Trash2 className="h-4 w-4" /> Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} wide
        title={editing ? `Edit “${pkgTitle(editing)}”` : "Create a catering package"}>
        <PackageForm key={editing ? pkgId(editing) : "new"} initial={editing} categories={categories}
          submitting={saving} submitLabel={editing ? "Save changes" : "Create package"}
          onSubmit={submit} onCancel={() => setFormOpen(false)} />
      </Modal>
      <ConfirmDialog open={!!deleteTarget} danger loading={deleting} title="Delete this package?"
        description={deleteTarget ? `“${pkgTitle(deleteTarget)}” and its menu will be removed. Existing bookings keep their menu snapshot. This cannot be undone.` : undefined}
        confirmLabel="Yes, delete package" onConfirm={remove} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}

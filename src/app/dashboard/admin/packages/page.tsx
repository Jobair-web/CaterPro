"use client";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Eye, EyeOff, Pencil, Search, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiDelete, apiPatch, friendlyError } from "@/lib/api";
import {
  asArray, pkgBusinessName, pkgCategoryName, pkgId, pkgImages, pkgMenu, pkgMinGuests, pkgPrice, pkgPublished, pkgTitle,
} from "@/lib/normalize";
import { formatBDT } from "@/lib/utils";
import { MENU_CATEGORIES, type Category, type CateringPackage } from "@/types";
import { formToPayload, PackageForm, type PackageFormValues } from "@/components/package-form";
import { PageHeader } from "@/components/stat-card";
import { Badge, Button, Card, CardSkeletonGrid, ConfirmDialog, EmptyState, ErrorState, Input, Modal, Select } from "@/components/ui";

export default function AdminPackages() {
  const packagesQuery = useApi<CateringPackage[]>("/api/admin/packages");
  const categoriesQuery = useApi<Category[]>("/api/categories", { auth: false });
  const packages = asArray<CateringPackage>(packagesQuery.data);
  const categories = asArray<Category>(categoriesQuery.data);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [viewing, setViewing] = useState<CateringPackage | null>(null);
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const filtered = useMemo(() => packages.filter((p) => {
    const matchesSearch = !search.trim() ||
      `${pkgTitle(p)} ${pkgBusinessName(p)} ${pkgCategoryName(p)}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCategory = !categoryFilter || pkgCategoryName(p) === categoryFilter;
    return matchesSearch && matchesCategory;
  }), [packages, search, categoryFilter]);

  const submitEdit = async (values: PackageFormValues) => {
    if (!editing) return;
    setSaving(true);
    try {
      await apiPatch(`/api/admin/packages/${pkgId(editing)}`, formToPayload(values));
      toast.success("Package updated.");
      setEditing(null);
      await packagesQuery.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not update the package.")); }
    finally { setSaving(false); }
  };
  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiDelete(`/api/admin/packages/${pkgId(deleteTarget)}`);
      toast.success("Package removed from the platform.");
      setDeleteTarget(null);
      await packagesQuery.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not remove the package.")); }
    finally { setDeleting(false); }
  };
  const toggleVisibility = async (pkg: CateringPackage) => {
    const next = !pkgPublished(pkg);
    setTogglingId(pkgId(pkg));
    try {
      await apiPatch(`/api/admin/packages/${pkgId(pkg)}`, {
        isPublished: next, published: next, isAvailable: next, available: next,
      });
      toast.success(next ? "Package is now visible." : "Package hidden from customers.");
      await packagesQuery.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not update visibility.")); }
    finally { setTogglingId(null); }
  };

  return (
    <div>
      <PageHeader title="All Packages" description="Moderate every catering package on the platform." />
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-ink/40" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, business, category…" aria-label="Search packages" className="pl-10" />
        </div>
        <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category" className="w-52">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
        </Select>
      </div>

      {packagesQuery.loading ? <CardSkeletonGrid /> :
        packagesQuery.error ? <ErrorState message={packagesQuery.error} onRetry={packagesQuery.refetch} /> :
        filtered.length === 0 ? (
          <EmptyState title="No packages match" description="Try a different search or category filter."
            action={<Button onClick={() => { setSearch(""); setCategoryFilter(""); }}>Clear filters</Button>} />
        ) : (
          <div className="grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((pkg) => (
              <Card key={pkgId(pkg)} className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lift">
                <div className="relative h-48 shrink-0">
                  <Image src={pkgImages(pkg)[0]} alt={pkgTitle(pkg)} fill sizes="(max-width:640px) 100vw,33vw" className="object-cover" />
                  <Badge tone={pkgPublished(pkg) ? "green" : "red"} className="absolute top-3 left-3 bg-white/95">
                    {pkgPublished(pkg) ? "Visible" : "Hidden"}
                  </Badge>
                  <Badge tone="brass" className="absolute top-3 right-3 bg-ivory/95">{pkgCategoryName(pkg)}</Badge>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-[22px] leading-snug text-forest">{pkgTitle(pkg)}</h2>
                  <p className="mt-0.5 text-xs font-medium tracking-wide text-brass-dark uppercase">{pkgBusinessName(pkg)}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-ink/65">{pkg.description || "—"}</p>
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
                    <span className="font-display text-xl text-forest">{formatBDT(pkgPrice(pkg))}<span className="text-xs text-ink/55"> /person</span></span>
                    <span className="flex items-center gap-1"><Users className="h-4 w-4 text-brass" />Min {pkgMinGuests(pkg)}</span>
                    <span>{pkgMenu(pkg).length} menu items</span>
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <Button size="sm" variant="outline" onClick={() => setViewing(pkg)}>
                      <Eye className="h-4 w-4" /> View menu
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(pkg)}>
                      <Pencil className="h-4 w-4" /> Edit
                    </Button>
                    <Button size="sm" variant="ghost" loading={togglingId === pkgId(pkg)} onClick={() => toggleVisibility(pkg)}>
                      {pkgPublished(pkg) ? <><EyeOff className="h-4 w-4" /> Hide</> : <><Eye className="h-4 w-4" /> Show</>}
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setDeleteTarget(pkg)}>
                      <Trash2 className="h-4 w-4" /> Remove
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} wide
        title={viewing ? pkgTitle(viewing) : "Package"}>
        {viewing && (
          <div>
            <div className="relative h-56 overflow-hidden rounded-2xl">
              <Image src={pkgImages(viewing)[0]} alt={pkgTitle(viewing)} fill sizes="720px" className="object-cover" />
            </div>
            <p className="mt-4 text-sm text-ink/70">
              {pkgBusinessName(viewing)} · {pkgCategoryName(viewing)} · {formatBDT(pkgPrice(viewing))} per person · min {pkgMinGuests(viewing)} guests
            </p>
            {viewing.description && <p className="mt-2 text-sm leading-relaxed text-ink/75">{viewing.description}</p>}
            {MENU_CATEGORIES.map((cat) => {
              const items = pkgMenu(viewing).filter((m) => m.category === cat);
              if (!items.length) return null;
              return (
                <div key={cat} className="mt-5">
                  <p className="text-xs font-bold tracking-widest text-brass-dark uppercase">{cat}</p>
                  <ul className="mt-2 space-y-1.5 text-sm text-ink/80">
                    {items.map((m, i) => (
                      <li key={i}>• <strong className="text-forest">{m.name}</strong>
                        {m.description ? <span className="text-ink/60"> — {m.description}</span> : null}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} wide
        title={editing ? `Edit “${pkgTitle(editing)}”` : "Edit package"}>
        {editing && (
          <PackageForm key={pkgId(editing)} initial={editing} categories={categories}
            submitting={saving} submitLabel="Save changes"
            onSubmit={submitEdit} onCancel={() => setEditing(null)} />
        )}
      </Modal>
      <ConfirmDialog open={!!deleteTarget} danger loading={deleting} title="Remove this package?"
        description={deleteTarget ? `“${pkgTitle(deleteTarget)}” by ${pkgBusinessName(deleteTarget)} will be removed. Existing bookings keep their snapshot.` : undefined}
        confirmLabel="Yes, remove package" onConfirm={remove} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}

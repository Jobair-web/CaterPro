"use client";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiDelete, apiPatch, apiPost, friendlyError } from "@/lib/api";
import { asArray, idOf } from "@/lib/normalize";
import type { Category } from "@/types";
import { PageHeader } from "@/components/stat-card";
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, FieldError, Input, Label, Modal, Skeleton, Textarea } from "@/components/ui";

const schema = z.object({
  name: z.string().min(2, "Category name is required"),
  description: z.string().optional(),
  image: z.string().optional(),
  icon: z.string().optional(),
});
type Values = z.infer<typeof schema>;

export default function AdminCategories() {
  const query = useApi<Category[]>("/api/categories", { auth: false });
  const categories = asArray<Category>(query.data);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema) });
  const errors = form.formState.errors;
  const imagePreview = form.watch("image");

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: "", description: "", image: "", icon: "" });
    setFormOpen(true);
  };
  const openEdit = (cat: Category) => {
    setEditing(cat);
    form.reset({
      name: cat.name, description: cat.description ?? "",
      image: cat.imageOrIcon?.startsWith("http") ? cat.imageOrIcon : cat.image ?? "",
      icon: cat.icon ?? (cat.imageOrIcon && !cat.imageOrIcon.startsWith("http") ? cat.imageOrIcon : ""),
    });
    setFormOpen(true);
  };
  const submit = async (values: Values) => {
    setSaving(true);
    const payload = {
      name: values.name.trim(), description: values.description?.trim() || undefined,
      imageOrIcon: values.image?.trim() || values.icon?.trim() || undefined,
    };
    try {
      if (editing) {
        await apiPatch(`/api/admin/categories/${idOf(editing)}`, payload);
        toast.success("Category updated.");
      } else {
        await apiPost("/api/admin/categories", payload);
        toast.success("Category created.");
      }
      setFormOpen(false); setEditing(null);
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not save the category.")); }
    finally { setSaving(false); }
  };
  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiDelete(`/api/admin/categories/${idOf(deleteTarget)}`);
      toast.success("Category deleted.");
      setDeleteTarget(null);
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not delete the category.")); }
    finally { setDeleting(false); }
  };

  return (
    <div>
      <PageHeader title="Categories" description="Occasions customers browse by — wedding, birthday, corporate and more."
        action={<Button onClick={openCreate}><Plus className="h-4.5 w-4.5" /> New category</Button>} />
      {query.loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56" />)}
        </div>
      ) : query.error ? <ErrorState message={query.error} onRetry={query.refetch} /> :
        categories.length === 0 ? (
          <EmptyState title="No categories yet" description="Create the first occasion category for customers to browse."
            action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Create category</Button>} />
        ) : (
          <div className="grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((cat) => (
              <Card key={idOf(cat) || cat.name} className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lift">
                <div className="relative h-40 shrink-0 bg-forest">
                  {(cat.imageOrIcon?.startsWith("http") ? cat.imageOrIcon : cat.image) ? (
                    <Image src={(cat.imageOrIcon?.startsWith("http") ? cat.imageOrIcon : cat.image) as string} alt={cat.name} fill sizes="(max-width:640px) 100vw,33vw" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-5xl text-brass-light">
                      {cat.icon || (cat.imageOrIcon && !cat.imageOrIcon.startsWith("http") ? cat.imageOrIcon : <FolderTree className="h-12 w-12" />)}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-[22px] text-forest">{cat.name}</h2>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-ink/65">{cat.description || "No description yet."}</p>
                  {(cat.packageCount ?? cat.count) !== undefined && (
                    <p className="mt-2 text-sm text-ink/60">{cat.packageCount ?? cat.count} packages</p>
                  )}
                  <div className="flex gap-2 pt-4">
                    <Button size="sm" variant="outline" onClick={() => openEdit(cat)}>
                      <Pencil className="h-4 w-4" /> Edit
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setDeleteTarget(cat)}>
                      <Trash2 className="h-4 w-4" /> Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)}
        title={editing ? `Edit “${editing.name}”` : "Create a category"}>
        <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="cat-name">Name *</Label>
            <Input id="cat-name" placeholder="e.g. Wedding" {...form.register("name")} />
            <FieldError message={errors.name?.message} />
          </div>
          <div>
            <Label htmlFor="cat-desc">Description</Label>
            <Textarea id="cat-desc" placeholder="What kind of events is this for?" {...form.register("description")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <div>
              <Label htmlFor="cat-image">Image URL</Label>
              <Input id="cat-image" placeholder="https://images.unsplash.com/…" {...form.register("image")} />
            </div>
            <div>
              <Label htmlFor="cat-icon">Icon (emoji)</Label>
              <Input id="cat-icon" placeholder="🎂" {...form.register("icon")} />
            </div>
          </div>
          {imagePreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imagePreview} alt="Category preview" className="h-36 w-full rounded-xl object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? "Save changes" : "Create category"}</Button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteTarget} danger loading={deleting} title="Delete this category?"
        description={deleteTarget ? `“${deleteTarget.name}” will be removed. Packages in it keep their category label.` : undefined}
        confirmLabel="Yes, delete category" onConfirm={remove} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}

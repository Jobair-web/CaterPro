"use client";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { MENU_CATEGORIES, type CateringPackage, type Category } from "@/types";
import {
  pkgCategoryName, pkgImages, pkgMenu, pkgMinGuests, pkgPrice, pkgPublished, pkgTitle,
} from "@/lib/normalize";
import { Button, FieldError, Input, Label, Select, Textarea } from "./ui";

const menuItemSchema = z.object({
  name: z.string().min(2, "Menu item name is required"),
  description: z.string().optional(),
  category: z.enum(MENU_CATEGORIES),
  image: z.string().optional(),
});
const schema = z.object({
  title: z.string().min(3, "Package title is required"),
  description: z.string().min(10, "Describe the package in at least 10 characters"),
  category: z.string().min(1, "Choose a category"),
  pricePerPerson: z.number({ error: "Enter a price" }).positive("Price must be greater than 0"),
  minGuests: z.number({ error: "Enter minimum guests" }).int("Whole number").positive("At least 1 guest"),
  image: z.string().optional(),
  imagesText: z.string().optional(),
  additionalInfo: z.string().optional(),
  isPublished: z.boolean(),
  isAvailable: z.boolean(),
  menuItems: z.array(menuItemSchema).min(1, "Add at least one menu item"),
});
export type PackageFormValues = z.infer<typeof schema>;

export function packageToForm(pkg?: CateringPackage | null): PackageFormValues {
  if (!pkg) {
    return {
      title: "", description: "", category: "", pricePerPerson: 650, minGuests: 50,
      image: "", imagesText: "", additionalInfo: "", isPublished: true, isAvailable: true,
      menuItems: [{ name: "", description: "", category: "Main Course", image: "" }],
    };
  }
  const images = pkgImages(pkg);
  return {
    title: pkgTitle(pkg), description: pkg.description ?? "", category: pkgCategoryName(pkg),
    pricePerPerson: pkgPrice(pkg), minGuests: pkgMinGuests(pkg),
    image: images[0] ?? "", imagesText: images.slice(1).join("\n"),
    additionalInfo: pkg.additionalInfo ?? "",
    isPublished: pkgPublished(pkg), isAvailable: pkg.isAvailable ?? pkg.available ?? true,
    menuItems: pkgMenu(pkg).length
      ? pkgMenu(pkg).map((m) => ({
          name: m.name, description: m.description ?? "",
          category: (MENU_CATEGORIES.includes(m.category as never) ? m.category : "Main Course") as typeof MENU_CATEGORIES[number],
          image: m.image ?? "",
        }))
      : [{ name: "", description: "", category: "Main Course" as const, image: "" }],
  };
}

export function formToPayload(values: PackageFormValues) {
  const images = [values.image, ...(values.imagesText ?? "").split("\n")]
    .map((s) => s?.trim()).filter(Boolean) as string[];
  return {
    title: values.title.trim(), name: values.title.trim(),
    description: values.description.trim(), category: values.category,
    pricePerPerson: values.pricePerPerson, price: values.pricePerPerson,
    minGuests: values.minGuests, images, image: images[0] ?? "",
    additionalInfo: values.additionalInfo?.trim() || undefined,
    isPublished: values.isPublished, published: values.isPublished,
    isAvailable: values.isAvailable, available: values.isAvailable,
    menuItems: values.menuItems.map((m) => ({
      name: m.name.trim(), description: m.description?.trim() || undefined,
      category: m.category, image: m.image?.trim() || undefined,
    })),
  };
}

export function PackageForm({ initial, categories, submitting, submitLabel, onSubmit, onCancel }: {
  initial?: CateringPackage | null; categories: Category[]; submitting: boolean;
  submitLabel: string; onSubmit: (values: PackageFormValues) => void; onCancel: () => void;
}) {
  const form = useForm<PackageFormValues>({
    resolver: zodResolver(schema), defaultValues: packageToForm(initial),
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "menuItems" });
  const imagePreview = form.watch("image");
  const errors = form.formState.errors;
  const categoryNames = [...new Set([
    ...categories.map((c) => c.name),
    ...(initial ? [pkgCategoryName(initial)] : []),
    "Wedding", "Birthday", "Corporate", "Buffet",
  ].filter(Boolean))];

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="pkg-title">Package title *</Label>
          <Input id="pkg-title" placeholder="e.g. Royal Wedding Feast" {...form.register("title")} />
          <FieldError message={errors.title?.message} />
        </div>
        <div>
          <Label htmlFor="pkg-category">Category *</Label>
          <Select id="pkg-category" {...form.register("category")}>
            <option value="">Select a category</option>
            {categoryNames.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <FieldError message={errors.category?.message} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="pkg-price">Price / person (৳) *</Label>
            <Input id="pkg-price" type="number" min={1} {...form.register("pricePerPerson", { valueAsNumber: true })} />
            <FieldError message={errors.pricePerPerson?.message} />
          </div>
          <div>
            <Label htmlFor="pkg-min">Min guests *</Label>
            <Input id="pkg-min" type="number" min={1} {...form.register("minGuests", { valueAsNumber: true })} />
            <FieldError message={errors.minGuests?.message} />
          </div>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="pkg-desc">Description *</Label>
          <Textarea id="pkg-desc" placeholder="What makes this package special?" {...form.register("description")} />
          <FieldError message={errors.description?.message} />
        </div>
        <div>
          <Label htmlFor="pkg-image">Cover image URL</Label>
          <Input id="pkg-image" placeholder="https://images.unsplash.com/…" {...form.register("image")} />
          {imagePreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imagePreview} alt="Cover preview" className="mt-2 h-36 w-full rounded-xl object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          ) : (
            <div className="mt-2 flex h-36 items-center justify-center rounded-xl border border-dashed border-forest/25 text-ink/40">
              <ImagePlus className="h-8 w-8" />
            </div>
          )}
        </div>
        <div>
          <Label htmlFor="pkg-images">Extra image URLs (one per line)</Label>
          <Textarea id="pkg-images" placeholder={"https://…\nhttps://…"} {...form.register("imagesText")} />
          <Label htmlFor="pkg-info" className="mt-3">Additional info</Label>
          <Input id="pkg-info" placeholder="e.g. Includes serving staff & table setup" {...form.register("additionalInfo")} />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 rounded-2xl bg-white p-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-forest">
          <input type="checkbox" className="h-4.5 w-4.5 accent-[#0f2e22]" {...form.register("isPublished")} />
          Published (visible to customers)
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-forest">
          <input type="checkbox" className="h-4.5 w-4.5 accent-[#0f2e22]" {...form.register("isAvailable")} />
          Available for booking
        </label>
      </div>

      <fieldset className="rounded-2xl border border-forest/15 bg-white p-4">
        <legend className="px-2 font-display text-xl text-forest">Menu items</legend>
        <p className="mb-4 text-sm text-ink/60">Build the full menu inside this package — appetizers, mains, desserts and beverages.</p>
        <div className="space-y-4">
          {fields.map((field, i) => {
            const itemImage = form.watch(`menuItems.${i}.image`);
            return (
              <div key={field.id} className="rounded-xl bg-ivory p-4">
                <div className="grid gap-3 sm:grid-cols-[1fr_170px_auto]">
                  <div>
                    <Label htmlFor={`menu-name-${i}`}>Item name *</Label>
                    <Input id={`menu-name-${i}`} placeholder="e.g. Chicken Biryani" {...form.register(`menuItems.${i}.name`)} />
                    <FieldError message={errors.menuItems?.[i]?.name?.message} />
                  </div>
                  <div>
                    <Label htmlFor={`menu-cat-${i}`}>Course</Label>
                    <Select id={`menu-cat-${i}`} {...form.register(`menuItems.${i}.category`)}>
                      {MENU_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button type="button" variant="ghost" size="icon" aria-label={`Remove menu item ${i + 1}`}
                      className="text-red-700 hover:bg-red-50" disabled={fields.length === 1} onClick={() => remove(i)}>
                      <Trash2 className="h-4.5 w-4.5" />
                    </Button>
                  </div>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor={`menu-desc-${i}`}>Description</Label>
                    <Input id={`menu-desc-${i}`} placeholder="Short, appetising description" {...form.register(`menuItems.${i}.description`)} />
                  </div>
                  <div>
                    <Label htmlFor={`menu-img-${i}`}>Image URL</Label>
                    <div className="flex items-center gap-3">
                      <Input id={`menu-img-${i}`} placeholder="https://…" {...form.register(`menuItems.${i}.image`)} />
                      {itemImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={itemImage} alt="" className="h-10 w-14 shrink-0 rounded-lg object-cover"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <FieldError message={errors.menuItems?.message ?? errors.menuItems?.root?.message} />
        <Button type="button" variant="outline" size="sm" className="mt-4"
          onClick={() => append({ name: "", description: "", category: "Main Course", image: "" })}>
          <Plus className="h-4 w-4" /> Add menu item
        </Button>
      </fieldset>

      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>Cancel</Button>
        <Button type="submit" loading={submitting}>{submitLabel}</Button>
      </div>
    </form>
  );
}

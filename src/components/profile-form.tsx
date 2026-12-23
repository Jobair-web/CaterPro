"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { apiPatch, friendlyError } from "@/lib/api";
import type { User } from "@/types";
import { Button, Card, FieldError, Input, Label, Textarea } from "./ui";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().optional(),
  image: z.string().optional(),
  businessName: z.string().optional(),
  businessDescription: z.string().optional(),
  businessAddress: z.string().optional(),
  businessPhone: z.string().optional(),
  businessLogo: z.string().optional(),
});
type Values = z.infer<typeof schema>;

export function ProfileForm({ user, withBusiness, onSaved }: {
  user: User; withBusiness?: boolean; onSaved?: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const bp = user.businessProfile ?? {};
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user.name ?? "", phone: user.phone ?? "", image: user.image ?? "",
      businessName: bp.businessName ?? "", businessDescription: bp.description ?? "",
      businessAddress: bp.address ?? "", businessPhone: bp.contactNumber ?? bp.phone ?? "",
      businessLogo: bp.businessImage ?? bp.logo ?? "",
    },
  });
  const imagePreview = form.watch("image");
  const submit = async (values: Values) => {
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: values.name.trim(), phone: values.phone?.trim() || undefined,
        image: values.image?.trim() || undefined,
      };
      if (withBusiness) {
        payload.businessProfile = {
          ...bp,
          businessName: values.businessName?.trim() || undefined,
          description: values.businessDescription?.trim() || undefined,
          address: values.businessAddress?.trim() || undefined,
          contactNumber: values.businessPhone?.trim() || undefined,
          businessImage: values.businessLogo?.trim() || undefined,
        };
      }
      await apiPatch("/api/me", payload);
      toast.success("Profile updated successfully.");
      onSaved?.();
    } catch (err) { toast.error(friendlyError(err, "Could not update your profile.")); }
    finally { setSaving(false); }
  };
  const errors = form.formState.errors;
  return (
    <form onSubmit={form.handleSubmit(submit)} className="space-y-6" noValidate>
      <Card className="p-6">
        <h2 className="font-display text-2xl text-forest">Personal information</h2>
        <div className="mt-5 flex items-center gap-4">
          {imagePreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imagePreview} alt="Profile preview" className="h-16 w-16 rounded-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-forest text-xl font-bold text-ivory">
              {(user.name || "U").charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <p className="font-medium text-forest">{user.name}</p>
            <p className="text-sm text-ink/55">{user.email} · <span className="capitalize">{user.role}</span></p>
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="profile-name">Full name *</Label>
            <Input id="profile-name" {...form.register("name")} />
            <FieldError message={errors.name?.message} />
          </div>
          <div>
            <Label htmlFor="profile-phone">Phone</Label>
            <Input id="profile-phone" placeholder="01XXXXXXXXX" {...form.register("phone")} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="profile-image">Profile image URL</Label>
            <Input id="profile-image" placeholder="https://…" {...form.register("image")} />
          </div>
        </div>
      </Card>
      {withBusiness && (
        <Card className="p-6">
          <h2 className="font-display text-2xl text-forest">Business information</h2>
          <p className="mt-1 text-sm text-ink/60">Shown to customers on your catering packages.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="biz-name">Business name</Label>
              <Input id="biz-name" placeholder="e.g. Royal Feast Catering" {...form.register("businessName")} />
            </div>
            <div>
              <Label htmlFor="biz-phone">Business phone</Label>
              <Input id="biz-phone" placeholder="01XXXXXXXXX" {...form.register("businessPhone")} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="biz-desc">About your business</Label>
              <Textarea id="biz-desc" placeholder="Cuisine, experience, service areas…" {...form.register("businessDescription")} />
            </div>
            <div>
              <Label htmlFor="biz-address">Business address</Label>
              <Input id="biz-address" placeholder="Area, city" {...form.register("businessAddress")} />
            </div>
            <div>
              <Label htmlFor="biz-logo">Logo URL</Label>
              <Input id="biz-logo" placeholder="https://…" {...form.register("businessLogo")} />
            </div>
          </div>
        </Card>
      )}
      <div className="flex justify-end">
        <Button type="submit" loading={saving}>Save changes</Button>
      </div>
    </form>
  );
}

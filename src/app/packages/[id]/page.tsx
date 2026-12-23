"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft, CalendarDays, Heart, Info, MapPin, Star, Store, Users,
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiDelete, apiPost, friendlyError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import {
  asArray, idOf, pkgBusinessName, pkgCategoryName, pkgId, pkgImages, pkgManager,
  pkgMenu, pkgMinGuests, pkgPrice, pkgTitle,
} from "@/lib/normalize";
import { cn, formatBDT } from "@/lib/utils";
import { MENU_CATEGORIES, type Booking, type CateringPackage } from "@/types";
import { Badge, Button, Card, EmptyState, ErrorState, FieldError, Input, Label, Select, Skeleton, Textarea } from "@/components/ui";

const EVENT_TYPES = ["Wedding", "Birthday", "Corporate", "Anniversary", "Engagement", "Religious", "Other"];

export default function PackageDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const pkgQuery = useApi<CateringPackage>(`/api/packages/${id}`, { auth: false });
  const pkg = pkgQuery.data;
  const [activeImage, setActiveImage] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const wishlist = useApi<unknown>(session?.user ? "/api/me/wishlist" : null);
  useEffect(() => {
    const ids = asArray<unknown>(wishlist.data).map((i) => (typeof i === "string" ? i : idOf(i)));
    setWishlisted(ids.includes(id));
  }, [wishlist.data, id]);

  const minGuests = pkg ? pkgMinGuests(pkg) : 1;
  const schema = useMemo(() => z.object({
    eventType: z.string().min(1, "Choose an event type"),
    eventDate: z.string().min(1, "Choose your event date").refine(
      (v) => new Date(`${v}T23:59:59`) > new Date(), "Event date must be in the future"),
    location: z.string().min(3, "Enter the event location"),
    guestCount: z.number({ error: "Enter the guest count" }).int("Guests must be a whole number")
      .min(minGuests, `This package needs at least ${minGuests} guests`),
    specialInstructions: z.string().optional(),
  }), [minGuests]);
  type Values = z.infer<typeof schema>;
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { eventType: "Wedding", eventDate: "", location: "", guestCount: minGuests, specialInstructions: "" },
  });
  useEffect(() => { if (pkg) form.setValue("guestCount", pkgMinGuests(pkg)); }, [pkg, form]);
  const guests = Number(form.watch("guestCount") || 0);
  const total = pkg ? guests * pkgPrice(pkg) : 0;

  if (pkgQuery.loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-6 w-40" />
        <div className="mt-6 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4"><Skeleton className="h-[420px]" /><Skeleton className="h-8 w-2/3" /><Skeleton className="h-24 w-full" /></div>
          <Skeleton className="h-[520px]" />
        </div>
      </main>
    );
  }
  if (pkgQuery.error || !pkg) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState message={pkgQuery.error || "This package could not be found."} onRetry={pkgQuery.refetch} />
        <div className="mt-6 text-center">
          <Link href="/packages"><Button variant="outline"><ArrowLeft className="h-4 w-4" /> Back to all packages</Button></Link>
        </div>
      </main>
    );
  }

  const images = pkgImages(pkg);
  const menu = pkgMenu(pkg);
  const manager = pkgManager(pkg);
  const rating = Number(pkg.averageRating ?? pkg.rating ?? 0);
  const errors = form.formState.errors;
  const today = new Date().toISOString().split("T")[0];

  const toggleWishlist = async () => {
    if (!session?.user) {
      toast.info("Sign in to save this package to your wishlist.");
      router.push(`/login?callback=${encodeURIComponent(`/packages/${id}`)}`);
      return;
    }
    const next = !wishlisted;
    setWishlisted(next);
    try {
      if (next) await apiPost(`/api/me/wishlist/${id}`);
      else await apiDelete(`/api/me/wishlist/${id}`);
      toast.success(next ? "Saved to your wishlist." : "Removed from wishlist.");
    } catch (err) {
      setWishlisted(!next);
      toast.error(friendlyError(err, "Could not update your wishlist."));
    }
  };

  const onBook = async (values: Values) => {
    if (sessionPending) return;
    if (!session?.user) {
      toast.info("Sign in to complete your booking — your details will be waiting.");
      router.push(`/login?callback=${encodeURIComponent(`/packages/${id}`)}`);
      return;
    }
    setSubmitting(true);
    try {
      const booking = await apiPost<Booking>("/api/bookings", {
        packageId: pkgId(pkg), eventType: values.eventType,
        // Noon local time: a bare date parses as UTC midnight, which the
        // server rejects as "not in the future" for same-day events.
        eventDate: new Date(`${values.eventDate}T12:00:00`).toISOString(),
        location: values.location.trim(), guestCount: values.guestCount,
        specialInstructions: values.specialInstructions?.trim() || undefined,
      });
      toast.success("Booking request sent! The catering partner will confirm shortly.");
      const newId = idOf(booking);
      router.push(newId ? `/dashboard/customer/bookings/${newId}` : "/dashboard/customer/bookings");
    } catch (err) {
      toast.error(friendlyError(err, "Booking failed. Please try again."));
    } finally { setSubmitting(false); }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/packages" className="inline-flex items-center gap-2 text-sm font-medium text-forest transition hover:text-brass-dark">
        <ArrowLeft className="h-4 w-4" /> Back to catering services
      </Link>
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="relative h-[320px] overflow-hidden rounded-3xl shadow-card sm:h-[440px]">
            <Image src={images[activeImage] ?? images[0]} alt={pkgTitle(pkg)} fill priority
              sizes="(max-width:1024px) 100vw,60vw" className="object-cover" />
            <Badge tone="brass" className="absolute top-4 left-4 bg-ivory/95">{pkgCategoryName(pkg)}</Badge>
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button key={`${src}-${i}`} onClick={() => setActiveImage(i)} aria-label={`View photo ${i + 1}`}
                  className={cn("relative h-20 w-28 shrink-0 cursor-pointer overflow-hidden rounded-xl transition",
                    i === activeImage ? "ring-2 ring-brass ring-offset-2 ring-offset-ivory" : "opacity-70 hover:opacity-100")}>
                  <Image src={src} alt="" fill sizes="112px" className="object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl text-forest sm:text-5xl">{pkgTitle(pkg)}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink/65">
                <span className="flex items-center gap-1.5"><Store className="h-4 w-4 text-brass" />{pkgBusinessName(pkg)}</span>
                <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-brass" />Minimum {minGuests} guests</span>
                {rating > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-brass text-brass" />{rating.toFixed(1)}
                    {pkg.reviewCount ? ` (${pkg.reviewCount} reviews)` : ""}
                  </span>
                )}
              </p>
            </div>
            <Button variant="outline" onClick={toggleWishlist}>
              <Heart className={cn("h-4.5 w-4.5", wishlisted && "fill-red-600 text-red-600")} />
              {wishlisted ? "Saved" : "Wishlist"}
            </Button>
          </div>

          <p className="mt-5 leading-relaxed text-ink/75">
            {pkg.description || "A carefully curated catering menu for your special event."}
          </p>
          {pkg.additionalInfo && (
            <p className="mt-4 flex gap-2.5 rounded-2xl bg-white p-4 text-sm leading-relaxed text-ink/75 shadow-card">
              <Info className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brass" />{pkg.additionalInfo}
            </p>
          )}

          <h2 className="mt-10 font-display text-3xl text-forest">Full menu</h2>
          {menu.length === 0 ? (
            <div className="mt-4"><EmptyState title="Menu details coming soon" description="Contact the catering partner for the full menu." /></div>
          ) : (
            <div className="mt-4 space-y-8">
              {MENU_CATEGORIES.map((cat) => {
                const items = menu.filter((m) => m.category === cat);
                if (!items.length) return null;
                return (
                  <section key={cat}>
                    <div className="flex items-center gap-3">
                      <h3 className="text-sm font-bold tracking-[0.2em] text-brass-dark uppercase">{cat}</h3>
                      <span className="h-px flex-1 bg-brass/40" />
                    </div>
                    <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                      {items.map((item, i) => (
                        <li key={`${item.name}-${i}`} className="flex gap-4 rounded-2xl border border-forest/10 bg-white p-4 shadow-card transition-shadow hover:shadow-lift">
                          {item.image ? (
                            <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                              <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                            </span>
                          ) : (
                            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-brass/15 font-display text-2xl text-brass-dark">
                              {item.name.charAt(0)}
                            </span>
                          )}
                          <span>
                            <span className="block font-display text-xl leading-snug text-forest">{item.name}</span>
                            {item.description && <span className="mt-1 block text-sm leading-relaxed text-ink/65">{item.description}</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}

          <Card className="mt-10 p-6">
            <h2 className="font-display text-2xl text-forest">Your catering partner</h2>
            <div className="mt-4 flex items-center gap-4">
              {manager?.businessProfile?.businessImage || manager?.businessProfile?.logo || manager?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={manager.businessProfile?.businessImage || manager.businessProfile?.logo || manager.image || ""} alt=""
                  className="h-14 w-14 rounded-full object-cover" />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest font-display text-xl text-ivory">
                  {pkgBusinessName(pkg).charAt(0)}
                </span>
              )}
              <div>
                <p className="font-semibold text-forest">{pkgBusinessName(pkg)}</p>
                <p className="text-sm text-ink/60">
                  {manager?.businessProfile?.description || "Verified CaterPro catering partner."}
                </p>
                {manager?.businessProfile?.address && (
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-ink/55">
                    <MapPin className="h-3.5 w-3.5 text-brass" />{manager.businessProfile.address}
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>

        <Card className="sticky top-24 p-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-display text-4xl text-forest">{formatBDT(pkgPrice(pkg))}</p>
              <p className="text-sm text-ink/55">per person · min {minGuests} guests</p>
            </div>
            <Badge tone="green">Pay after event</Badge>
          </div>
          <form onSubmit={form.handleSubmit(onBook)} className="mt-6 space-y-4" noValidate>
            <div>
              <Label htmlFor="book-type">Event type *</Label>
              <Select id="book-type" {...form.register("eventType")}>
                {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
              <FieldError message={errors.eventType?.message} />
            </div>
            <div>
              <Label htmlFor="book-date">Event date *</Label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-ink/40" />
                <Input id="book-date" type="date" min={today} className="pl-10" {...form.register("eventDate")} />
              </div>
              <FieldError message={errors.eventDate?.message} />
            </div>
            <div>
              <Label htmlFor="book-location">Event location *</Label>
              <Input id="book-location" placeholder="Venue, area, city" {...form.register("location")} />
              <FieldError message={errors.location?.message} />
            </div>
            <div>
              <Label htmlFor="book-guests">Number of guests *</Label>
              <Input id="book-guests" type="number" min={minGuests} step={1} {...form.register("guestCount", { valueAsNumber: true })} />
              <FieldError message={errors.guestCount?.message} />
            </div>
            <div>
              <Label htmlFor="book-notes">Special instructions</Label>
              <Textarea id="book-notes" placeholder="Dietary needs, timing, serving style…" {...form.register("specialInstructions")} />
            </div>
            <div className="rounded-2xl bg-ivory p-4 text-sm">
              <div className="flex justify-between text-ink/65">
                <span>{formatBDT(pkgPrice(pkg))} × {guests || 0} guests</span>
                <span>{formatBDT(total)}</span>
              </div>
              <div className="mt-2 flex items-end justify-between border-t border-dashed border-forest/20 pt-2.5">
                <span className="font-medium text-forest">Total (pay after event)</span>
                <span className="font-display text-2xl text-forest" aria-live="polite">{formatBDT(total)}</span>
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full" loading={submitting || sessionPending}>
              {session?.user ? "Request Booking" : "Sign in to Book"}
            </Button>
            <p className="text-center text-xs leading-relaxed text-ink/55">
              No advance payment. You will be charged only after your event is completed.
            </p>
          </form>
        </Card>
      </div>
    </main>
  );
}

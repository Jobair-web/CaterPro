"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, CalendarCheck2, ChefHat, HandCoins, Quote, Search,
  ShieldCheck, Sparkles, Star, Users, UtensilsCrossed, Wallet,
} from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { asArray, idOf } from "@/lib/normalize";
import { formatBDT } from "@/lib/utils";
import type { Category, CateringPackage, Testimonial } from "@/types";
import { PackageCard } from "@/components/package-card";
import { Button, Card, CardSkeletonGrid, EmptyState, ErrorState, Skeleton } from "@/components/ui";

const MENU_CARD = [
  { course: "Appetizer", item: "Chicken Shashlik & Spring Rolls" },
  { course: "Main Course", item: "Morog Polao · Beef Rezala · Mixed Vegetables" },
  { course: "Dessert", item: "Firni & Seasonal Fruits" },
  { course: "Beverage", item: "Borhani & Soft Drinks" },
];
const STEPS = [
  { icon: Search, title: "Browse & compare", text: "Explore packages with full menus and transparent per-person pricing." },
  { icon: CalendarCheck2, title: "Book your date", text: "Choose your package, event date, location and guest count in minutes." },
  { icon: ChefHat, title: "We serve your event", text: "Your catering partner prepares and serves — track progress live." },
  { icon: Wallet, title: "Pay after completion", text: "Payment is collected only once your event is completed. Never in advance." },
];
const WHY = [
  { icon: HandCoins, title: "Pay after your event", text: "No advance payment, ever. You pay through SSLCommerz only after the event is completed." },
  { icon: BadgeCheck, title: "Verified partners", text: "Every catering manager is reviewed and approved by the CaterPro team." },
  { icon: UtensilsCrossed, title: "Full menus upfront", text: "See every dish — appetizer to dessert — before you book, with a price snapshot locked in." },
  { icon: ShieldCheck, title: "Secure payments", text: "Cards, bKash, Nagad and more through the SSLCommerz gateway with full receipts." },
  { icon: Sparkles, title: "AI package assistant", text: "Tell our assistant your guests and budget — it suggests real packages that fit." },
];

function Hero() {
  const [guests, setGuests] = useState(200);
  const [perPerson, setPerPerson] = useState(650);
  const total = guests * perPerson;
  return (
    <section className="relative overflow-hidden bg-forest text-ivory">
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full border border-brass/25" aria-hidden />
      <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full border border-brass/20" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.22em] text-brass-light uppercase">
            <span className="h-px w-10 bg-brass" /> Catering, beautifully managed
          </p>
          <h1 className="mt-5 font-display text-5xl leading-[1.05] sm:text-6xl lg:text-[68px]">
            Feasts worth<br />remembering,<br /><span className="text-brass-light italic">priced per guest.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-ivory/75 sm:text-lg">
            Weddings, corporate lunches, birthdays and celebrations across Bangladesh —
            compare full menus from trusted catering partners and pay only after your event.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/packages">
              <Button variant="brass" size="lg">Explore Catering Services <ArrowRight className="h-5 w-5" /></Button>
            </Link>
            <Link href="/register">
              <Button variant="ivory" size="lg">Become a Catering Partner</Button>
            </Link>
          </div>
          <div className="mt-9 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ivory/70">
            <span className="flex items-center gap-2"><ShieldCheck className="h-4.5 w-4.5 text-brass" /> No advance payment</span>
            <span className="flex items-center gap-2"><Users className="h-4.5 w-4.5 text-brass" /> 50–5,000 guests</span>
            <span className="flex items-center gap-2"><Star className="h-4.5 w-4.5 fill-brass text-brass" /> Rated by real customers</span>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.12 }}
          className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-2 rotate-2 rounded-[28px] border border-brass/40" aria-hidden />
          <div className="relative rounded-[24px] bg-ivory p-7 text-ink shadow-lift sm:p-8">
            <p className="text-center text-[11px] font-bold tracking-[0.3em] text-brass-dark uppercase">CaterPro · Menu Card</p>
            <h2 className="mt-2 text-center font-display text-3xl text-forest">The Celebration Menu</h2>
            <div className="mx-auto mt-3 flex items-center justify-center gap-2" aria-hidden>
              <span className="h-px w-12 bg-brass" /><span className="h-1.5 w-1.5 rotate-45 bg-brass" /><span className="h-px w-12 bg-brass" />
            </div>
            <ul className="mt-5 space-y-3.5">
              {MENU_CARD.map((row) => (
                <li key={row.course} className="text-center">
                  <p className="text-[11px] font-bold tracking-[0.22em] text-brass-dark uppercase">{row.course}</p>
                  <p className="font-display text-lg leading-snug text-forest">{row.item}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-dashed border-forest/25 pt-5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="hero-guests" className="font-medium text-forest">Guests</label>
                <span className="font-display text-xl text-forest">{guests.toLocaleString()}</span>
              </div>
              <input id="hero-guests" type="range" min={50} max={1000} step={10} value={guests}
                onChange={(e) => setGuests(Number(e.target.value))} className="mt-1 w-full cursor-pointer"
                aria-label="Number of guests" />
              <div className="mt-3 flex items-center justify-between text-sm">
                <label htmlFor="hero-price" className="font-medium text-forest">Price per person</label>
                <span className="font-display text-xl text-forest">{formatBDT(perPerson)}</span>
              </div>
              <input id="hero-price" type="range" min={300} max={2000} step={50} value={perPerson}
                onChange={(e) => setPerPerson(Number(e.target.value))} className="mt-1 w-full cursor-pointer"
                aria-label="Price per person in BDT" />
              <div className="mt-4 flex items-end justify-between rounded-2xl bg-forest px-5 py-4 text-ivory">
                <div>
                  <p className="text-xs tracking-wider text-ivory/60 uppercase">Estimated total</p>
                  <p className="text-xs text-ivory/60">{formatBDT(perPerson)} × {guests.toLocaleString()} guests</p>
                </div>
                <p className="font-display text-3xl text-brass-light" aria-live="polite">{formatBDT(total)}</p>
              </div>
              <p className="mt-3 text-center text-xs text-ink/55">Payable only after your event is completed.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <p className="text-xs font-bold tracking-[0.25em] text-brass-dark uppercase">{eyebrow}</p>
      <h2 className="mt-2 font-display text-4xl text-forest sm:text-[42px]">{title}</h2>
      {description && <p className="mt-3 text-ink/65">{description}</p>}
    </div>
  );
}

export default function HomePage() {
  const featured = useApi<CateringPackage[]>("/api/packages/featured?limit=6", { auth: false });
  const categories = useApi<Category[]>("/api/categories", { auth: false });
  const testimonials = useApi<Testimonial[]>("/api/testimonials", { auth: false });
  const featuredItems = useMemo(() => asArray<CateringPackage>(featured.data).slice(0, 6), [featured.data]);
  const categoryItems = useMemo(() => asArray<Category>(categories.data), [categories.data]);
  const testimonialItems = useMemo(() => asArray<Testimonial>(testimonials.data).slice(0, 6), [testimonials.data]);

  return (
    <main>
      <Hero />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading eyebrow="Featured" title="Packages guests love"
          description="Hand-picked menus from our catering partners, with transparent per-person pricing." />
        {featured.loading ? <CardSkeletonGrid /> :
          featured.error ? <ErrorState message={featured.error} onRetry={featured.refetch} /> :
          featuredItems.length === 0 ? (
            <EmptyState title="No featured packages yet"
              description="Our partners are preparing their menus. Browse all catering services meanwhile."
              action={<Link href="/packages"><Button>Browse all packages</Button></Link>} />
          ) : (
            <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredItems.map((pkg) => <PackageCard key={idOf(pkg)} pkg={pkg} />)}
            </div>
          )}
        <div className="mt-10 text-center">
          <Link href="/packages"><Button variant="outline" size="lg">View all packages <ArrowRight className="h-4.5 w-4.5" /></Button></Link>
        </div>
      </section>

      <section className="bg-white/60 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="How it works" title="From menu to memory in four steps" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <motion.div key={step.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.35, delay: i * 0.08 }}>
                <Card className="h-full p-6 text-center transition-shadow hover:shadow-lift">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest text-brass-light">
                    <step.icon className="h-6 w-6" />
                  </span>
                  <p className="mt-4 text-xs font-bold tracking-widest text-brass-dark uppercase">Step {i + 1}</p>
                  <h3 className="mt-1 font-display text-[22px] text-forest">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/65">{step.text}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading eyebrow="Occasions" title="Popular categories"
          description="Whatever you are celebrating, there is a menu shaped for it." />
        {categories.loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-56" />)}
          </div>
        ) : categories.error ? <ErrorState message={categories.error} onRetry={categories.refetch} /> :
          categoryItems.length === 0 ? (
            <EmptyState title="Categories coming soon" description="Browse all packages to see what our partners offer."
              action={<Link href="/packages"><Button>Browse packages</Button></Link>} />
          ) : (
            <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {categoryItems.slice(0, 8).map((cat) => (
                <Link key={idOf(cat) || cat.name} href={`/packages?category=${encodeURIComponent(cat.slug || cat.name)}`}
                  className="group relative block h-56 overflow-hidden rounded-2xl shadow-card transition-shadow hover:shadow-lift">
                  <Image src={(cat.imageOrIcon?.startsWith("http") ? cat.imageOrIcon : cat.image) || "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80"}
                    alt={cat.name} fill sizes="(max-width:640px) 100vw,(max-width:1024px) 50vw,25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-forest-dark/45 transition group-hover:bg-forest-dark/55" />
                  <span className="absolute inset-x-0 bottom-0 p-5 text-ivory">
                    <span className="block font-display text-[26px] leading-tight">{cat.name}</span>
                    {(cat.packageCount ?? cat.count) !== undefined && (
                      <span className="text-sm text-ivory/75">{cat.packageCount ?? cat.count} packages</span>
                    )}
                  </span>
                </Link>
              ))}
            </div>
          )}
      </section>

      <section className="bg-forest py-16 text-ivory lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.25em] text-brass-light uppercase">Why CaterPro</p>
            <h2 className="mt-2 font-display text-4xl sm:text-[42px]">Booked with confidence</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {WHY.map((point, i) => (
              <motion.div key={point.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.35, delay: i * 0.06 }}
                className="rounded-2xl border border-ivory/15 bg-white/5 p-6 transition hover:border-brass/50 hover:bg-white/10">
                <point.icon className="h-7 w-7 text-brass-light" />
                <h3 className="mt-4 font-display text-[22px]">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory/70">{point.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading eyebrow="Testimonials" title="Kind words from our hosts" />
        {testimonials.loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-52" />)}
          </div>
        ) : testimonials.error ? <ErrorState message={testimonials.error} onRetry={testimonials.refetch} /> :
          testimonialItems.length === 0 ? (
            <EmptyState title="Reviews will appear here"
              description="After your event, your review helps the next host choose with confidence." />
          ) : (
            <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {testimonialItems.map((t, i) => (
                <Card key={idOf(t) || i} className="flex h-full flex-col p-6 transition-shadow hover:shadow-lift">
                  <Quote className="h-6 w-6 text-brass" />
                  <div className="mt-3 flex gap-0.5" aria-label={`${t.rating ?? 5} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className={`h-4 w-4 ${s < Math.round(t.rating ?? 5) ? "fill-brass text-brass" : "text-forest/20"}`} />
                    ))}
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/75">
                    “{t.comment || t.message || t.text || "Wonderful food and service."}”
                  </p>
                  <div className="mt-5 flex items-center gap-3">
                    {(t.customerImage || t.image) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={(t.customerImage || t.image) as string} alt="" className="h-11 w-11 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest font-bold text-ivory">
                        {(t.name || t.customerName || "C").charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-forest">{t.name || t.customerName || "CaterPro customer"}</p>
                      {(t.packageTitle || t.eventType) && <p className="text-xs text-ink/55">{t.packageTitle || t.eventType}</p>}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-forest px-6 py-14 text-center text-ivory shadow-lift sm:px-12">
          <div className="pointer-events-none absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full border border-brass/30" aria-hidden />
          <ChefHat className="relative mx-auto h-10 w-10 text-brass-light" />
          <h2 className="relative mt-4 font-display text-4xl sm:text-5xl">Run a catering business?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-ivory/75">
            Publish your packages with full menus, manage bookings and events, and get paid
            securely after every completed event. Join CaterPro as a partner today.
          </p>
          <Link href="/register" className="relative mt-7 inline-block">
            <Button variant="brass" size="lg">Become a Catering Partner <ArrowRight className="h-5 w-5" /></Button>
          </Link>
        </div>
      </section>
    </main>
  );
}

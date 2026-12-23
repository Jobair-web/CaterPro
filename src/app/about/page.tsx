import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ChefHat, HandCoins, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { Button, Card } from "@/components/ui";

export const metadata = { title: "About Us" };
const VALUES = [
  { icon: HandCoins, title: "Pay after completion", text: "Our defining promise: customers never pay in advance. Payment unlocks only when the event is completed, so partners are rewarded for great service." },
  { icon: BadgeCheck, title: "Verified partners", text: "Catering managers join through admin review. Every package shows its full menu and per-person price before you commit." },
  { icon: ShieldCheck, title: "Secure & transparent", text: "Bookings lock a menu and price snapshot, payments run through SSLCommerz, and receipts are downloadable as PDF." },
  { icon: Sparkles, title: "Smart suggestions", text: "Our AI assistant reads the real catalogue and matches packages to your guest count and budget in seconds." },
  { icon: ChefHat, title: "Menus that read like menus", text: "Appetizers, mains, desserts and beverages — presented course by course, the way a printed menu card should be." },
  { icon: HeartHandshake, title: "Built for Bangladesh", text: "From Dhaka weddings to Chattogram corporate lunches, CaterPro speaks taka, guests and celebration fluently." },
];
export default function AboutPage() {
  return (
    <main>
      <section className="bg-forest text-ivory">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-bold tracking-[0.25em] text-brass-light uppercase">About CaterPro</p>
          <h1 className="mt-3 max-w-3xl font-display text-5xl leading-tight sm:text-6xl">
            Great events begin with a great menu — <span className="text-brass-light italic">and end with trust.</span>
          </h1>
          <p className="mt-5 max-w-2xl leading-relaxed text-ivory/75">
            CaterPro is a catering service management platform connecting hosts with trusted catering
            partners. Customers browse packages with complete menus, book by guest count, follow their
            event from confirmation to completion, and pay only afterwards. Partners manage packages,
            bookings, events and payments from one calm dashboard.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="relative h-[380px] overflow-hidden rounded-3xl shadow-lift">
          <Image src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=80"
            alt="Catering team serving a celebration" fill sizes="(max-width:1024px) 100vw,50vw" className="object-cover" />
        </div>
        <div>
          <h2 className="font-display text-4xl text-forest">How CaterPro works</h2>
          <ol className="mt-6 space-y-5">
            {[
              ["Browse & compare", "Filter packages by occasion, search and per-person price — every menu is shown in full."],
              ["Book with a snapshot", "Your booking freezes the menu and price, so there are no surprises on the day."],
              ["Track the event", "Pending → Confirmed → Preparation → In Progress → Completed, visible to everyone involved."],
              ["Pay afterwards", "Once completed, pay securely via SSLCommerz and download your receipt. Managers never mark payments manually."],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brass font-display text-lg text-white">{i + 1}</span>
                <span>
                  <span className="block font-display text-[22px] text-forest">{title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-ink/65">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href="/packages" className="mt-8 inline-block">
            <Button size="lg">Explore Catering Services <ArrowRight className="h-5 w-5" /></Button>
          </Link>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <h2 className="mb-10 text-center font-display text-4xl text-forest">What we stand for</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((v) => (
            <Card key={v.title} className="h-full p-6 transition-shadow hover:shadow-lift">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brass/15 text-brass-dark">
                <v.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-[22px] text-forest">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/65">{v.text}</p>
            </Card>
          ))}
        </div>
        <div className="mt-12 rounded-[28px] bg-forest px-6 py-12 text-center text-ivory">
          <h2 className="font-display text-4xl">Ready to plan your feast?</h2>
          <p className="mx-auto mt-3 max-w-lg text-ivory/75">Tell us the occasion — we will bring the menu.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/packages"><Button variant="brass" size="lg">Browse Packages</Button></Link>
            <Link href="/contact"><Button variant="ivory" size="lg">Contact Us</Button></Link>
          </div>
        </div>
      </section>
    </main>
  );
}

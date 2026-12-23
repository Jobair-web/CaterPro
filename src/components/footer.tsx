"use client";
import Link from "next/link";
import { useState } from "react";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { apiPost, friendlyError } from "@/lib/api";
import { Logo, XIcon } from "./brand";
import { Button, Input } from "./ui";

export function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error("Please enter a valid email address."); return; }
    setLoading(true);
    try {
      await apiPost("/api/newsletter", { email }, false);
      toast.success("Subscribed! Seasonal menus and offers are on their way.");
      setEmail("");
    } catch (err) { toast.error(friendlyError(err, "Subscription failed. Please try again.")); }
    finally { setLoading(false); }
  };
  const socials = [
    { label: "Facebook", icon: <Facebook className="h-4.5 w-4.5" /> },
    { label: "Instagram", icon: <Instagram className="h-4.5 w-4.5" /> },
    { label: "X", icon: <XIcon className="h-4 w-4" /> },
    { label: "LinkedIn", icon: <Linkedin className="h-4.5 w-4.5" /> },
  ];
  return (
    <footer className="bg-forest text-ivory">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/70">
            CaterPro connects you with trusted catering partners across Bangladesh — weddings, corporate
            events, birthdays and more. Book with confidence and pay only after your event is completed.
          </p>
          <div className="mt-5 flex gap-3">
            {socials.map((s) => (
              <a key={s.label} href="#" aria-label={`CaterPro on ${s.label}`}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/25 text-ivory transition hover:border-brass hover:bg-brass hover:text-white">
                {s.icon}
              </a>
            ))}
          </div>
        </div>
        <nav aria-label="Quick links">
          <h3 className="font-display text-xl text-brass-light">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li><Link className="transition hover:text-brass-light" href="/">Home</Link></li>
            <li><Link className="transition hover:text-brass-light" href="/packages">Catering Services</Link></li>
            <li><Link className="transition hover:text-brass-light" href="/login">Login</Link></li>
            <li><Link className="transition hover:text-brass-light" href="/register">Register</Link></li>
          </ul>
        </nav>
        <nav aria-label="Company">
          <h3 className="font-display text-xl text-brass-light">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li><Link className="transition hover:text-brass-light" href="/about">About Us</Link></li>
            <li><Link className="transition hover:text-brass-light" href="/contact">Contact</Link></li>
            <li><Link className="transition hover:text-brass-light" href="/packages">Services</Link></li>
            <li><Link className="transition hover:text-brass-light" href="/register">Become a Partner</Link></li>
          </ul>
        </nav>
        <div>
          <h3 className="font-display text-xl text-brass-light">Stay in the loop</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li className="flex items-center gap-2.5"><MapPin className="h-4 w-4 shrink-0 text-brass" /> Dhaka, Bangladesh</li>
            <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-brass" /> +880 1XXX-XXXXXX</li>
            <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-brass" /> hello@caterpro.example</li>
          </ul>
          <form onSubmit={subscribe} className="mt-5 flex gap-2">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email for our newsletter" aria-label="Email for newsletter"
              className="border-ivory/25 bg-white/10 text-ivory placeholder:text-ivory/45" />
            <Button type="submit" variant="brass" size="icon" loading={loading} aria-label="Subscribe" className="h-[42px] w-[42px] shrink-0">
              {!loading && <Send className="h-4 w-4" />}
            </Button>
          </form>
        </div>
      </div>
      <div className="border-t border-ivory/15 py-5 text-center text-sm text-ivory/55">
        © {new Date().getFullYear()} CaterPro. All rights reserved. Pay after your event — never in advance.
      </div>
    </footer>
  );
}

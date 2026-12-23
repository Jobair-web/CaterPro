"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Star, Users } from "lucide-react";
import type { CateringPackage } from "@/types";
import { pkgBusinessName, pkgCategoryName, pkgId, pkgImages, pkgMenu, pkgMinGuests, pkgPrice, pkgTitle } from "@/lib/normalize";
import { formatBDT } from "@/lib/utils";
import { Badge, Button } from "./ui";
import { cn } from "@/lib/utils";

export function PackageCard({ pkg, wishlisted, onToggleWishlist }: {
  pkg: CateringPackage; wishlisted?: boolean; onToggleWishlist?: (pkg: CateringPackage) => void;
}) {
  const rating = Number(pkg.averageRating ?? pkg.rating ?? 0);
  return (
    <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-card transition-shadow duration-300 hover:shadow-lift">
      <div className="relative h-52 shrink-0 overflow-hidden">
        <Image src={pkgImages(pkg)[0]} alt={pkgTitle(pkg)} fill sizes="(max-width:640px) 100vw,(max-width:1024px) 50vw,33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105" />
        <Badge tone="brass" className="absolute left-3 top-3 bg-ivory/95">{pkgCategoryName(pkg)}</Badge>
        {onToggleWishlist && (
          <button onClick={() => onToggleWishlist(pkg)} aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 shadow-card transition hover:scale-110">
            <Heart className={cn("h-4.5 w-4.5", wishlisted ? "fill-red-600 text-red-600" : "text-forest")} />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[22px] leading-snug text-forest">{pkgTitle(pkg)}</h3>
          {rating > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-forest">
              <Star className="h-4 w-4 fill-brass text-brass" />{rating.toFixed(1)}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs font-medium tracking-wide text-brass-dark uppercase">{pkgBusinessName(pkg)}</p>
        <p className="mt-2 line-clamp-2 flex-none text-sm leading-relaxed text-ink/65">
          {pkg.description || "A carefully curated catering menu for your special event."}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
          <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-brass" />Min {pkgMinGuests(pkg)} guests</span>
          <span>{pkgMenu(pkg).length} menu items</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="font-display text-2xl text-forest">{formatBDT(pkgPrice(pkg))}</p>
            <p className="text-xs text-ink/55">per person</p>
          </div>
          <Link href={`/packages/${pkgId(pkg)}`}><Button size="sm">View Details</Button></Link>
        </div>
      </div>
    </motion.article>
  );
}

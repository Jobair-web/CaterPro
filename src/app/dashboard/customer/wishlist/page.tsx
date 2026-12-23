"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiDelete, apiPost, friendlyError } from "@/lib/api";
import { asArray, idOf, pkgId } from "@/lib/normalize";
import type { CateringPackage } from "@/types";
import { PackageCard } from "@/components/package-card";
import { PageHeader } from "@/components/stat-card";
import { Button, CardSkeletonGrid, EmptyState, ErrorState } from "@/components/ui";

export default function CustomerWishlist() {
  const query = useApi<unknown>("/api/me/wishlist");
  const [items, setItems] = useState<CateringPackage[]>([]);
  useEffect(() => {
    const raw = asArray<unknown>(query.data);
    setItems(raw.filter((i): i is CateringPackage => typeof i === "object" && i !== null));
  }, [query.data]);
  const idOnlyCount = asArray<unknown>(query.data).filter((i) => typeof i === "string").length;

  const toggle = async (pkg: CateringPackage) => {
    const id = pkgId(pkg);
    const previous = items;
    setItems((prev) => prev.filter((p) => pkgId(p) !== id));
    try {
      await apiDelete(`/api/me/wishlist/${id}`);
      toast.success("Removed from wishlist.");
    } catch (err) {
      setItems(previous);
      try { await apiPost(`/api/me/wishlist/${id}`); } catch { /* already saved */ }
      toast.error(friendlyError(err, "Could not update your wishlist."));
    }
  };
  void idOf;

  return (
    <div>
      <PageHeader title="My Wishlist" description="Packages you saved for your next celebration." />
      {query.loading ? <CardSkeletonGrid /> :
        query.error ? <ErrorState message={query.error} onRetry={query.refetch} /> :
        items.length === 0 ? (
          <EmptyState title="Your wishlist is empty"
            description={idOnlyCount > 0
              ? "You have saved packages — browse services to view and book them."
              : "Tap the heart on any package to save it here for later."}
            action={<Link href="/dashboard/customer/packages"><Button><Heart className="h-4 w-4" /> Browse packages</Button></Link>} />
        ) : (
          <div className="grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((pkg) => (
              <PackageCard key={pkgId(pkg)} pkg={pkg} wishlisted onToggleWishlist={toggle} />
            ))}
          </div>
        )}
    </div>
  );
}

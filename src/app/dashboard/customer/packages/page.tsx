"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiDelete, apiPost, friendlyError } from "@/lib/api";
import { asArray, idOf, pkgId } from "@/lib/normalize";
import type { CateringPackage, Paginated } from "@/types";
import { PackageCard } from "@/components/package-card";
import { PageHeader } from "@/components/stat-card";
import { Button, CardSkeletonGrid, EmptyState, ErrorState, Input } from "@/components/ui";

export default function CustomerPackages() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);
  const query = debounced ? `?q=${encodeURIComponent(debounced)}&limit=24` : "?limit=24";
  const packages = useApi<Paginated<CateringPackage>>(`/api/packages${query}`, { auth: false });
  const wishlist = useApi<unknown>("/api/me/wishlist");
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    setWishlistIds(new Set(asArray<unknown>(wishlist.data).map((i) => (typeof i === "string" ? i : idOf(i)))));
  }, [wishlist.data]);
  const items = asArray<CateringPackage>(packages.data?.items ?? packages.data);

  const toggle = async (pkg: CateringPackage) => {
    const id = pkgId(pkg);
    const saved = wishlistIds.has(id);
    setWishlistIds((prev) => { const n = new Set(prev); if (saved) n.delete(id); else n.add(id); return n; });
    try {
      if (saved) await apiDelete(`/api/me/wishlist/${id}`);
      else await apiPost(`/api/me/wishlist/${id}`);
      toast.success(saved ? "Removed from wishlist." : "Saved to your wishlist.");
    } catch (err) {
      setWishlistIds((prev) => { const n = new Set(prev); if (saved) n.add(id); else n.delete(id); return n; });
      toast.error(friendlyError(err, "Could not update your wishlist."));
    }
  };
  void router;

  return (
    <div>
      <PageHeader title="Browse Packages" description="Full menus, transparent per-person pricing, pay after your event."
        action={<Link href="/packages"><Button variant="outline">Advanced filters <ArrowRight className="h-4 w-4" /></Button></Link>} />
      <div className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-ink/40" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search packages…" aria-label="Search packages" className="pl-10" />
      </div>
      {packages.loading ? <CardSkeletonGrid /> :
        packages.error ? <ErrorState message={packages.error} onRetry={packages.refetch} /> :
        items.length === 0 ? (
          <EmptyState title="No packages found" description="Try a different search term."
            action={<Button onClick={() => setSearch("")}>Clear search</Button>} />
        ) : (
          <div className="grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((pkg) => (
              <PackageCard key={pkgId(pkg)} pkg={pkg} wishlisted={wishlistIds.has(pkgId(pkg))} onToggleWishlist={toggle} />
            ))}
          </div>
        )}
    </div>
  );
}

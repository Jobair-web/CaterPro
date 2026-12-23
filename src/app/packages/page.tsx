"use client";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiDelete, apiPost, friendlyError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { asArray, idOf, pkgId } from "@/lib/normalize";
import { formatBDT } from "@/lib/utils";
import type { Category, CateringPackage, Paginated } from "@/types";
import { PackageCard } from "@/components/package-card";
import { Button, CardSkeletonGrid, EmptyState, ErrorState, Input, Label, Select } from "@/components/ui";

const PAGE_SIZE = 9;

function PackagesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);

  const [searchInput, setSearchInput] = useState(q);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);
  useEffect(() => { setSearchInput(q); }, [q]);
  useEffect(() => { setMinInput(minPrice); setMaxInput(maxPrice); }, [minPrice, maxPrice]);

  const updateParams = useCallback((updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [pathname, router, searchParams]);

  // Debounce the search box into the URL (server-side querying via the API).
  useEffect(() => {
    if (searchInput === q) return;
    const t = setTimeout(() => updateParams({ q: searchInput || null, page: null }), 450);
    return () => clearTimeout(t);
  }, [searchInput, q, updateParams]);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", String(PAGE_SIZE));
    return params.toString();
  }, [q, category, minPrice, maxPrice, sort, page]);

  const packages = useApi<Paginated<CateringPackage>>(`/api/packages?${query}`, { auth: false });
  const categories = useApi<Category[]>("/api/categories", { auth: false });
  const wishlist = useApi<unknown>(session?.user ? "/api/me/wishlist" : null);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    const items = asArray<unknown>(wishlist.data);
    setWishlistIds(new Set(items.map((i) => (typeof i === "string" ? i : idOf(i)))));
  }, [wishlist.data]);

  const items = asArray<CateringPackage>(packages.data?.items ?? packages.data);
  const total = packages.data?.total ?? items.length;
  const totalPages = Math.max(1, packages.data?.totalPages ?? Math.ceil(total / PAGE_SIZE));
  const categoryLabel = asArray<Category>(categories.data)
    .find((c) => (c.slug || c.name) === category || c.name === category)?.name ?? category;
  const hasFilters = Boolean(q || category || minPrice || maxPrice || sort !== "newest");

  const toggleWishlist = async (pkg: CateringPackage) => {
    if (!session?.user) {
      toast.info("Sign in to save packages to your wishlist.");
      router.push(`/login?callback=${encodeURIComponent(pathname)}`);
      return;
    }
    const id = pkgId(pkg);
    const saved = wishlistIds.has(id);
    setWishlistIds((prev) => { const next = new Set(prev); if (saved) next.delete(id); else next.add(id); return next; });
    try {
      if (saved) await apiDelete(`/api/me/wishlist/${id}`);
      else await apiPost(`/api/me/wishlist/${id}`);
      toast.success(saved ? "Removed from wishlist." : "Saved to your wishlist.");
    } catch (err) {
      setWishlistIds((prev) => { const next = new Set(prev); if (saved) next.add(id); else next.delete(id); return next; });
      toast.error(friendlyError(err, "Could not update your wishlist."));
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <p className="text-xs font-bold tracking-[0.25em] text-brass-dark uppercase">Catering Services</p>
        <h1 className="mt-2 font-display text-5xl text-forest">Find your perfect menu</h1>
        <p className="mx-auto mt-3 max-w-xl text-ink/65">
          Compare full menus and per-person prices from verified catering partners.
          You pay only after your event is completed.
        </p>
      </div>

      <div className="mb-8 rounded-2xl border border-forest/10 bg-white p-4 shadow-card sm:p-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr_auto]">
          <div>
            <Label htmlFor="pkg-search">Search</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-ink/40" />
              <Input id="pkg-search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search biryani, wedding, buffet…" className="pl-10" />
            </div>
          </div>
          <div>
            <Label htmlFor="pkg-category">Category</Label>
            <Select id="pkg-category" value={category}
              onChange={(e) => updateParams({ category: e.target.value || null, page: null })}>
              <option value="">All categories</option>
              {asArray<Category>(categories.data).map((c) => (
                <option key={idOf(c) || c.name} value={c.slug || c.name}>{c.name}</option>
              ))}
              {category && !asArray<Category>(categories.data).some((c) => (c.slug || c.name) === category || c.name === category) && (
                <option value={category}>{category}</option>
              )}
            </Select>
          </div>
          <div>
            <Label>Price per person (৳)</Label>
            <div className="flex items-center gap-2">
              <Input type="number" min={0} placeholder="Min" value={minInput} aria-label="Minimum price"
                onChange={(e) => setMinInput(e.target.value)}
                onBlur={() => updateParams({ minPrice: minInput || null, page: null })} />
              <span className="text-ink/40">–</span>
              <Input type="number" min={0} placeholder="Max" value={maxInput} aria-label="Maximum price"
                onChange={(e) => setMaxInput(e.target.value)}
                onBlur={() => updateParams({ maxPrice: maxInput || null, page: null })} />
            </div>
          </div>
          <div>
            <Label htmlFor="pkg-sort">Sort by</Label>
            <Select id="pkg-sort" value={sort}
              onChange={(e) => updateParams({ sort: e.target.value, page: null })}>
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </Select>
          </div>
          <div className="flex items-end">
            <Button variant="outline" disabled={!hasFilters}
              onClick={() => router.replace(pathname, { scroll: false })}>
              <RotateCcw className="h-4 w-4" /> Clear filters
            </Button>
          </div>
        </div>
      </div>

      <p className="mb-5 flex items-center gap-2 text-sm text-ink/65" aria-live="polite">
        <SlidersHorizontal className="h-4 w-4 text-brass" />
        {packages.loading ? "Searching packages…" :
          `${total} package${total === 1 ? "" : "s"} found${category ? ` in ${categoryLabel}` : ""}${minPrice || maxPrice ? ` · ${minPrice ? formatBDT(Number(minPrice)) : "any"} – ${maxPrice ? formatBDT(Number(maxPrice)) : "any"} per person` : ""}`}
      </p>

      {packages.loading ? <CardSkeletonGrid /> :
        packages.error ? <ErrorState message={packages.error} onRetry={packages.refetch} /> :
        items.length === 0 ? (
          <EmptyState title="No packages match your filters"
            description="Try a different search, widen the price range, or clear the filters to see everything."
            action={<Button onClick={() => router.replace(pathname, { scroll: false })}>Clear filters</Button>} />
        ) : (
          <>
            <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((pkg) => (
                <PackageCard key={pkgId(pkg)} pkg={pkg}
                  wishlisted={wishlistIds.has(pkgId(pkg))} onToggleWishlist={toggleWishlist} />
              ))}
            </div>
            {totalPages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
                <Button variant="outline" size="icon" disabled={page <= 1} aria-label="Previous page"
                  onClick={() => updateParams({ page: String(page - 1) })}>
                  <ChevronLeft className="h-4.5 w-4.5" />
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                  .reduce<(number | "…")[]>((acc, p, i, arr) => {
                    if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("…");
                    acc.push(p); return acc;
                  }, [])
                  .map((p, i) => p === "…" ? (
                    <span key={`gap-${i}`} className="px-1 text-ink/45">…</span>
                  ) : (
                    <Button key={p} size="icon" variant={p === page ? "primary" : "outline"}
                      aria-current={p === page ? "page" : undefined}
                      onClick={() => updateParams({ page: p === 1 ? null : String(p) })}>
                      {p}
                    </Button>
                  ))}
                <Button variant="outline" size="icon" disabled={page >= totalPages} aria-label="Next page"
                  onClick={() => updateParams({ page: String(page + 1) })}>
                  <ChevronRight className="h-4.5 w-4.5" />
                </Button>
              </nav>
            )}
          </>
        )}
    </main>
  );
}

export default function PackagesPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><CardSkeletonGrid /></main>}>
      <PackagesContent />
    </Suspense>
  );
}

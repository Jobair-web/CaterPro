import type { Booking, CateringPackage, Category, Transaction, User } from "@/types";
import { FALLBACK_IMAGE } from "./utils";

/** Defensive accessors: the API envelope is fixed, but field aliases are tolerated. */
export const idOf = (v: unknown): string => {
  if (!v) return "";
  if (typeof v === "string") return v;
  const o = v as Record<string, unknown>;
  return String(o.id ?? o._id ?? "");
};
export const pkgId = (p: CateringPackage) => idOf(p);
export const pkgTitle = (p: CateringPackage) => p.title || p.name || "Catering Package";
export const pkgPrice = (p: CateringPackage) => Number(p.pricePerPerson ?? p.price ?? 0);
export const pkgMinGuests = (p: CateringPackage) => Number(p.minGuests ?? p.minimumGuests ?? 1);
export const pkgImages = (p: CateringPackage): string[] => {
  const imgs = [...(p.images ?? []), p.image, p.coverImage].filter(Boolean) as string[];
  return imgs.length ? [...new Set(imgs)] : [FALLBACK_IMAGE];
};
export const pkgMenu = (p: CateringPackage) => p.menuItems ?? p.menu ?? [];
export const pkgCategoryName = (p: CateringPackage): string =>
  (typeof p.category === "string" ? p.category : p.category?.name) ||
  (typeof p.categoryId === "object" ? p.categoryId?.name : undefined) ||
  "Catering";
export const pkgCategoryId = (p: CateringPackage): string =>
  typeof p.categoryId === "string" ? p.categoryId : idOf(p.categoryId);
export const pkgManager = (p: CateringPackage): User | null => {
  const m = (typeof p.manager === "object" ? p.manager : null) ??
    (typeof p.managerId === "object" ? (p.managerId as User) : null);
  return m;
};
export const pkgBusinessName = (p: CateringPackage): string =>
  p.businessName || pkgManager(p)?.businessProfile?.businessName || pkgManager(p)?.name || "CaterPro Partner";
export const pkgPublished = (p: CateringPackage) =>
  p.isPublished ?? p.published ?? p.isAvailable ?? p.available ?? true;

export const bookingId = (b: Booking) => idOf(b);
export const bookingCode = (b: Booking) => b.bookingCode || `#${bookingId(b).slice(-8).toUpperCase()}`;
export const txId = (t: Transaction) =>
  t.tran_id || t.transactionId || t.tranId || `#${idOf(t).slice(-8).toUpperCase()}`;
export const bookingStatus = (b: Booking) => String(b.status ?? b.bookingStatus ?? "Pending");
export const bookingPaymentStatus = (b: Booking) => String(b.paymentStatus ?? "Pending");
export const isAwaitingPayment = (b: Booking) =>
  bookingStatus(b) === "Completed" && bookingPaymentStatus(b) !== "Paid";
/** Completed + unpaid is always labelled "Awaiting Payment". */
export const bookingStatusLabel = (b: Booking) =>
  isAwaitingPayment(b) ? "Awaiting Payment" : bookingStatus(b);
export const bookingTitle = (b: Booking): string =>
  b.packageSnapshot?.title || b.packageSnapshot?.name || b.snapshot?.title || b.snapshot?.name ||
  (typeof b.packageId === "object" ? pkgTitle(b.packageId) : "") ||
  (b.package ? pkgTitle(b.package) : "") || "Catering Booking";
export const bookingImage = (b: Booking): string =>
  b.packageSnapshot?.image || b.packageSnapshot?.images?.[0] || b.snapshot?.image ||
  (typeof b.packageId === "object" ? pkgImages(b.packageId)[0] : "") ||
  (b.package ? pkgImages(b.package)[0] : "") || FALLBACK_IMAGE;
export const bookingMenu = (b: Booking) =>
  b.packageSnapshot?.menuItems ?? b.snapshot?.menuItems ??
  (typeof b.packageId === "object" ? pkgMenu(b.packageId) : []) ??
  (b.package ? pkgMenu(b.package) : []);
export const bookingPricePerPerson = (b: Booking) =>
  Number(b.pricePerPerson ?? b.packageSnapshot?.pricePerPerson ?? b.packageSnapshot?.price ?? b.snapshot?.pricePerPerson ?? 0);
export const bookingGuests = (b: Booking) => Number(b.guestCount ?? b.guests ?? 0);
export const bookingTotal = (b: Booking) =>
  Number(b.totalPrice ?? b.totalAmount ?? b.amount ?? bookingPricePerPerson(b) * bookingGuests(b));
export const personName = (v: unknown, fallback = "—"): string => {
  if (!v) return fallback;
  if (typeof v === "string") return v;
  const o = v as User;
  return o.businessProfile?.businessName || o.name || o.email || fallback;
};
export const bookingCustomerName = (b: Booking) =>
  b.customerName || personName(b.customer ?? b.customerId, "Customer");
export const bookingManagerName = (b: Booking) => personName(b.manager ?? b.managerId, "CaterPro Partner");
export const categoryName = (c: Category) => c.name;
export const txAmount = (t: Transaction) => Number(t.amount ?? t.totalAmount ?? 0);
export const txStatus = (t: Transaction) => String(t.status ?? t.paymentStatus ?? "Pending");
export const txMethod = (t: Transaction) => t.method || t.paymentMethod || t.gateway || "SSLCommerz";
export const asArray = <T,>(v: unknown): T[] => {
  if (Array.isArray(v)) return v as T[];
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    for (const k of ["items", "data", "results", "bookings", "packages", "users", "transactions", "notifications", "wishlist"]) {
      if (Array.isArray(o[k])) return o[k] as T[];
    }
  }
  return [];
};
export const num = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

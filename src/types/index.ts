export type Role = "customer" | "manager" | "admin";

export interface BusinessProfile {
  businessName?: string; description?: string; address?: string;
  phone?: string; logo?: string; contactNumber?: string; businessImage?: string;
  website?: string; tradeLicense?: string;
  [key: string]: unknown;
}

export interface User {
  id: string; _id?: string; name: string; email: string;
  image?: string | null; phone?: string | null;
  role: Role; isActive: boolean;
  businessProfile?: BusinessProfile | null;
  wishlist?: string[];
  createdAt?: string; updatedAt?: string;
  [key: string]: unknown;
}

export interface Category {
  id?: string; _id?: string; name: string; slug?: string;
  description?: string; image?: string; icon?: string; imageOrIcon?: string;
  packageCount?: number; count?: number;
  [key: string]: unknown;
}

export type MenuCategory = "Main Course" | "Appetizer" | "Dessert" | "Beverage";
export const MENU_CATEGORIES: MenuCategory[] = ["Main Course", "Appetizer", "Dessert", "Beverage"];

export interface MenuItem {
  id?: string; _id?: string; name: string; description?: string;
  category: MenuCategory | string; image?: string;
  [key: string]: unknown;
}

export interface CateringPackage {
  id?: string; _id?: string;
  title?: string; name?: string; description?: string;
  category?: string | Category; categoryId?: string | Category;
  pricePerPerson?: number; price?: number;
  minGuests?: number; minimumGuests?: number; maxGuests?: number;
  images?: string[]; image?: string; coverImage?: string;
  menuItems?: MenuItem[]; menu?: MenuItem[];
  managerId?: string | User; manager?: User | string;
  businessName?: string;
  isPublished?: boolean; isAvailable?: boolean; published?: boolean; available?: boolean;
  isFeatured?: boolean; featured?: boolean;
  rating?: number; averageRating?: number; reviewCount?: number; totalBookings?: number;
  additionalInfo?: string; serviceArea?: string; duration?: string;
  createdAt?: string; updatedAt?: string;
  [key: string]: unknown;
}

export type BookingStatus =
  | "Pending" | "Confirmed" | "Preparation" | "In Progress"
  | "Completed" | "Rejected" | "Cancelled";
export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded";
export const BOOKING_STATUSES: BookingStatus[] = [
  "Pending", "Confirmed", "Preparation", "In Progress", "Completed", "Rejected", "Cancelled",
];

export interface BookingSnapshot {
  title?: string; name?: string; pricePerPerson?: number; price?: number;
  image?: string; images?: string[]; menuItems?: MenuItem[]; category?: string;
  [key: string]: unknown;
}

export interface Booking {
  id?: string; _id?: string; bookingCode?: string;
  packageId?: string | CateringPackage; package?: CateringPackage;
  packageSnapshot?: BookingSnapshot; snapshot?: BookingSnapshot;
  customerId?: string | User; customer?: User | string; customerName?: string; customerEmail?: string; customerPhone?: string;
  managerId?: string | User; manager?: User | string;
  eventType?: string; eventDate?: string; location?: string;
  guestCount?: number; guests?: number; specialInstructions?: string;
  pricePerPerson?: number; totalPrice?: number; totalAmount?: number; amount?: number;
  status?: BookingStatus | string; bookingStatus?: BookingStatus | string;
  paymentStatus?: PaymentStatus | string;
  review?: { rating: number; comment?: string; createdAt?: string } | null;
  report?: { issue: string; createdAt?: string } | null;
  reportedIssue?: string; isFlagged?: boolean; flagged?: boolean;
  createdAt?: string; updatedAt?: string;
  [key: string]: unknown;
}

export interface Transaction {
  id?: string; _id?: string;
  bookingId?: string | Booking; booking?: Booking;
  customerId?: string | User; customer?: User | string; customerName?: string;
  managerId?: string | User; manager?: User | string; managerName?: string;
  amount?: number; totalAmount?: number;
  method?: string; paymentMethod?: string; gateway?: string;
  status?: PaymentStatus | string; paymentStatus?: PaymentStatus | string;
  transactionId?: string; tranId?: string; tran_id?: string; valId?: string; val_id?: string;
  createdAt?: string; paidAt?: string; verifiedAt?: string;
  [key: string]: unknown;
}

export interface Testimonial {
  id?: string; _id?: string; name?: string; customerName?: string;
  rating?: number; comment?: string; message?: string; text?: string;
  image?: string; customerImage?: string | null; packageTitle?: string; eventType?: string;
  [key: string]: unknown;
}

export interface AppNotification {
  id?: string; _id?: string; title?: string; message?: string;
  type?: string; isRead?: boolean; read?: boolean; link?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface Paginated<T> { items: T[]; total: number; totalPages: number; page: number; limit?: number; }

export interface Stats {
  totalBookings?: number; pendingBookings?: number; confirmedBookings?: number;
  completedBookings?: number; cancelledBookings?: number;
  totalSpent?: number; totalRevenue?: number; revenue?: number;
  revenueReceived?: number; awaitingPayment?: number; pendingPayment?: number;
  totalPackages?: number; totalCustomers?: number; totalManagers?: number;
  totalUsers?: number; totalTransactions?: number; wishlistCount?: number;
  monthlyRevenue?: { month: string | number; label?: string; revenue: number; bookings?: number; transactions?: number }[];
  bookingsByStatus?: { status: string; count: number }[] | Record<string, number>;
  statusDistribution?: { status: string; count: number }[];
  statusBreakdown?: { status: string; count: number }[];
  popularPackages?: { title?: string; name?: string; bookings?: number; count?: number; revenue?: number }[];
  recentBookings?: Booking[];
  [key: string]: unknown;
}

export interface ApiEnvelope<T> { success: boolean; data?: T; message?: string; }

// lib/types.ts

export type UserRole = "admin" | "seller" | "user";
export type SellerStatus = "pending" | "approved" | "rejected";

export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";
export type PaymentTransactionStatus = "pending" | "paid" | "failed" | "refunded";

export type SellerApplicationStatus = "pending" | "approved" | "rejected";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  sellerStatus?: SellerStatus;
  profileImage?: string;
}

// 1. users
export interface User {
  _id: string;
  name: string;
  email: string;
  password?: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  role: UserRole;
  sellerStatus?: SellerStatus;
  businessName?: string;
  businessDescription?: string;
  isBanned: boolean;
  wishlist: string[];
  createdAt: string;
  updatedAt: string;
}

// 2. categories
export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  listingCount?: number;
}

// 3. listings
export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  hasConfirmedOrders?: boolean;
  seller?: {
    _id?: string;
    name?: string;
    businessName?: string;
    profileImage?: string;
    image?: string;
  };
}

// 4. orders
export interface Order {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
}

// 5. payments
export interface Payment {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentTransactionStatus;
  gatewayResponse?: unknown;
  createdAt: string;
}

// 6. reviews
export interface Review {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  createdAt: string;
}

// 8. sellerApplications
export interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerApplicationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface PaginatedListingsResponse {
  listings: Listing[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CategoriesResponse {
  categories?: Category[];
  data?: Category[];
}
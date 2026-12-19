// lib/types.ts
export type UserRole = "admin" | "seller" | "user";
export type SellerStatus = "pending" | "approved" | "rejected";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  sellerStatus?: SellerStatus;
  profileImage?: string;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  category?: { name: string; slug?: string } | string;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  isFeatured?: boolean;
}
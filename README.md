# Bechedaw.com — Client (Frontend)

Community buy-and-sell marketplace for pre-owned goods built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **BetterAuth**.

## Purpose
Provides a responsive marketplace and role-based dashboards (**User**, **Seller**, **Admin**) where community members can browse moderated listings, search/filter by MongoDB query parameters, pay via Stripe, track orders, leave reviews on delivered orders, and use **Bechedaw Assistant** for grounded product discovery.

## Live URL
- Production Client: `https://your-client-domain.vercel.app`
- Backend API: `https://your-api-domain.example.com`

## Key Features
- Public marketplace: Home (Hero, Featured Listings, How It Works, Popular Categories, Why Choose Bechedaw.com, Testimonials), Browse Listings, Listing Details, Category pages, About Us, Contact, 404, and Unauthorized Access pages.
- Authentication & RBAC: BetterAuth session handling, route guarding via `proxy.ts` + layout/role checks, and post-login redirect preservation (`next`).
- Role Dashboards:
  - **User (`/dashboard/user`):** Overview stats, orders & receipt view, mark delivered, eligible/submitted reviews, Become a Seller application, profile management.
  - **Seller (`/dashboard/seller`):** Pending-status gate for unapproved sellers; approved seller overview, listings CRUD, sales fulfillment (shipped/delivered), purchases, profile management.
  - **Admin (`/dashboard/admin`):** Aggregation analytics, user/seller/listing/category/order/transaction/review management.
- **Bechedaw Assistant:** Conversational AI chat routed through the backend with loading states and error handling.

## Test Credentials (Replace Before Final Submission)
| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| Admin | `admin@bechedaw.com` | `ChangeMe123!` | Full platform moderation & analytics |
| Seller | `seller@bechedaw.com` | `ChangeMe123!` | `role: "seller"`, `sellerStatus: "approved"` |
| User (Buyer) | `buyer@bechedaw.com` | `ChangeMe123!` | `role: "user"` |

## Environment Variables (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_SECRET=replace-with-strong-secret
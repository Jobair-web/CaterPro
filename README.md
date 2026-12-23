# CaterPro — Client

**CaterPro** is a catering service management platform where customers explore catering packages with fixed price-per-person and full menus, submit booking requests, track event progress, and **pay in full only after the catering service is completed** (SSLCommerz). Catering managers manage packages, bookings, events and payments. Admins manage the whole platform.

This repository contains the **client (frontend)** of CaterPro. The backend API lives in the [CaterPro Server repository](https://github.com/Jobair-web/CaterproServer).

## 🔗 Live Links

| | Link |
|---|---|
| **Live Site (Client)** | https://cater-pro-w8mi.vercel.app |
| **Live Server (API)** | https://caterpro-server-cm8s.onrender.com |
| **Client Repository** | https://github.com/Jobair-web/CaterPro |
| **Server Repository** | https://github.com/Jobair-web/CaterproServer |

> Note: The server runs on Render's free tier, so the first request after inactivity may take ~50 seconds to wake up.

## 👥 Test Accounts

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@caterpro.com` | `Admin@12345` |
| **Manager** | `manager@caterpro.com` | `Manager@12345` |
| **Customer** | `customer@caterpro.com` | `Customer@12345` |

All three roles sign in from the same Login page and are redirected to their own dashboard based on their database role. Google sign-in is also supported; new registrations always start as **Customer**.

## ✨ Key Features

- **Authentication & RBAC** — BetterAuth with email/password + Google OAuth (MongoDB adapter) and the JWT plugin (JWKS). The client sends the JWT as `Authorization: Bearer`; the Express server verifies signature, issuer, audience and expiry via JWKS, then enforces role, ownership and active-account checks. Self-registered users can never assign themselves Manager/Admin roles.
- **Server-side package discovery** — search, category filter, price range, sorting (price low→high, high→low, newest) and pagination all run on the server via `GET /api/packages`, synced with the URL. Menu items live inside each package (no separate menu page).
- **Booking lifecycle** — Pending → Confirmed/Rejected (manager) or Cancelled (customer), then Confirmed → Preparation → In Progress → Completed, in strict order with no skipping. Totals are always computed on the server; client-sent price/total/status values are ignored.
- **Pay after completion** — no quotation, negotiation, advance or partial payment. SSLCommerz payment unlocks only when a booking is **Completed**; completed-but-unpaid bookings are labelled **Awaiting Payment**.
- **Role dashboards with analytics** — customer, manager and admin dashboards powered by MongoDB aggregation pipelines and visualised with Recharts (monthly revenue, booking status distribution, most booked packages, awaiting-payment totals).
- **AI Catering Assistant** — Gemini-powered chat grounded only in real published packages and categories from the database: exact prices, minimum guests and budget calculations. It never invents prices or availability, and the API key stays on the server.
- **Optional features (all implemented)** — PDF quotation/receipt download (jsPDF), email notifications, persistent wishlist, manager event calendar, and in-app notifications with toasts.
- **Polished UI** — unique identity in deep forest green, brass and ivory (Instrument Serif + Inter), a printed-menu-card hero with a live guest price calculator, skeleton loaders, empty states, confirmation dialogs, custom 404/403/error pages, and fully responsive layouts.

## 🛠️ Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS, Framer Motion
- **Auth:** BetterAuth (email/password, Google OAuth, JWT/JWKS)
- **Data & Forms:** React Hook Form + Zod validation
- **Charts:** Recharts
- **Icons & Toasts:** Lucide React, Sonner
- **PDF:** jsPDF

**Main npm packages:** `next`, `react`, `typescript`, `tailwindcss`, `better-auth`, `mongodb`, `framer-motion`, `recharts`, `lucide-react`, `react-hook-form`, `@hookform/resolvers`, `zod`, `sonner`, `jspdf`, `clsx`, `tailwind-merge`

## 🚀 Getting Started (Local)

Prerequisites: Node.js 20+, a MongoDB database (local or MongoDB Atlas), and the [CaterPro server](https://github.com/Jobair-web/CaterproServer) running.

```bash
# 1) Clone and install
git clone https://github.com/Jobair-web/CaterPro.git
cd CaterPro
npm install

# 2) Configure environment
cp .env.example .env   # fill in the values below

# 3) Run the dev server
npm run dev            # http://localhost:3000
```

### Environment Variables (`.env`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_SECRET=<a-long-random-secret-at-least-32-characters>
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/caterpro?retryWrites=true&w=majority
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

- `MONGODB_URI` must point to the **same database** as the server.
- Google keys are optional for local runs — without them only Google sign-in is unavailable.
- Never commit a real `.env` file; it is gitignored. Only `.env.example` (placeholders) is committed.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run typecheck` | TypeScript type checking |

## ☁️ Deployment

The client is deployed on **Vercel**:

1. Import this repository in Vercel (framework preset: Next.js, root directory: `./`).
2. Add the environment variables above, with production values:
   - `NEXT_PUBLIC_API_URL` → the Render server URL
   - `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` → the Vercel site URL
3. Deploy. After the first deploy, if the assigned Vercel URL differs from the values you set, update `NEXT_PUBLIC_APP_URL`/`BETTER_AUTH_URL` and redeploy, and set the same URL as `CLIENT_URL`/`CORS_ORIGINS` on the server.
4. In Google Cloud Console, add the site URL as an **Authorized JavaScript origin** and `<site-url>/api/auth/callback/google` as an **Authorized redirect URI**.

## 📁 Project Structure

```
src/
├── app/            # App Router pages (public, auth, customer/manager/admin dashboards)
├── components/     # Reusable UI components (dashboard shell, forms, AI chat, badges)
├── hooks/          # Data-fetching hooks
├── lib/            # Auth client/config, API client, normalization, utilities
└── types/          # Shared TypeScript types
```

## 🔒 Security Notes

- Role and active-status fields are never accepted from the client; they are controlled in the database and enforced on the server.
- All prices and totals shown during booking are confirmed by the server from the database.
- Payment can only be completed through a validated SSLCommerz callback — there is no manual "mark as paid" anywhere in the UI.

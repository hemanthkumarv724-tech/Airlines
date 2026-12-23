# SkyWings Global — Setup & Deployment Guide

**Company:** SkyWings Global  
**Founder & CEO:** VASANNAGARI HEMANTH KUMAR (`V. HEMANTH KUMAR`)  
**Tagline:** Your Journey Starts Here  
**Currency:** Indian Rupees (₹)

## 1. Local / Preview Architecture
- **Frontend:** React 19 + Vite + TypeScript + Tailwind CSS v4 (navy blue, white, and sky-blue palette with light & dark mode).
- **Backend:** Express API routes mounted in Vite dev (`vite.config.ts`) and standalone production (`server.ts`).
- **Demo Mode:** When external API keys are not set, the app runs safely with:
  - Demo airport/flight schedule dataset (including 7 Andhra Pradesh regional airports + major domestic & international hubs).
  - Sandbox checkout with explicit **Simulate Success**, **Simulate Failure**, and **Simulate Cancel** controls. No real charges are processed.
  - Real scannable QR codes (`qrcode`) and downloadable PDF e-tickets (`jspdf`).
  - In-memory backend ledger for bookings, search history, AI queries, and support messages.

## 2. Environment Variables
Copy `.env.example` to `.env` and fill in the services you want to enable:

| Variable | Purpose |
| --- | --- |
| `APP_URL` | Base URL for verification links and callbacks |
| `GEMINI_API_KEY` | Optional AI natural-language flight summaries (`POST /api/ai/search`, `/api/gemini/chat`) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | Backend PostgreSQL / Supabase connection |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Client Supabase Auth / read access |
| `FLIGHT_API_KEY`, `FLIGHT_API_SECRET` | Live GDS / flight inventory feed (e.g. Amadeus / Aviationstack) |
| `PAYMENT_GATEWAY_KEY`, `PAYMENT_GATEWAY_SECRET` | Live Razorpay / Cashfree payment gateway |
| `PAYMENT_WEBHOOK_SECRET` | HMAC-SHA256 verification secret for `POST /api/payments/webhook` |
| `MAP_API_KEY` | Optional interactive tile map provider |
| `EMAIL_API_KEY` | Optional transactional email provider for e-ticket delivery |

## 3. Supabase / PostgreSQL Database Migration
1. Create a Supabase project (or PostgreSQL database).
2. Run `/supabase/migrations/001_skywings_schema.sql` followed by `/supabase/migrations/002_smart_destinations_global_airports.sql`.
3. `001` creates 14 core tables and seeds `company_profile` with `founder_name` / `ceo_name`: `VASANNAGARI HEMANTH KUMAR` (`V. HEMANTH KUMAR`).
4. `002` adds `countries`, `cities`, `languages` (seeded with 20 destination languages), `destinations`, `destination_images`, `destination_languages`, `flight_offers`, `user_preferences`, and extends `airports` with OurAirports columns and indexes.
5. Enable Email + Google Auth providers in Supabase Auth if moving beyond Demo Account Mode.

### Importing Worldwide Airports (OurAirports Open Data)
1. Download `airports.csv` from OurAirports (public domain).
2. Convert and normalize into JSON:
   ```bash
   npx tsx scripts/import-ourairports.ts --csv ./airports.csv --out ./tmp/ourairports-normalized.json
   ```
3. Paste batches of up to 500 records into **Admin Portal → Airports → Import OurAirports Data (JSON)** (or call `POST /api/admin/airports/import` with `x-admin-role: admin`), or load directly into Supabase PostgreSQL.

### Destination & Cabin WebP Media
- Compressed responsive WebP assets (1280px full + 640px `-sm.webp` thumbnails) live under `src/assets/images/webp/` and are mapped via `src/utils/destinationImages.ts` with zero runtime external hotlinks.
- Metadata, attractions, suggested languages, timezones, and image attributions live in `src/data/destinationMetadata.ts` (server-safe, no binary imports) and can be updated from **Admin Portal → Destinations**.

## 4. Payment Gateway (Razorpay / Cashfree) & Webhooks
- **Sandbox Mode:** Active whenever `PAYMENT_GATEWAY_KEY` and `PAYMENT_GATEWAY_SECRET` are unset.
  - UPI QR encodes a valid `upi://pay` URI pointing to `skywings.sandbox@upi` (do not transfer real money).
  - Card numbers, expiry dates, and CVVs are never persisted or transmitted to the backend.
- **Production Mode:** Set `PAYMENT_GATEWAY_KEY`, `PAYMENT_GATEWAY_SECRET`, and `PAYMENT_WEBHOOK_SECRET`. Configure your gateway webhook to send `POST /api/payments/webhook` with the `x-webhook-signature` HMAC-SHA256 header.

## 5. Production Readiness Checklist
- [ ] Replace in-memory `serverLedger` with Supabase PostgreSQL queries using `001_skywings_schema.sql`.
- [ ] Replace demo `AuthContext` login/register with Supabase Auth JWT verification and server-side RBAC for `/api/admin/*`.
- [ ] Wire live flight search & booking fulfillment via `FLIGHT_API_KEY` (Amadeus / Duffel / Aviationstack).
- [ ] Wire live Razorpay/Cashfree order creation & signature verification.
- [ ] Connect `EMAIL_API_KEY` (Resend / SendGrid / SES) to dispatch PDF e-tickets and password reset emails.

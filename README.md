# KisanSetu (किसानसेतू)

A full-stack, bilingual (**English / मराठी**) agricultural **APMC market price discovery & farmer-to-buyer linkage** web application for **Maharashtra** (16 crops, 14 APMC markets, all 36 districts).

## Features
- **Sunlit, farmer-friendly theme** built for high legibility on phones and desktops (warm cream canvas, deep field green, golden harvest amber accents, tabular numerals, `Plus Jakarta Sans` + `Inter` + `Noto Sans Devanagari`).
- **Complete bilingual toggle (`EN` / `मराठी`)** across navigation, labels, crop names, market names, and all 36 Maharashtra districts.
- **Public market intelligence pages:**
  - `/` — Landing page with live 30-day market snapshot, overview metrics, 4-step workflow, and honest data principles.
  - `/prices` — Compare APMC modal rates, day ranges, `Best price` highlights, and `₹/quintal` vs `₹/kg` toggle.
  - `/trends` — Searchable crop list, interactive Recharts area chart (`7D`–`All`), market filter, summary stats, honest empty states (e.g., Ragi), and Top Movers (`Rising` / `Falling`).
  - `/arrivals` — Separate volume tracking (`quintal` / `tonne`) with clear price-vs-arrival notice, crop bars, market breakdown, and daily arrivals chart.
  - `/market-info` — Searchable directory of 16 crops and 14 Maharashtra APMCs.
- **Full-stack authentication & role dashboards (`/login`, `/register`, `/dashboard`):**
  - Built-in **SQLite (`node:sqlite`)** database with deterministic seed data (**11,300+ price records**, **2,635 arrival records**, sample listings, requirements, and inquiries).
  - Secure `scrypt` password hashing + DB-backed `HttpOnly` session cookies.
  - **Farmer Dashboard** — Crop listings CRUD, browse open buyer requirements, send/respond to offers, update profile.
  - **Buyer / Trader Dashboard** — Procurement requirements CRUD, browse active farmer lots, send/respond to offers, update business profile.
  - **Admin Desk** — Upsert verified mandi prices & arrival records (updates public pages immediately), inspect recent entries, and verify users.

## Quick Start

```bash
cd kisan-setu
npm install
npm run build
npm start
```

Open `http://localhost:4000` (or run `npm run dev` for hot-reloading frontend on `:5173` proxied to API on `:4000`).

## Demo Accounts (one-click fill on `/login`)
| Role | Mobile Number | Password |
| :--- | :--- | :--- |
| Farmer | `9876543210` | `Farmer123` |
| Buyer / Trader | `9876543211` | `Buyer123` |
| Admin | `9876543212` | `Admin123` |

## Note on Rollup WASM
`package.json` includes an `overrides` entry using `@rollup/wasm-node` to avoid Windows Smart App Control blocking unsigned native `.node` binaries during `vite build`.

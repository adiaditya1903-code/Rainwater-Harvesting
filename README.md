# RainWise – Rainwater Harvesting Feasibility & Awareness Tool

A full-stack environmental technology web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL + Auth + RLS)**, **Recharts**, **Leaflet / OpenStreetMap**, **React Hook Form + Zod**, and **jsPDF**.

> **Disclaimer:** All calculations and feasibility ratings produced by RainWise are preliminary educational and planning estimates—not professional civil engineering, hydrogeological, or potable water safety approvals.

---

## Features

- **Landing Page (`/`)**: Project overview, hero section, working-process diagram, benefits, clearly labeled sample/reference benchmark stats, and CTAs.
- **Dashboard (`/dashboard`)**: Live KPIs from your latest calculation (never fabricates fake user measurements), monthly rainfall & harvesting charts, location metadata, and recent calculations.
- **Rainwater Calculator (`/calculator`)**:
  - City search, selector, and interactive **Leaflet + OpenStreetMap** coordinate picker
  - Roof surface presets (`Concrete`, `Metal`, `Tile`, `Other`) with configurable runoff coefficients
  - Supports reference historical datasets, manual annual rainfall, or manual 12-month entry
  - Optional daily water demand & separate first-flush diversion (prevents double-counting with `C`)
  - Validated client-side and server-side via **React Hook Form + Zod**
- **Rainfall Analysis (`/rainfall`)**: Annual, monthly, seasonal breakdown, and multi-year comparison overlay with explicit source labels (`Verified Historical`, `User-Entered`, `Sample Demo`, `Forecast`).
- **Feasibility Analysis (`/feasibility`)**: Transparent weighted criteria index across rainfall availability, catchment scale, assumed runoff coefficient, and demand coverage, plus preliminary structure guidance.
- **Storage Calculator (`/storage`)**: Computes capacity (`1 m³ = 1,000 L`) for:
  - Rectangular Tank (`L × W × H`)
  - Cylindrical Tank (`π × r² × h`)
  - Farm Pond (trapezoidal average-area approximation)
  - Groundwater Recharge Pit (with filter media porosity factor)
- **Awareness Guide (`/awareness`)**: 6-stage rooftop harvesting diagram, first-flush, filtration, safe storage, groundwater recharge, maintenance, water quality, and FAQ accordion.
- **Calculation History (`/history`)**: View, load to dashboard, re-export PDF, clear all, or delete previous runs stored directly in your browser (no sign-in or account required).
- **PDF Report Export**: Generates a structured preliminary engineering report with summary KPIs, input table, formula breakdown, vector monthly bar chart, storage comparison, and disclaimer.
- **About Project (`/about`)**: Problem statement, objectives, methodology, tech stack, and editable academic team placeholders.

---

## Core Formula

$$Q = A \times R \times C$$

Where:
- **Q** = Harvestable rainwater in litres
- **A** = Roof / catchment area in m²
- **R** = Rainfall in mm
- **C** = Runoff coefficient (planning assumption)

Because **1 mm of rainfall on 1 m² equals 1 litre**, the example `100 m² × 800 mm × 0.80` equals **`64,000 litres/year`**.

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
RainWise works immediately out of the box with no login required—all calculations and saved history persist directly in browser `localStorage`.

Copy `.env.example` to `.env.local` if you want to connect optional backend database storage:
```bash
cp .env.example .env.local
```
Optional Supabase variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(server-only; never expose in client code)*

### 3. Run Supabase SQL Migrations
In your Supabase Dashboard → **SQL Editor**, execute in order:
1. `supabase/migrations/0001_initial_schema.sql` (creates `profiles`, `locations`, `rainfall_records`, `calculations`, `storage_designs`, indexes, and Row Level Security policies)
2. `supabase/migrations/0002_seed_rainfall.sql` (seeds sample reference locations & historical monthly normals)

### 4. Run Tests & Development Server
```bash
npm test          # Unit tests (formula, storage, feasibility, Zod validation)
npm run typecheck # TypeScript verification
npm run dev       # Start dev server at http://localhost:3000
```

---

## Integrations Requiring External Credentials

| Integration | Status in Base Repo | How to Enable |
| --- | --- | --- |
| **Supabase PostgreSQL + Auth + RLS** | Schema, migrations, API routes & UI ready | Set `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` and run SQL migrations |
| **Live IMD / KSNDMC Rainfall API** | Bundled reference climatology normals + manual entry active | Connect an authorized station API via `RAINFALL_API_BASE_URL` / `RAINFALL_API_KEY` or import official CSVs into `rainfall_records` |
| **Vercel Deployment** | Ready (`next.config.ts`) | Connect repository to Vercel and set env variables in Project Settings |

---

## API Endpoints

- `GET /api/rainfall/lookup?q=<city>` or `?lat=<lat>&lng=<lng>` — Search cities or match nearest station
- `GET /api/rainfall/data?city=<city>` or `?id=<id>` — Retrieve reference rainfall datasets & seasonal breakdown
- `POST /api/calculations/compute` — Server-side validated rainwater harvesting & feasibility calculation
- `GET /api/calculations` / `POST /api/calculations` — List / save authenticated user calculations (Supabase RLS)
- `GET /api/calculations/[id]` / `DELETE /api/calculations/[id]` — Fetch / delete user-owned calculation
- `POST /api/storage/compute` — Server-side validated tank/pond/recharge pit capacity calculation
- `POST /api/storage` — Save authenticated storage design to Supabase
- `POST /api/reports/export` — Server-validated report data preparation

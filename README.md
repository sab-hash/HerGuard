# HerConnect

**Support. Safety. Opportunities.**

HerConnect is a multilingual (English and Amharic), privacy-conscious web platform built for the **BRUH-ENAT Women’s Tech Hackathon 2026** to connect women in Ethiopia with GBV support services, private personal documentation tools, emotional resources, and financial/career opportunities.

> **Important Prototype & Safety Disclaimer:**  
> HerConnect is a hackathon prototype and is **not** a fully audited, production-ready survivor support service. The application does **not** guarantee anonymity or absolute confidentiality. All development and demonstration records use strictly fictional data.

---

## Repository Structure

```text
herconnect/
├── frontend/        # Next.js (App Router) + React + TypeScript + Tailwind CSS
├── backend/         # Go + Gin REST API
├── database/        # Supabase PostgreSQL migrations & fictional seed data
└── docs/            # API contract and database schema documentation
```

---

## Prerequisites

- **Node.js** 20+ and **npm**
- **Go** 1.22+
- **Supabase** project (PostgreSQL + Supabase Auth + private Storage bucket `incident-attachments`)

---

## Setup & Run Instructions

### 1. Database Setup (Supabase PostgreSQL)
1. Open the Supabase SQL Editor (or connect via `psql`).
2. Run `database/migrations/0001_init_schema.sql`.
3. Run `database/migrations/0002_rls_policies.sql`.
4. Run `database/seed.sql` to load fictional demonstration organizations, opportunities, and emotional resources.
5. In Supabase Storage, create a **private** bucket named `incident-attachments`.

### 2. Backend Setup (Go + Gin)
```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL, SUPABASE_URL, SUPABASE_JWT_SECRET, and SUPABASE_SERVICE_ROLE_KEY
go mod tidy
go run ./cmd/api
```
The API listens on `http://localhost:8080` by default (`GET /api/v1/health`).

### 3. Frontend Setup (Next.js + TypeScript)
```bash
cd frontend
cp .env.local.example .env.local
# Edit .env.local with NEXT_PUBLIC_API_BASE_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev
```
The web app runs on `http://localhost:3000`.

# Infovance Technology – Student Dashboard (Frontend Demo)

Next.js 16 (App Router) + TypeScript + Tailwind CSS + Lucide + React Hook Form/Zod + Zustand.

> **All data and actions are local demo functionality. No backend API, payment gateway or email service is integrated.**

## Setup

```bash
npm install
npm run dev     # http://localhost:3000
```

Demo login: `rahulsharma@example.com` / `Demo@1234` (demo OTP: `123456`).

## Structure

- `app/(auth)` – login, register, verify-otp, forgot-password, reset-password (demo auth)
- `app/dashboard` – Overview, My Internship, Tasks, Documents, Payments, My Profile, Domains
- `app/verify` – public demo certificate verification page
- `data/` – single source of truth for all mock data
- `types/` – entity interfaces
- `store/demo-store.ts` – Zustand mock-data service (session storage)
- `lib/selectors.ts` – derived progress, eligibility, timeline, activity
- `hooks/` – `use-dashboard`, `use-internship`, `use-tasks`, `use-payments`, `use-profile`

Use **Reset demo data** in the dashboard banner to restore the seed state.

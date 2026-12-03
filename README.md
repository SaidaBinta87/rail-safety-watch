# Rail Safety Watch — রেল সেফটি ওয়াচ

A free, public, mobile-first web app for crowdsourced reporting of **stone-throwing
attacks on trains** along the **Dhaka–Cox's Bazar** railway route (concentrated
around the Dohazari area). Approved reports appear on a public heatmap and feed a
statistics dashboard that turns scattered complaints into one undeniable dataset.

Built to the [Rail Safety Watch Build Specification](../Rail-Safety-Watch-Build-Spec.docx).

> **Two rules override everything:** (1) reporter identity is **never** exposed
> publicly, and (2) every submission is **moderated** before it appears on the map.
> Both are enforced at the database layer (Row Level Security + a column-safe view),
> not just the UI.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase (Postgres + PostGIS) with Row Level Security |
| Map | React-Leaflet + OpenStreetMap |
| Heatmap | leaflet.heat |
| Charts | Recharts |
| Image storage | Supabase Storage (client-compressed) |
| QR codes | qrcode |
| Hosting | Vercel (free tier) |

Bangla-first UI with an English toggle. Runs at **$0/month** on free tiers.

---

## Features

- **Anonymous incident reporting** — no login, optimized for cheap Android phones.
- **Auto GPS capture** with a manual draggable map-pin fallback.
- **Public heatmap** of approved incidents, toggleable between heat view and markers.
- **Statistics dashboard** — incidents per week, by hour of day, and top hotspots.
- **Moderation queue** so spam and poisoned data never reach the public map.
- **Printable QR poster** linking straight to the report form, for station display.
- **Full Bangla UI** with English toggle (persisted).

---

## Project structure

```
rail-safety-watch/
├── app/
│   ├── page.tsx                # Public heatmap (landing)
│   ├── report/page.tsx         # Report form (Bangla, no login)
│   ├── stats/page.tsx          # Statistics dashboard
│   ├── admin/page.tsx          # Password-gated moderation queue
│   ├── poster/page.tsx         # Printable QR poster generator
│   ├── layout.tsx              # Root layout, fonts, language provider
│   ├── globals.css             # Tailwind + base styles
│   └── api/
│       ├── incidents/route.ts  # GET approved (public view), POST new
│       └── admin/route.ts      # Auth-gated GET pending / PATCH status
├── components/                 # Map, ReportForm, SeverityButtons, charts, etc.
├── lib/
│   ├── supabase.ts             # Browser client (anon key)
│   ├── supabaseAdmin.ts        # Server client (service role, server-only)
│   ├── i18n.ts                 # Bangla + English strings
│   ├── types.ts                # Shared types
│   └── server/                 # auth + validation (server-only)
├── supabase/schema.sql         # DB schema, view, RLS, storage
├── public/                     # manifest, icon
└── .claude/settings.local.json # Pre-approved Claude Code permissions
```

---

## Setup

### 1. Install

```bash
npm install
```

### 2. Create the Supabase project & run the schema

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run the entire [`supabase/schema.sql`](supabase/schema.sql).
   It enables PostGIS, creates the `incidents` table + geo/time indexes, locks it
   down with Row Level Security, creates the column-safe `incidents_public` view,
   and provisions the public `incident-photos` storage bucket.

### 3. Environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

| Variable | Where to find it | Exposed to browser? |
|----------|------------------|---------------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | ✅ yes (safe) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API | ✅ yes (safe) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API | ❌ **server only** |
| `ADMIN_PASSWORD` | You choose a strong password | ❌ **server only** |
| `IP_HASH_SALT` | A long random string | ❌ **server only** |

> The service-role key and admin password appear **only** in server code (API
> routes, `lib/supabaseAdmin.ts`). They are never bundled into client code.
> A build-time check confirms they are absent from `.next/static`.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## How moderation works

1. A reporter submits via `/report` → `POST /api/incidents` inserts a row with
   `status = 'pending'` (forced server-side).
2. The moderator logs in at `/admin` with `ADMIN_PASSWORD`. The server verifies it
   and sets a signed, httpOnly session cookie — the browser never holds the raw
   password or the service-role key.
3. The moderator **Approves** (`status → approved`) or **Marks spam**
   (`status → spam`).
4. Only `approved` rows are readable publicly, and only through the
   `incidents_public` view — so `reporter_contact` and `source_ip_hash` can never
   leak to the map or stats.

### Abuse protection

- **Rate limit:** max 5 submissions per IP per hour (the IP is HMAC-hashed with
  `IP_HASH_SALT`; only the hash is stored, in `source_ip_hash`).
- **Validation:** rejects future dates, coordinates outside Bangladesh's bounding
  box, and invalid severity values; free text is stripped and length-capped.

---

## Deploy to Vercel

1. Push the repo to GitHub.
2. Import it at [vercel.com](https://vercel.com) (free Hobby plan).
3. Add all five environment variables in **Project Settings → Environment Variables**.
4. Deploy — Vercel gives a free `*.vercel.app` URL with automatic HTTPS.
5. Open `/poster`, print it, and display the QR code at stations. It points at your
   live `/report` URL.

> **Keep-alive:** Supabase pauses free projects after 7 days without activity.
> `vercel.json` defines a daily Vercel Cron job that calls `GET /api/incidents`
> (one small read of the public view), which keeps the project active.

### Final verification checklist

- [ ] A report submitted from a phone appears in `/admin` as pending.
- [ ] Approving it shows it on the public map; marking spam hides it.
- [ ] The public map/stats network responses never contain `reporter_contact`.
- [ ] Rate-limiting blocks rapid repeat submissions from one IP.
- [ ] The whole report flow works in Bangla, on mobile, in under 30 seconds.
- [ ] The service-role key is absent from all client-side bundles.

---

## A note on dependency versions

The spec pins **Next.js 14 (App Router)**, so this project uses the latest patched
release of the 14.2.x line (`14.2.35`). `npm audit` still flags a few advisories
that are only fully resolved by upgrading to Next.js 16 (a breaking change); they
concern features this app does not use (Pages-Router i18n middleware, remote image
optimization, RSC cache poisoning behind a CDN). Upgrade to Next 16 later if you
want a fully clean audit and are prepared to test the breaking changes.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint |

# Altamash Udas (التماش اداس)

Urdu poetry & books website with a private admin dashboard. Built for **Cloudflare Pages + D1 + R2**.

## Features
- Impactful Urdu-first landing page (RTL, Noto Nastaliq Urdu)
- Hero section with rotating poetry verses (animated "Aaj ka Sher")
- Poetry collection section
- PDF books library (read/download)
- App download section (PWA install prompt + configurable download link)
- Private admin dashboard (`/admin`) protected by password
- Admin can add/edit/delete poetry, upload/manage books, and update site settings
- PWA-ready (`manifest.webmanifest` + service worker)

## Tech
- Frontend: Vite + React
- Backend: Cloudflare Pages Functions (`functions/api/*`)
- Database: Cloudflare D1 (`DB` binding)
- File storage: Cloudflare R2 (`BOOKS_BUCKET` binding) for PDF uploads

## 1) Install
```bash
npm install
```

## 2) Configure Cloudflare
Login:
```bash
npx wrangler login
```

Create D1 database:
```bash
npx wrangler d1 create altamash-udas-db
```
Copy the returned `database_id` into `wrangler.toml` (`database_id = "..."`).

Create R2 bucket (for PDF uploads):
```bash
npx wrangler r2 bucket create altamash-udas-books
```

## 3) Apply database schema
Local:
```bash
npm run db:migrate
```

Remote (production):
```bash
npm run db:migrate:remote
```

## 4) Set secrets (admin access)
For local dev, copy `.dev.vars.example` to `.dev.vars` and set your values:
```env
ADMIN_PASSWORD=your-strong-password
AUTH_SECRET=a-long-random-secret
```

For production (Cloudflare Pages):
```bash
npx wrangler pages secret put ADMIN_PASSWORD --project-name altamash-udas
npx wrangler pages secret put AUTH_SECRET --project-name altamash-udas
```

## 5) Run locally
Option A (frontend only, no API):
```bash
npm run dev
```

Option B (recommended, with Pages Functions + D1/R2 local bindings):
```bash
npm run build
npx wrangler pages dev dist --d1=DB --r2=BOOKS_BUCKET
```
Then open the shown local URL. (For live frontend changes, run `npm run build` again, or use a two-terminal workflow.)

## 6) Deploy to Cloudflare Pages
```bash
npm run deploy
```
Or connect the GitHub repo to Cloudflare Pages with:
- Build command: `npm run build`
- Build output directory: `dist`
- Add bindings in Pages project settings: D1 `DB`, R2 `BOOKS_BUCKET`
- Add secrets: `ADMIN_PASSWORD`, `AUTH_SECRET`

## Admin Dashboard
- URL: `/admin`
- Login with `ADMIN_PASSWORD`
- Manage: Ashaar (poetry), Books (PDFs), Site Settings (name/tagline/about/app link)

## Notes
- "Rozana ka Sher" on the home page rotates through poetry marked as **Featured** (all featured items rotate automatically with motion).
- PDF upload needs R2 binding. If R2 is not configured, you can still add books using an external PDF URL.
- The mobile "app" works as a PWA (installable from browser). You can also set a direct APK/store link from Admin > Settings.
- Default local admin password (from `.dev.vars`): `altamash123` — change it before deploying.

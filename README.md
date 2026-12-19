# Bragyst Next.js + MySQL

Full-stack **Next.js (JavaScript, App Router)** + **MySQL (`mysql2`)** rebuild of the Bragyst agency website, ready for **Hostinger Cloud Startup**.

## What's Included

- **Public marketing site** (`/` and all existing pages, keeping the original CSS, dark/light theme, animations, videos, showcase, portfolio previews, SEO swiper, and careers page)
- **Dynamic Blog** (`/blog` and `/blog/[slug]`) backed by MySQL (gracefully falls back to seed articles if MySQL isn't reachable)
- **Backend API routes** (raw parameterized SQL via singleton `mysql2` pool + `zod` validation + honeypot + rate limiting):
  - `POST /api/contact` — Contact page & free consultation modal enquiries
  - `POST /api/careers` — Careers job applications (with CV/portfolio URL)
  - `GET /api/blog` & `GET /api/blog/[slug]` — Published blog articles
- **Admin Dashboard** (`/admin`, protected by `bcryptjs` + HMAC-signed `HttpOnly` session cookies):
  - `/admin` — Overview stats & recent activity
  - `/admin/enquiries` — Search, filter, inspect, update status & internal notes, delete
  - `/admin/applications` — Search, filter, open CV link, update status & reviewer notes, delete
  - `/admin/blog` — Create, edit, Markdown preview, publish/draft, feature, delete posts

## Local Setup

1. Configure `.env.local` (already scaffolded; copy `.env.example` if needed):
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=bragyst_db
   SESSION_SECRET=a-long-random-secret-string
   ADMIN_NAME=Bragyst Admin
   ADMIN_EMAIL=admin@bragyst.com
   ADMIN_PASSWORD=ChangeMe123!
   ```
2. Create the tables and seed the admin account + 6 starter blog posts:
   ```bash
   npm run db:setup
   ```
   *(Alternatively, import `database/schema.sql` directly in phpMyAdmin.)*
3. Start dev server:
   ```bash
   npm run dev
   ```
   - Website: `http://localhost:3000`
   - Admin Panel: `http://localhost:3000/admin`

## Deploying on Hostinger Cloud Startup

1. Push `bragyst-next` to a **GitHub** (or GitLab) repository.
2. In **Hostinger hPanel → Databases → MySQL Databases**, create a database and user.
3. Import `database/schema.sql` via **phpMyAdmin** (or run `npm run db:setup` once with production env vars).
4. In **hPanel → Web Apps → Create site**, connect your repo and select **Next.js**:
   - Build command: `npm run build`
   - Start command: `npm run start`
5. Add environment variables in hPanel: `NEXT_PUBLIC_SITE_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SESSION_SECRET`.
6. Deploy — every push to your branch rebuilds automatically.

## Before Launch Notes

- Replace default `ADMIN_PASSWORD` and `SESSION_SECRET` with strong secrets in production.
- Compress `public/assets/videos/hero-advertising.mp4` (~23 MB → ~4–8 MB) for faster load times.
- Email notifications are intentionally deferred (forms save to MySQL now; you can add Nodemailer/Hostinger SMTP inside `/api/contact` and `/api/careers` later).


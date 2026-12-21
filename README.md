# STI Baliuag Main Library — Library System

A complete, real library system with two fully separated portals:

| Portal | URL | What it does |
|---|---|---|
| 🏠 Landing | `/` | Choose Student or Admin |
| 📚 **Student site** | `/student/` | Sign-in, home dashboard, catalog, book details, my books & reservations, profile with activity log |
| 🛡️ **Admin site** | `/admin/` | Staff sign-in, dashboard, borrowing & returns, activity logs, catalog management, users & fines, announcements |
| ⚙️ API | `/api/*` | Serverless backend (Vercel functions + database) |

Everything is **live and shared**: when the admin posts an announcement, every student
sees it; when a student borrows, renews, returns or reserves a book, the counters,
the admin tables and both activity logs update instantly.

## Features

**Student portal**
- Sign in, personalized home with *Currently Borrowed*, recommendations and announcements
- Full catalog with search, category/availability/year filters, sorting and pagination
- **Per-book copy counters** (`3 of 5 copies available`) everywhere
- Borrow now / join waitlist / confirm pickup, renew (1–7 days, max 3), request return
- My Books & Reservations: current loans, pending returns, reservation queue with status
- Profile dashboard with **real** stats (all-time borrows, active reservations, fine balance)
- **Full activity log** — every borrow, return, reservation, renewal, overdue flag and fine
- 🔔 Announcement bell fed by the admin panel

**Admin panel**
- Live dashboard (titles, copies, members, overdue, reservations pending)
- Borrowing & Returns: confirm reserves, pickups, returns, renew, send reminders
- **Activity logs** — every action from every student, searchable and filterable
- Catalog management: add / edit / delete / bulk-add with automatic copy counters
- Users & fines: notes, fines (₱20/day auto-charged on late returns), suspend, remove
- Announcements: post / edit / delete → instantly visible to all students
- Every admin action is logged too

## Local development

```bash
npm run dev          # → http://localhost:3000
```

No build step, no dependencies required (Node 18+). The local server serves the
static pages and the same `/api` functions Vercel will run, using a local JSON
database at `data/db.json` (auto-seeded, git-ignored).

Optional checks (dev server must be running):

```bash
node scripts/smoke-test.mjs         # loads every page in a headless DOM
node scripts/interaction-test.mjs   # clicks through real user flows
```

## Deploying to Vercel

1. Push this repository to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
   Vercel detects everything automatically (static pages + `api/` functions).
   No build command, output directory = leave defaults.
3. **Database (required for a real multi-user site):** the app reads these env vars
   and uses the Upstash Redis / Vercel KV REST API when present:
   - `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
     *(or the older `KV_REST_API_URL` + `KV_REST_API_TOKEN`)*

   Easiest path: Vercel Marketplace → **Upstash Redis** → Create (free tier) →
   the env vars are attached to your project automatically → **Redeploy**.

   Without them the site runs in **read-only demo mode**: browsing and
   sign-in work (sessions are signed cookies that need no database), but
   every change — borrowing, renewing, posting announcements — returns a
   clear "Not saved: … no writable database" error instead of silently
   pretending it worked. Connecting the database (step 3) turns the
   system fully live.
4. Optional env vars:
   - `LIBRARY_ADMIN_EMAIL` (default `library.admin@sti.edu.ph`)
   - `LIBRARY_ADMIN_PASSWORD` (default `admin123`)
   - `SESSION_SECRET` (signing key for login sessions; defaults to the
     admin password, then a built-in demo value — set your own random
     string in production)

Demo login credentials are provided separately by the developer — they are
intentionally not published in this repository.

## Project layout

```
index.html              landing page (portal chooser)
student/                📚 student site (own layout & navigation)
admin/                  🛡️ admin panel (own layout & navigation)
api/handler.js          ⚙️ the single serverless function (all /api/* routes)
server/                 API implementation
  router.js             internal router: path segments → handler
  _lib/                 storage adapter (cloud KV ⇄ local JSON), seed, helpers
  auth/ books/ announcements/ student/ admin/ profile.js
shared/api.js           browser client (fetch wrapper, guards, header UI)
assets/                 book covers + backgrounds
scripts/                local dev server + automated tests
vercel.json             legacy URL redirects (old .html paths → new pages)
```

> **Why one function?** Vercel's Hobby plan limits a deployment to 12 serverless
> functions, and Vercel's zero-config api router only matches *single*-segment
> paths against bracket-named files (a root `api/[...slug].js` never receives
> `/api/auth/login` — it 404s at the platform level). So `vercel.json` rewrites
> every `/api/*` request to one literal file, `api/handler.js`, forwarding the
> original path as `?path=…`; that function dispatches internally through
> `server/router.js`. Same URLs, same behaviour, one function, plenty of
> headroom to add endpoints later.

### Old links

The original flat files (`LIBRARYSYSTEM.html`, `Catalog.html`, `ADMINPANEL.html`,
`SIGN-IN.html`, …) are mapped to their new locations through `vercel.json`
rewrites, so existing bookmarks keep working.

## Data model (seeded demo)

- 20 titles with real copy counters (6 of them fully checked out)
- 6 demo students with loans, reservations, fines and notes
- 20+ activity-log entries, 3 announcements
- Automatic overdue detection flags loans the moment they pass their due date

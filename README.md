# Mukono Hostel Grid

A hostel-listing application for students in Mukono, Uganda. Students browse verified
listings, compare rent, distance and safety features, and register interest in a room;
hostel owners get a role-gated portal to manage their own listing.

Built with Next.js 15 (App Router), TypeScript, Tailwind CSS and Supabase (PostgreSQL).

## Screens

| Route | Purpose |
|---|---|
| `/home` | Public landing page. Search and filters, room listings rendered inside `Suspense` |
| `/hostel/[id]` | Listing detail: photos, price, distance, safety features, interest form |
| `/admin/login` | Role selection (hostel admin vs super admin) |
| `/admin/dashboard` | Single-hostel management: edit listing, photos, interest requests, subscription |
| `/admin/super` | Super-admin view across all hostels: create, edit, boost, delete, pipeline |
| `/admin/reports` | Student-submitted listing reports |

## Architecture

```
src/
  app/
    api/            route handlers (hostels, interests, reports)
    home/           public landing page + listing components
    hostel/[id]/    listing detail and interest form
    admin/          login, dashboard, super, reports
  lib/
    supabaseAdmin.ts    server-only Supabase client
    hostelData.ts       types, record normalisation, ranking
    adminAuth.ts        admin session helpers
    dashboardFormat.ts  date and image-file helpers used by the admin UI
    cloudinary.ts       unsigned Cloudinary upload
  components/ui/        shared presentation components
```

Server data flows through `src/app/api/*`. The route handlers read and write Supabase
through `supabaseAdmin.ts`, and normalise every row through `normalizeHostelRecord` so the
client always receives a fully-populated `HostelData` object rather than a partial row.

`hostelData.ts` also carries a small static seed array. `getAllHostels()` serves it as a
fallback when Supabase is not configured, so the UI renders without a database.

### Listing ranking

`sortHostelsByBoost` defines display order explicitly so it is testable rather than buried in
a component: boosted listings first, then by subscription state (`active` → `trial` →
`lapsed`), then nearest to campus, then name.

### Listing lifecycle

`pipeline_status` tracks an owner from `prospective` through `visited`, `photos_pending` and
`owner_contacted` to `ready_for_listing`, so onboarding progress is queryable rather than
tracked in someone's head.

## Getting started

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local     # then fill in the Supabase values
npm run dev
```

The site serves on <http://localhost:4028>.

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are required for live data. The service-role
key is server-side only and must never be exposed to the browser.

`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` are optional.
When absent, photo upload reports a configuration error and listing images can still be set as
URLs directly.

The `FIREBASE_*` variables are optional. When present, creating a listing that carries an
`adminEmail` also provisions a Firebase Auth user for that hostel owner. When absent,
`isFirebaseAdminConfigured()` returns false and the step is skipped rather than failing the
request.

Other scripts:

```bash
npm run build        # production build
npm run type-check   # tsc --noEmit
npm run lint         # eslint
npm test             # unit tests (vitest)
```

## API

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/hostels` | Public listings |
| `POST` | `/api/hostels` | Create a listing |
| `GET` | `/api/hostels/all` | All listings, including unlisted pipeline states |
| `GET` | `/api/hostels/[id]` | Single listing |
| `PATCH` | `/api/hostels/[id]` | Update a listing |
| `DELETE` | `/api/hostels/[id]` | Delete a listing |
| `POST` | `/api/hostels/[id]` | Assign a listing |
| `GET` | `/api/interests` | Interest requests, filterable by hostel and status |
| `POST` | `/api/interests` | Register interest |
| `PATCH` | `/api/interests/[id]` | Advance a request through its status |
| `POST` | `/api/reports` | Submit a listing report |

## Testing

Vitest covers the parts with real rules in them: record normalisation and defaults,
input-to-database mapping, ranking order, the admin session helpers, and the credential generators.

```bash
npm test
```

## Known limitations

Honest edge of the current state — each is a deliberate scope line, not an oversight:

- **Admin auth is client-side only.** `adminAuth.ts` stores `{ role, hostelId }` in
  `localStorage` and the admin pages gate on it, but the API routes do not yet verify a
  token. Anyone can `curl` a `PATCH`. Fixing this means signed cookies or a JWT verified in
  the route handlers.
- **The `edit` and `subscription` admin tabs render nothing.** Both tab buttons and the
  matching `activeTab` values exist and are wired, but only `overview`, `interests` and
  `photos` have a render block — so those two tabs fall through to an empty panel.
- **Generated admin passwords are weak.** `generatePassword()` is `mhg` plus four digits from
  `Math.random()`, i.e. 9,000 possibilities and not cryptographically secure.
- **Interest requests and reports** are held in in-memory module state when Supabase is not
  configured, so they do not survive a restart.
- **Photo upload uses an unsigned Cloudinary preset.** Convenient, but anyone holding the
  preset can upload into the account.
- Subscription and pipeline transitions are set manually by the super admin; there is no
  scheduler or billing integration.

## Licence

MIT — see [LICENSE](LICENSE).

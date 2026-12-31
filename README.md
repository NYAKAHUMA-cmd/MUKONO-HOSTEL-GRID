# Mukono Hostel Grid

[![CI](https://github.com/NYAKAHUMA-cmd/MUKONO-HOSTEL-GRID/actions/workflows/ci.yml/badge.svg)](https://github.com/NYAKAHUMA-cmd/MUKONO-HOSTEL-GRID/actions/workflows/ci.yml)

**Live demo: <https://mg-pied.vercel.app>** — admin accounts `super` / `super123` and
`hostel` / `hostel123` (also shown on the login screen). Data and photos are stored on Vercel Blob,
so anything you create persists.

A hostel-listing application for students in Mukono, Uganda. Students browse verified
listings, compare rent, distance and safety features, and register interest in a room;
hostel owners get a role-gated portal to manage their own listing.

Built with Next.js 15 (App Router), TypeScript, Tailwind CSS and Supabase (PostgreSQL).

## Screenshots

| Public listing page | Listing detail and interest form |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Listing](docs/screenshots/listing.png) |

| Admin sign-in | Hostel admin dashboard | Super admin |
|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) | ![Super admin](docs/screenshots/super-admin.png) |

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
    adminAuth.ts        client session cache helpers
    dataStore.ts        Blob-backed JSON documents
    hostelStore.ts      hostel reads and writes over that store
    recordStore.ts      interest and report reads and writes
    sessionToken.ts     HMAC signing and verification of session tokens
    adminPolicy.ts      pure authorisation rules
    adminUsers.ts       demo accounts with bcrypt digests
    requireAdmin.ts     route guards (requireAdmin, requireSuperAdmin)
    dashboardFormat.ts  date and image-file helpers used by the admin UI
    upload.ts           posts a photo to /api/uploads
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

`ADMIN_SESSION_SECRET` is required for admin sign-in — any long random string.

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are required for live data. The service-role
key is server-side only and must never be exposed to the browser.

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

## Auth model

Sign-in posts credentials to `POST /api/admin/session`, which verifies the password against a
bcrypt digest, then sets an HMAC-signed, `httpOnly`, `SameSite=Lax` cookie
(`mhg_admin_session`). The signature is verified on every protected request by `requireAdmin` /
`requireSuperAdmin`, and `AdminGuard` gates admin pages on the server session rather than on
stored client state.

Two demo accounts are built in: `super` / `super123` (super admin) and `hostel` / `hostel123`
(hostel admin, pick a hostel to manage). Admin accounts created in the super-admin portal are
stored as encrypted account documents in Vercel Blob, with bcrypt password hashes; without Blob
configuration they remain in memory until the server restarts. Newly created hostel admins are
pinned to their assigned hostel in the signed session.

The rules live in `src/lib/adminPolicy.ts` as pure functions and are unit-tested there — a hostel
admin is pinned to its own `hostelId` whatever the request says.

Scoping rules:

- Public: listing reads, registering interest, submitting a report.
- Any admin: interest reads and status changes. A hostel admin is *forced* to its own
  `hostelId` regardless of the query string.
- Super admin only: creating, assigning and anything cross-hostel.
- A hostel admin may only `PATCH`/`DELETE` the hostel in its own token.

Signing and expiry are covered by unit tests, including forged payloads, a flipped signature
byte, expired tokens, a wrong secret, and failing closed with no secret set.

## API

`A` = any admin, `S` = super admin, `-` = public.

| Method | Route | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/admin/session` | - | Sign in, sets the signed cookie |
| `GET` | `/api/admin/session` | A | Current session |
| `DELETE` | `/api/admin/session` | - | Sign out |
| `GET` | `/api/hostels` | - | Public listings |
| `POST` | `/api/hostels` | S | Create a listing |
| `GET` | `/api/hostels/all` | - | All listings, including unlisted pipeline states |
| `GET` | `/api/hostels/[id]` | - | Single listing |
| `PATCH` | `/api/hostels/[id]` | A | Update a listing |
| `DELETE` | `/api/hostels/[id]` | A | Delete a listing |
| `POST` | `/api/hostels/[id]` | S | Assign a listing |
| `GET` | `/api/interests` | A | Interest requests, scoped to the caller |
| `POST` | `/api/interests` | - | Register interest |
| `PATCH` | `/api/interests/[id]` | A | Advance a request through its status |
| `POST` | `/api/reports` | - | Submit a listing report |
| `GET` | `/api/reports` | - | List reports |
| `POST` | `/api/uploads` | A | Upload a photo, returns its URL |

## Testing

Vitest covers the parts with real rules in them: record normalisation and defaults,
input-to-database mapping, ranking order, the admin session helpers, and the credential generators.

```bash
npm test
```

## Where the data comes from

The eight seeded hostels are real: names, coordinates and walking distances were extracted from
OpenStreetMap for the area around the UCU main gate in Mukono, so each listing's map link resolves
to where the place actually is.

Prices are indicative, not scraped, and the phone numbers are placeholders. Photos are a mix of real
Mukono and UCU scenes (Wikimedia Commons, CC BY-SA 4.0) and representative hostel interiors.

Attribution: map data © OpenStreetMap contributors (ODbL); photos by Wikimedia Commons
contributors under CC BY-SA 4.0.

## Known limitations

Honest edge of the current state — each is a deliberate scope line, not an oversight:

- **Demo users are hard-coded.** The two sample accounts remain constants; there is no password
  reset or account editing/deletion workflow. Accounts created in the portal are stored in Blob,
  or in memory for local runs without Blob.
- **Interest requests, reports and created admin accounts** use in-memory storage when Blob is
  not configured, so they do not survive a restart.
- **Documents are append-only.** Each write adds a new timestamped blob and reads resolve the
  newest, which avoids the stale read an overwrite gives on the CDN. Old versions are not deleted,
  so storage grows with edit count — trivial here, but it needs a prune eventually.
- **Data is a single JSON document per collection on Vercel Blob.** Writes replace the whole
  document, so two admins saving at the same instant can lose one change (last write wins).
  Fine at this size; a table would fix it, and Supabase remains a supported path.
- **Uploads are capped at 5MB and JPG/PNG/WebP only**, enforced in the route as well as the UI.
- Subscription and pipeline transitions are set manually by the super admin; there is no
  scheduler or billing integration.

## Storage

Photos upload to Vercel Blob through `POST /api/uploads` (admin only, 5MB cap, JPG/PNG/WebP).
Listing, interest and report data live as JSON documents in the same store, so a deploy does not
wipe it. With no Blob store configured — a bare local clone — the app falls back to the in-repo
seed data and reports/uploads surface a configuration error.

Storage is provisioned by connecting a Blob store to the project in Vercel, which sets
`BLOB_STORE_ID`. There is no account to hold or key to leak: access uses the deployment's OIDC
identity.

## Further reading

`docs/DECISIONS.md` records why the notable choices here were made and what the alternatives
would have cost.

## Licence

MIT — see [LICENSE](LICENSE).

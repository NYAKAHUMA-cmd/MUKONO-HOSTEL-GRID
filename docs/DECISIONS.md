# Decisions

Short records of the choices in this codebase that had reasonable alternatives. Written so the
reasoning is inspectable rather than inferred from the diff.

## Data: Supabase over Firestore

The app started on Firestore and moved to Supabase. Firestore's client SDK made it easy to read
from components, which meant authorisation lived in the browser and the shape of a listing was
never enforced. Postgres gave typed columns, real migrations and a server-only client. The
migration is in `migrations/`.

## All writes go through route handlers

Even where Supabase could be called from the browser, writes go through `/api/*`. One place to
check a session, one place to validate, one place to normalise. The cost is an extra hop; the
benefit is that the authorisation boundary is not scattered.

## `normalizeHostelRecord` before the client

Rows arrive from Postgres with columns missing or wrongly typed (a price as a string, an
enum with an unknown value). Normalising at the boundary makes `HostelData` total, so components
never need optional chaining for data the UI always expects. Unknown enum values fall back and
photos are filtered to strings.

## Ranking as a named function

`sortHostelsByBoost` is deliberately not an inline `.sort()` in a component. Business order
(boost → subscription state → distance → name) is arguable, reviewable and testable once, instead
of being reimplemented slightly differently in three places. It copies the array so callers are
not surprised by mutation.

## Signed cookie over a JWT library

Sessions are an HMAC-signed payload in an `httpOnly`, `SameSite=Lax` cookie. A JWT would have
added a dependency and base64 header noise for the same guarantee at this size: the token is
opaque to the client and cannot be forged without the secret. `verifySessionToken` compares with
`timingSafeEqual`, rejects a token with no expiry, and fails closed when `ADMIN_SESSION_SECRET`
is unset.

## Authorisation as a pure policy

`adminPolicy.ts` holds the rules and `requireAdmin.ts` only reads the cookie. The rule that a
hostel admin is pinned to its own `hostelId` is then testable without a request, and route files
stay thin.

## Demo users hard-coded, created users hashed

The two demo accounts remain constants, while accounts created by the super-admin portal are
stored as encrypted documents with bcrypt password hashes. The login path uses the same bcrypt
comparison for both. Local runs without Blob use in-memory storage, so newly created accounts do
not survive a server restart.

## Image URLs, not blobs

Listings store URLs. Uploads go to Cloudinary through an unsigned preset from the browser, which
keeps binary handling out of the route handlers. The trade-off is that anyone holding the preset
can upload into the account.

## Interest requests scoped by session, not query string

`GET /api/interests` accepts a `hostel_id`, but for a hostel admin the session wins. Trusting the
query string alone would let one admin read another's enquiries by editing the URL.

## Client state kept, but not trusted

`localStorage` still caches the current role so the UI can render immediately, but `AdminGuard`
re-checks the server session on mount and redirects when it is gone. Client state is a cache, not
an authority.

## Seed data as a read *and* write fallback

With no Supabase credentials the app serves a seed array so the UI is explorable. Reads had
that fallback; writes did not, so POST/PATCH returned 500 on a fresh clone. Writes now mirror
the same path locally (`updateLocalHostel`, `removeLocalHostelData`), including a default image
when none is supplied. The cost is that local mutations live in memory and vanish on restart —
acceptable for a demo, and stated in the README.

## Firebase Admin imported lazily

`firebase-admin` pulls in `jose`, which ships as ESM; the serverless runtime cannot `require` it
and every route that imported the SDK at module scope returned 500 in production while working
locally. The env check now lives in `firebaseConfig.ts` with no SDK import, and the SDK is
`await import`ed only when credentials are actually present. A deployment with no Firebase
configured never loads it.

## Config files must be named `next.config.*`

The project shipped its Next config as `next-config.mjs`, which Next does not auto-load. Nothing
in it had ever applied: no image hosts, no image optimiser setting, no build flags. Renamed to
`next.config.mjs`. The lesson is the one this file keeps repeating — a setting that "exists" in
the repo is not a setting that runs.

## No hard-coded `outputFileTracingRoot`

It pointed at a Windows desktop path (`C:\Users\...`), which is fine locally and breaks Vercel's
post-build packaging with `Cannot find module 'next/dist/compiled/next-server/server.runtime.prod.js'`
even though the build itself succeeds. Removed, so tracing roots at the project.

## Remote images bypass the optimiser

`images.unoptimized` is on. Every listing image is already a sized CDN URL, and the serverless
optimiser cannot fetch `images.unsplash.com` — it answers `INVALID_IMAGE_OPTIMIZE_REQUEST` and
the image silently fails. `AppImage` already uses a plain `<img>` for external sources.

## Fixed-size logos

`<Image width={30} height={30} style={{ width: 'auto', height: 'auto' }}>` renders at the file's
intrinsic size, not the declared one. The top bar logo is a ~920px PNG, so the "bar" became 952px
tall and swallowed most of the viewport, hiding the tabs under it. Width and height are now set
explicitly on the three logo usages.

## Scroll padding under sticky chrome

Because the admin chrome is sticky, a control scrolled into view could land behind it and take no
clicks. `scroll-padding-top` is set globally, and smooth scrolling is disabled under
`prefers-reduced-motion` so scrolling settles predictably.

## Tabs are real tabs

The dashboard tab bar is `role="tablist"` with `role="tab"` and `aria-selected`, which makes the
control unambiguous for screen readers and for automation alike.

## The hero search actually filters

The search bar wrote `priceMax`, `selfContained` and `distanceMax` into the URL but nothing read
them, so "Search" only scrolled. The listings section now reads all three, shows a match count
with a clear-filters control, and has an explicit empty state. `Self-Contained` and the other
chips filter as links; the numeric ones had to be applied in code.

## Reports go through the API

`HostelReportForm` called a local `addReport` and never touched `/api/reports`, so a report lived
until reload. It now posts, surfaces the server error, and disables the button while in flight.

## Dead footer links point at /info

Six footer links were `href="#"`. They now target `/info`, a real page covering safety features,
pricing, listing a hostel, contact, privacy and terms — with anchors so each link lands on its
section.

## Storage on Vercel Blob, not a bucket of our own

Photos and data both live in Vercel Blob. Uploads go through `POST /api/uploads`, which validates
type and size and is admin-only. Data is one JSON document per collection.

Blob over Cloudinary because it is first-party: connecting a store sets `BLOB_STORE_ID` and the
deployment authenticates with its own OIDC identity, so there is no third-party account or
unsigned upload preset that anyone holding it could abuse. The cost is that whole-document writes
mean last-write-wins; a table would remove it, and the Supabase path already exists for that.

Global Config would have been a natural fit for the documents but `vercel storage connect` fails on
it ("Generating edge-config environment variables is not supported"), so Blob carries both jobs.

## Versioned documents instead of overwriting

The first cut overwrote one pathname per collection. Writing succeeded and the next read returned
the previous body for around five seconds: an overwritten URL is CDN-cached, and cache-busting
parameters only halved it. Reads were correct eventually but a reload after saving looked broken.

Writes now go to `state/hostels-<timestamp>.json` and a read lists the prefix and takes the newest,
so fresh content never sits behind a cached URL. Measured read-after-write went from ~5s to under
1s. The trade-off is unbounded versions; a prune is the obvious follow-up.

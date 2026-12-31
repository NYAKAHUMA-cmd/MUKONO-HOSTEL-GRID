# Interview prep — MLH technical interview

30 minutes, video + screen share, no coding. Two halves: a short personal/fit conversation and a
walkthrough of the code sample. They are scoring technical proficiency, learning potential,
communication, A/V setup and professionalism.

The walkthrough is the bulk of it. Everything below is `docs/`-level detail so you can rehearse
against the real files, not a summary of them.

---

## 1. Mechanics, do these first

- **Book immediately.** The link cannot be rescheduled and the email says "next few days".
- **Test the stack 24h ahead**: camera, mic, screen share, the room, the network. Record yourself
  once and watch it back.
- **Clean the desktop**: close Slack/WhatsApp, silence notifications, hide bookmarks, zoom the
  editor to ~16pt so text is readable on their side.
- **Keep the tab order fixed** before you join: live site, GitHub repo, `src/lib/sessionToken.ts`,
  `src/lib/adminPolicy.ts`, `docs/DECISIONS.md`.
- **Have a fallback**: `docs/screenshots/` if the network dies. Say so up front rather than
  fumbling.

## 2. The first two minutes — demo, then hand over

They explicitly say the demo should be short and the focus is *how it is built*. Do not tour every
screen.

1. `/home` — one sentence on the problem: students in Mukono search on foot or through brokers.
2. Apply one filter, open a listing — "names and coordinates come from OpenStreetMap".
3. Submit an interest request — "public, validated server-side".
4. Log in as `hostel`, edit house rules, save — "scoped to this hostel only".
5. Stop. "That's the surface. Happy to go wherever you want in the code."

That is ~100 seconds. **Do not** demo the super-admin delete path — it costs time and invites
questions about cascade deletes you do not need.

## 3. Your 60-second architecture answer

Have this ready verbatim, then let them steer:

> Next.js App Router, TypeScript, Supabase as the data path with a Blob-backed JSON fallback so a
> fresh clone runs without credentials. All writes go through route handlers so authorisation and
> validation sit in one place, and every row is normalised through `normalizeHostelRecord` before
> the client sees it. Sessions are HMAC-signed httpOnly cookies verified per route; the rules live
> in `adminPolicy.ts` as pure functions so they are testable. 56 tests, CI runs typecheck, lint,
> tests and build on every PR.

## 4. File map — what they will ask

Learn these cold. You will be asked at least four of them.

| File | What it does | The question behind the question |
|---|---|---|
| `src/lib/sessionToken.ts` | Signs and verifies the session token | Do you understand HMAC, expiry and fail-closed? |
| `src/lib/adminPolicy.ts` | Pure authorisation rules | Can you reason about scoping without a request? |
| `src/app/api/hostels/[id]/route.ts` | PATCH/DELETE with guard + Blob write | Where is authority checked relative to the write? |
| `src/lib/hostelData.ts` | Types, normalisation, ranking | Why normalise at the boundary; why is ranking a function? |
| `src/lib/dataStore.ts` | Append-only documents | Why versioned pathnames instead of overwrite? |
| `src/lib/adminUsers.ts` | Two seeded users, bcrypt digests | Why hashed and why hard-coded? |
| `src/components/AdminGuard.tsx` | Verifies server session on mount | Why is `localStorage` a cache, not authority? |
| `docs/DECISIONS.md` | Twelve ADRs | Have you thought about trade-offs? |

## 5. Model answers

Answer in four beats: **what it does → why that way → what the alternative cost → what you would
change.** Keep each under 45 seconds.

**"Walk me through `verifySessionToken`."**
> It splits payload and signature, recomputes the HMAC over the payload with the server secret and
> compares with `timingSafeEqual` so a byte-by-byte compare can't leak timing. Then it checks role,
> expiry and that a hostel admin actually carries a hostel id. Every failure returns null, and it
> returns null with no secret set, so it fails closed. A JWT library would do the same job with more
> dependency and base64 header noise.

**"Why signed cookie instead of JWT?"**
> Same guarantee with less surface at this size. A JWT invites people to read claims client-side and
> start trusting them; here the token is opaque and only the server verifies it.

**"Why is `adminPolicy.ts` separate?"**
> The rule "a hostel admin may only touch its own hostel" was untestable inside a route that also
> reads cookies. Now the route is a thin adapter and the policy is pure, so every branch is asserted
> — super admin, own hostel, other hostel, unscoped session, no session.

**"Why normalise in `normalizeHostelRecord`?"**
> Postgres hands back missing columns and strings where numbers belong. Normalising at the boundary
> keeps `HostelData` total, so components never optional-chain data the UI always renders. Unknown
> enum values fall back rather than rendering `undefined`.

**"Why is a listing's display order in code and not the query?"**
> Boosted first, then subscription state, then distance, then name — arguable business rules. As a
> named function they are reviewable and tested once instead of reimplemented slightly differently
> in three components. It copies the array so callers aren't surprised by mutation.

**"Why append-only documents and not a table?"**
> The first version overwrote one pathname and a reload right after saving served the *previous*
> body for about five seconds — the CDN caches an overwritten URL. New timestamped pathnames have no
> cached copy; read-after-write went under a second. The cost is unbounded versions, so a prune job
> is the follow-up, and a real table is the proper fix once two admins can save at once.

**"What is the weakest part of this?"**
> Authorisation is real but identity is not: two bcrypt-hashed demo users in a constant. No table, no
> signup, no reset, and every admin picks their own hostel from a dropdown instead of being tied to
> it by a record. That is the first thing I would rebuild.

**"What did deploying teach you?"**
> That a local build passing means little. The config file was named `next-config.mjs` so Next never
> loaded it — image hosts, build flags, none of it ever applied. Then `outputFileTracingRoot` pointed
> at a Windows path and broke Vercel's packaging. Deploying surfaced five defects dev never showed.

**"Why no rate limiting?"**
> Nothing stops repeat interest posts. With Supabase it's a policy or an edge middleware; here it
> would go in the route handler per IP.

## 6. Language basics — they may reach for these

You claimed TypeScript/JavaScript, SQL and Python as proficient. Be solid on:

- **TS**: `unknown` vs `any`, narrowing, why `Partial<T>` for a patch, discriminated unions.
- **JS**: event loop, `async/await` over callbacks, why `await` inside a loop is a smell.
- **React**: controlled inputs, why state is immutable, effects and cleanup, `useEffect` dependency
  arrays, when a client component is required.
- **Next**: route handlers vs server actions, `force-dynamic`, why `cookies()` is async in 15.
- **SQL**: inner vs left join, an index on `hostel_id` for the interests query, what a transaction
  buys you, why the service-role key is server-only.
- **Python**: list vs generator, `with` for files, why `dict.get` beats `[]`.

## 7. Traps

- **Do not overclaim.** "I haven't used X in production" is fine; inventing is not.
- **Do not credit AI defensively.** Say "I used AI for parts and here's how I validated it" — the
  email says that's expected.
- **Do not defend a weakness.** Agree, name the fix, move on. They score exactly this.
- **Do not ramble.** Four beats, then stop. Silence is fine.
- **Do not demo the delete path** unless asked.

## 8. Rehearsal, in order

1. Read `sessionToken.ts` and `adminPolicy.ts` line by line, out loud, twice.
2. Say the 60-second architecture answer until it needs no notes.
3. Answer all of section 5 cold, timed.
4. Run the demo three times against the live site, timed under two minutes.
5. Have someone interrupt you mid-answer and practise returning to the point.

## 9. Ask them at the end

- Which track the pod usually works closest to, and how project matching uses this interview.
- What separates a Fellow who does well from one who struggles.

## 10. Facts to have straight

- Live: <https://mg-pied.vercel.app> — `super`/`super123`, `hostel`/`hostel123`
- 56 tests, CI on every PR, twelve ADRs
- Eight hostels, real names and coordinates from OpenStreetMap; prices indicative
- Interview is 30 minutes, no coding, cannot be rescheduled

# studylofi accounts + sync Design Doc

## Problem Context

Everything lives in one browser: ~30 `studylofi.*` localStorage keys (todos, pets, coins, settings, game progress) plus user images in IndexedDB (`studylofi` db, 10 MB cap). Pain points:

- switch laptop (work vs personal) or clear site data → todos, pets and coins are gone
- no way to use the same desk on two devices
- roadmap decision "no login" (2026-11-26) is revisited now that the app targets working too

Constraint: **the app stays free**, for users and to run (free tiers only).

## Proposed Solution

Optional accounts. The app stays local-first and fully usable signed out; signing in adds cloud backup + sync across devices.

- **Neon** (Postgres), added through the Vercel Marketplace, free plan
- **Neon Auth** (Managed Better Auth): Google sign-in + email/password
- **Neon Data API** (PostgREST-compatible HTTP API, row-level security): the SPA reads/writes its own row directly, no server code of ours
- one client: `@neon/neon-js` `createClient({ auth: { url: VITE_NEON_AUTH_URL }, dataApi: { url: VITE_NEON_DATA_API_URL } })` (v0.10.2) → `client.auth` (sign-in) + `client.from()` (data)
- **one row per user** holding all synced keys with per-key timestamps; merges per key on the client; only documented operations (select, insert, update)
- **light sync**: few requests, because every Data API request wakes the database and spends free compute hours

Key advantage: no widget rewrites. State already flows through `useLocalStorage` / `writeStorage`, which fire `studylofi:storage` (Phase 1, done); the sync engine listens there.

## Goals and Non-Goals

### Goals

- Sign in / out with Google or email + password from inside the desk (`account.exe`)
- Same todos, pets, coins, settings and game progress on every signed-in device
- Offline keeps working; changes upload later
- No data loss on first sign-in (explicit choice when both sides have data)
- Delete your account and its data yourself
- Signed-out experience unchanged; $0 to run

### Non-Goals

- Image sync (needs object storage; device-only)
- Real-time sync between open devices (pull on open/focus is enough for one person)
- GitHub or other social sign-in (Google + email, decided)
- Anti-cheat for coins (single player)
- Social features

## Design

```
 browser (Vercel, static)                         Neon (free plan, via Vercel Marketplace)
┌──────────────────────────────┐                 ┌────────────────────────────────────┐
│ widgets ─ useLocalStorage    │                 │ Neon Auth (Better Auth)            │
│        └ writeStorage ──┐    │  client.auth    │  Google sign-in → JWT (role:       │
│ "studylofi:storage" ev  │    │ ──────────────► │  authenticated, sub = user id)     │
│ sync engine ◄───────────┘    │                 │                                    │
│  dirty keys + meta (local)   │  client.from()  │ Data API (PostgREST) + RLS         │
│  push: tab hidden / ≤1/min   │ ──────────────► │  desk_state: 1 row per user        │
│  pull: open / focus / online │ ◄────────────── │  user_id = auth.user_id()          │
│ account.exe                  │                 │ neon_auth.* (users, sessions)      │
└──────────────────────────────┘                 └────────────────────────────────────┘
```

### Key Components

**Sync key registry** (`src/sync/keys.ts`, done in Phase 1): which keys travel with the account (todos, pets, coins, look, tools, games) vs stay on the device (window layout, settings sections, pet roam toggle, radio volume/station, video wallpaper, weather location, legacy single pet). A test fails if any `studylofi.*` key in the code isn't classified.

**Data model** (one row per user):

```sql
create table desk_state (
  user_id    text        primary key default (auth.user_id()),
  -- { "studylofi.todo.lists": { "v": <value>, "t": <client ms> }, ... }
  data       jsonb       not null default '{}',
  version    integer     not null default 1,      -- optimistic concurrency
  updated_at timestamptz not null default now(),
  constraint small_doc check (pg_column_size(data) < 1048576)  -- 1 MB cap
);
alter table desk_state enable row level security;
create policy "own row" on desk_state for all to authenticated
  using (user_id = auth.user_id()) with check (user_id = auth.user_id());
```

`auth.user_id()` returns the JWT `sub` as text (Neon docs). The Data API runs as role `authenticated` for signed-in users; enabling it with "Grant public schema access" applies the grants.

**Sync without upsert** (upsert isn't documented in the Neon SDK, so only select / insert / update):

1. **pull**: `select data, version` for my row. No row → `insert` an empty one (default `user_id`), ignore a duplicate-key error (another device won the race), select again.
2. **merge**: per key, keep whichever side has the newer `t`. Remote-newer keys are written locally via `writeStorage` (live hooks update). Local-newer keys stay dirty.
3. **push**: `update desk_state set data = merged, version = version + 1 where version = <seen>`. Zero rows updated → someone else wrote first → pull, merge again, retry (max 3).

Per-key timestamps (`t`) come from the device clock when the key changed. Clock skew between a person's own devices only matters if the same key changes on two devices within the skew; acceptable for a one-person desk.

**Light sync (stay inside free compute)**: each request wakes the database for ~5 minutes of compute.

- push when the tab is hidden/closed (`visibilitychange`, `pagehide` + `keepalive`), and at most once a minute while visible with pending changes
- pull on sign-in, page open, tab focus after > 5 min away, and `online`
- one request per pull/push (whole row), never per key
- if the database is unreachable or out of free compute: status "offline", keep changes queued, desk works locally

**First sign-in** (`src/sync/firstSignIn.ts`):

| this device | account | action |
| --- | --- | --- |
| empty/default | any | take account |
| has data | empty | upload this device |
| has data | has data | ask: "keep this device's desk" / "use my account's desk" |

After applying account data on first sign-in, reload once so the two init-only readers (window layout, pomodoro lengths) pick it up.

**Sign out**: "sign out (keep this desk here)" or "sign out and clear this device" (shared computers).

**Delete my account** (decided: automatic, self-service). The Neon SDK has no documented client-side delete-user method, so:

1. delete my row through the Data API (RLS allows only my row): documented, always works
2. remove the sign-in record with a SQL function exposed to the Data API, run as its owner, deleting only the caller's `neon_auth` rows:

   ```sql
   create function public.delete_my_account() returns void
     language plpgsql security definer set search_path = '' as $$
   declare uid text := auth.user_id();
   begin
     if uid is null then raise exception 'not signed in'; end if;
     delete from public.desk_state where user_id = uid;
     delete from neon_auth.member where "userId" = uid::uuid;
     delete from neon_auth.session where "userId" = uid::uuid;
     delete from neon_auth.account where "userId" = uid::uuid;
     delete from neon_auth."user" where id = uid::uuid;
   end $$;
   revoke all on function public.delete_my_account() from public;
   grant execute on function public.delete_my_account() to authenticated;
   ```

   Deleting from `neon_auth` tables isn't documented by Neon, so this must be verified on a test branch first (column names, whether Better Auth tolerates it, Data API RPC support). Fallback if it doesn't work: step 1 runs immediately, and the leftover sign-in record (email/name only) is removed by a scheduled cleanup or on request; the privacy policy must then say so.

3. sign out, offer to clear this device

**Account UI**: `account.exe` (Start menu top-level, next to Settings/About; hidden when Neon isn't configured): themed "sign in with Google" button (`client.auth.signIn.social({ provider: "google", callbackURL: window.location.origin })`), email + password form (sign in / create account / forgot password / check your inbox; exact SDK calls to confirm), who's signed in, sync status + "sync now", sign-out options, "delete my account" (confirm twice). Small cloud icon in the taskbar shows sync status.

**Config**: `VITE_NEON_AUTH_URL` (`https://ep-….neonauth.….neon.tech/neondb/auth`) and `VITE_NEON_DATA_API_URL` (`https://ep-….apirest.….neon.tech/neondb/rest/v1`), both credential-free. Public by design (RLS protects data). The integration's secret `DATABASE_URL` (with password) must never get a `VITE_` prefix. Without them the app runs exactly as today (no account entry).

**Cost: keep it free** (Neon free plan, Nov 2026; recheck before launch):

| | Free plan | Our use |
| --- | --- | --- |
| Neon Auth | 60,000 MAU per project | Google + email sign-in |
| Compute | 100 CU-hours per project per month, scales to zero after 5 min idle; Data API queries count | light sync above |
| Storage | 1 GB per project | one small JSON row per user, 1 MB cap |
| Vercel Hobby | personal / non-commercial | static app only |

If compute runs out late in a month, sync pauses until the next month; nothing is charged and the desk keeps working.

### Production checklist (from Neon docs)

- own Google OAuth client (shared Neon credentials are for development; Google's consent-screen verification can take a few business days)
- trusted domains: `https://studylofi.vercel.app` + previews (`https://*-<team>.vercel.app` style wildcard); localhost is pre-approved for development
- turn off "Allow Localhost" on the production branch (develop on a separate Neon branch)
- set the application name ("studylofi")
- email sign-in: "Verify at Sign-up" and "Revoke sessions on password reset" on; emails go through Neon's shared server (auth@mail.myneon.app, free); a custom email provider is optional later
- Organizations off (unused)

### File Map

Phase 1 (done):
- `src/hooks/useLocalStorage.ts` -- `SYNC_EVENT` exported
- `src/components/Pomodoro/usePomodoro.ts` -- lengths saved via `writeStorage`
- `src/sync/keys.ts`, `src/sync/keys.test.ts` -- registry + scan test

Phase 2 (Neon setup + schema):
- `db/migrations/0001_desk_state.sql` (new directory `db/`) -- table, RLS policy, size check, `delete_my_account()`
- `db/README.md` -- how to apply (Neon SQL editor or `psql`), branch setup
- `vite.config.ts` (lines 28-39) -- workbox: `NetworkOnly` for Neon hosts so auth/data calls are never cached
- `.env.example` -- `VITE_NEON_AUTH_URL`, `VITE_NEON_DATA_API_URL` (no secrets); real values in gitignored `.env.local`
- `package.json` (lines 18-22) -- `@neon/neon-js` (check current version and exact package name before install)

Phase 3 (client auth):
- `src/sync/neon.ts` -- `createClient` only when the env var exists; exports `client | null`
- `src/account/AccountWindow.tsx` (new directory `src/account/`) -- sign in/out, status, delete account
- `src/desktop/windowsReducer.ts` (line 1) -- add `"account"` to `WIDGET_IDS`
- `src/desktop/widgets.ts` (lines 199-221) -- `account.exe`, `menu: "top"`, only when configured
- `src/desktop/Taskbar.tsx` (line 48) -- status icon before `<Clock />`

Phase 4 (sync):
- `src/sync/merge.ts` -- pure per-key merge of local/remote docs
- `src/sync/remote.ts` -- pull (select/insert), push (versioned update), delete
- `src/sync/syncEngine.ts` -- dirty keys, schedule (hidden / ≤1 per min / focus / online), status
- `src/sync/firstSignIn.ts` -- decision table
- `src/sync/useSync.ts` + small provider mounted in `src/App.tsx` (lines 8-20)
- `src/components/About/About.tsx` (lines 6-19) -- link to the privacy policy

Tests:
- `src/sync/merge.test.ts`, `src/sync/syncEngine.test.ts`, `src/sync/firstSignIn.test.ts` -- pure logic, fake timers for the schedule
- `src/sync/remote.test.ts` -- versioned update/retry against a stubbed client (boundary only)
- `db/test/rls.sql` -- on a Neon test branch: user A can't read/update B; delete removes only the caller
- `src/account/AccountWindow.test.tsx` -- signed in/out, confirm-twice delete
- `src/desktop/Desktop.test.tsx` (lines 21-28, 71-79) -- account entry only when configured

## Alternatives Considered

| Alternative | Pros | Cons | Why Not Chosen |
| --- | --- | --- | --- |
| Supabase | no compute-hour cap, upsert, documented self-delete pattern | provisioning failed for this account | not usable here |
| Firebase | native Google sign-in, dependable free tier | daily write cap, outside Vercel | Neon keeps everything in Vercel |
| InstantDB | unlimited requests, offline built in | young company, outside Vercel | vendor risk |
| Neon + Auth.js + own `api/` | full control (upsert, deletion) | server code to maintain, Vercel function usage | Neon Auth + Data API needs no server |
| One row per key | finer-grained writes | needs upsert (undocumented) and more requests (more compute) | one row per user = fewer requests |
| Required login | simpler model | breaks zero-friction desk | local-first stays |

## Open Questions

- [ ] Does `delete_my_account()` work against `neon_auth` tables (column names, Better Auth tolerance, Data API RPC)? Verify on a test branch; else use the fallback
- [x] Email sign-in: Neon's shared email server sends verification + reset emails on the free plan; verification can be required (Settings > Better Auth)
- [ ] Shared email server limits / deliverability (spam folder?) — test before launch
- [ ] Exact env var names the Vercel integration creates; confirm the credential-free HTTPS URL
- [ ] Privacy policy: fill placeholders and publish (Google consent screen needs the URL)
- [ ] Recheck Neon free limits right before launch

Decided (2026-11-27): Neon Auth + Data API (Supabase provisioning failed); sign-in with Google or email + password (email added same day); Neon region us-east-1; account deletion is self-service; weather location stays device-only.

## Implementation Plan

### Phase 1: Foundation
- [x] Export `SYNC_EVENT` — `src/hooks/useLocalStorage.ts`
- [x] Pomodoro lengths via `writeStorage` — `src/components/Pomodoro/usePomodoro.ts`
- [x] Synced key registry — `src/sync/keys.ts`
- [x] Registry scan test — `src/sync/keys.test.ts`

### Phase 2: Neon setup + schema
- [x] Create a **new** Neon project for studylofi from Vercel (Storage → Create → Neon, free) and connect it to the studylofi project (needs your account; don't reuse `nextjs-dashboard-…`)
- [x] Neon Console: enable Auth (Managed Better Auth) and the Data API ("Use Neon Auth", grant public schema access)
- [x] `.env.example` + local `.env.local` with `VITE_NEON_AUTH_URL`, `VITE_NEON_DATA_API_URL`
- [x] Same two vars in Vercel (Production + Preview; the integration's auth URL is sensitive, so local dev uses `.env.local`)
- [x] Migration — `db/migrations/0001_desk_state.sql` applied on main, confirmed with `db/checks/0001_check.sql` (RLS on, policy "own row", grants only authenticated + owner)
- [x] `db/migrations/0002_delete_my_account.sql` written (neon_auth ids are uuid, columns "userId"); not applied yet: test end to end on a branch once the account window exists
- [ ] RLS + deletion checks on the test branch — `db/test/rls.sql`
- [x] Never cache Neon calls in the service worker — `vite.config.ts` (lines 28-39)

### Phase 3: Client auth
- [x] Install `@neon/neon-js` 0.10.2 — `package.json`
- [x] Optional client, lazy-loaded — `src/sync/neon.ts`; sign-in wrapper `src/account/authApi.ts`
- [x] `account.exe` (Google, email sign in / sign up / forgot / reset link) — `src/account/AccountWindow.tsx`; register in `src/desktop/windowsReducer.ts` (line 1), `src/desktop/widgets.ts` (lines 199-221)
- [x] Tests — `src/account/AccountWindow.test.tsx` (sign in/up, reset, Google, first-sign-in choice, sign out keep/clear, offline)
- [x] Account entry only when configured — `src/desktop/accountEntry.test.ts`
- [x] Sign-in verified live (Google, 2026-11-27)

### Phase 4: Sync
- [x] Per-key merge — `src/sync/merge.ts` (+ test)
- [x] Local side (read, apply without echo, change times in `studylofi.sync.meta`) — `src/sync/localDoc.ts` (+ test)
- [x] Remote pull/create/push with versioned update — `src/sync/remote.ts` (tested through the engine with an in-memory row)
- [x] Engine + light schedule + status + first-sign-in choice — `src/sync/syncEngine.ts` (+ test)
- [x] Provider: session check only on devices that signed in before, sync wiring, sign out (keep / clear) — `src/account/AccountContext.tsx`, mounted in `src/App.tsx`; UI in `src/account/SignedIn.tsx`
- [x] Radio station, volume and video wallpaper sync too (user asked for everything on the device); still device-only: window layout, open Settings sections, pet position, weather location, images
- [x] Sign-in + sync working in production (studylofi.vercel.app, 2026-11-27)
- [ ] Two-device check (laptop + phone: a task added on one shows on the other)
- [x] Taskbar sync chip: cloud + "saved" / "syncing…" / "offline" / "choose desk" (opens account.exe) — `src/account/SyncIcon.tsx` (+ test)
- [x] Delete my account UI (confirm step, optional clear this device) — `src/account/DeleteAccount.tsx`
- [ ] Apply `0002` and test deletion live with a throwaway account
- [x] Pomodoro lengths synced from another device apply live (`setLengths`, never interrupts a running clock)
- [x] account.exe opens on a first visit (no saved layout) — `src/desktop/defaultLayout.ts`
- [x] Tests ignore a local `.env.local` (`vite.config.ts` test env)

### Phase 5: Production + polish
- [ ] Own Google OAuth client + consent screen (name, support email, privacy policy URL, `studylofi.vercel.app`); submit for verification
- [ ] Email sign-up, verification and password reset tested end to end
- [ ] Trusted domains (production + preview wildcard); turn off "Allow Localhost" on production
- [ ] Publish the privacy policy page; link it from About and the account window — `src/components/About/About.tsx`
- [x] Offline: changes keep their timestamps on the device (survive reload) and upload on the next open or `online`
- [x] Update `docs/roadmap.md` (replace "No login (dropped)"); README env setup

## Appendix

- Neon docs used: auth flow, React quick start, OAuth setup, configure domains, production checklist, Data API overview/get-started/access control, JS SDK reference, Vercel integration overview (neon.com/docs, read 2026-11-27).
- Coins/pets are client-authoritative by design (single player).
- Storage keys keep the `studylofi.` prefix (rename decision in `docs/roadmap.md`).

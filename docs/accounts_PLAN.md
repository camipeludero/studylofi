# lofi desk accounts + sync Design Doc

## Problem Context

Everything lives in one browser: ~30 `studylofi.*` localStorage keys (todos, pets, coins, settings, game progress) plus user images in IndexedDB (`studylofi` db, 10 MB cap). Pain points:

- switch laptop (work vs personal) or clear site data → todos, pets and coins are gone
- no way to use the same desk on two devices
- roadmap decision "no login" (2026-11-26) is being revisited now that the app targets working too

## Proposed Solution

Optional accounts. The app stays local-first and fully usable signed out; signing in adds cloud backup + sync across devices.

- Auth + DB: Supabase (Auth with Google sign-in only, Postgres with row-level security), `@supabase/supabase-js` in the SPA, no own API code
- DB: one key-value table per user; RLS lets each user read/write only their own rows
- Client sync engine listens to the existing storage write event, pushes changed synced keys (debounced), pulls on sign-in / focus / reconnect, last-write-wins per key
- Must stay free: free tiers only, no paid features for users, graceful degradation if a limit is hit (see "Cost: keep it free")
- First sign-in on a device with existing data asks: keep this device's desk or use the account's desk

Key advantage: no widget rewrites. State already flows through `useLocalStorage` / `writeStorage`, which fire `studylofi:storage`; the sync engine hooks there.

## Goals and Non-Goals

### Goals

- Sign in / out from inside the desk (account window + Start menu entry)
- Same todos, pets, coins, settings, game progress on every signed-in device
- Works offline; queued changes upload on reconnect
- No data loss on first sign-in (explicit choice when both sides have data)
- Delete your account and all its data yourself, instantly (no email to the developer)
- Signed-out experience unchanged

### Non-Goals

- Image sync (blobs need object storage, e.g. Vercel Blob; later phase)
- Real-time multi-tab/multi-device collaboration (pull on focus is enough for one person)
- Social features (sharing pets, leaderboards)
- Anti-cheat for coins (single-player; cheating only affects yourself)
- Per-field merging of complex values (whole key = unit of sync)

## Design

```
 browser                                   cloud
┌─────────────────────────────┐   HTTPS   ┌───────────────────────────┐
│ widgets ─ useLocalStorage   │           │ Supabase (free tier)      │
│        └ writeStorage ──┐   │           │  Auth: Google             │
│  "studylofi:storage" ev │   │ supabase- │  Postgres: user_state     │
│ sync engine ◄───────────┘   │──js──────►│   RLS: user_id = auth.uid │
│  queue (localStorage)       │  user JWT │   select / upsert / delete│
│  pull on login/focus/online │◄──────────│                           │
│ account.exe                 │           └───────────────────────────┘
└─────────────────────────────┘
```

### Key Components

**Sync key registry** (`src/sync/keys.ts`): which keys travel with the account.

| Synced (account) | Device-only |
| --- | --- |
| `todo.lists`, `todo.activeList`, `todo.hideProgress` | `windows` (layout depends on screen) |
| `pets`, `pet.wallet` | `settings.open`, `pet.roam` |
| `theme`, `font`, `customFont`, `background`, `hour12` | `radio.volume`, `radio.station`, `videoWallpaper` |
| `pomodoro.lengths` | `weather.place` (where this device is) |
| `radio.favorites`, `radio.mood`, `radio.spotify` | legacy `studylofi.pet`, `todoTodo.todos` |
| `paint.picture`, `paint.progress`, `games.*`, `snake.*`, `blocks.*` | `sync.*` (engine bookkeeping) |
| `weather.unit` | |

**Data model** (one row per user per key):

```sql
create table user_state (
  user_id    uuid        not null references auth.users on delete cascade,
  key        text        not null,  -- e.g. 'studylofi.todo.lists'
  value      jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table user_state enable row level security;
create policy "own rows" on user_state for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
-- keep payloads small: whitelisted keys, value under 256 KB
alter table user_state add constraint small_value check (pg_column_size(value) < 262144);
create trigger set_updated_at before insert or update on user_state
  for each row execute function moddatetime(updated_at); -- or a tiny plpgsql trigger

-- self-service account deletion: a signed-in user deletes only themselves;
-- the cascade on user_state.user_id removes their data
create function public.delete_my_account() returns void
  language sql security definer set search_path = ''
  as $$ delete from auth.users where id = auth.uid(); $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
```

**Data access** (no own API; `supabase-js` with the signed-in user's session, RLS enforces ownership):

- pull: `select key, value, updated_at from user_state`
- push: `upsert` changed keys (server trigger sets `updated_at = now()`)
- delete account (automatic, self-service): `supabase.rpc("delete_my_account")` → removes the auth user; `on delete cascade` removes all their `user_state` rows; then sign out + optionally clear this device
- key whitelist enforced client-side (registry) and by a `check (key in (...))` constraint or a lookup table

**Cost: keep it free** (free tiers as of Nov 2026; recheck before launch, plans change):

| Service | Free tier | Our use |
| --- | --- | --- |
| Supabase | 50,000 MAU, 500 MB database, 1 GB file storage, pauses after 7 days of no activity | auth + `user_state`; small JSON per user |
| Vercel Hobby | personal / non-commercial; features pause instead of billing when a cap is hit | static app only (no functions needed) |

Rules to stay inside it:
- push at most every ~10 s per device (debounce), and only changed keys
- cap value size (256 KB) and key count (registry only)
- images stay on the device (1 GB storage total would not cover many users)
- Google sign-in only: no emails sent by us, so Supabase's rate-limited built-in email sender is never needed
- if Supabase is unreachable or a limit hits, sync shows "offline" and the desk keeps working locally
- the app stays free for users: no paid tiers, no ads (Vercel Hobby is non-commercial)

**Sync engine** (`src/sync/syncEngine.ts`, pure-ish, testable):

- on `studylofi:storage` for a synced key → add to queue `studylofi.sync.queue`, debounce 2 s → PUT
- pull: on sign-in, window focus, `online`; apply remote values newer than local `studylofi.sync.meta` timestamps via `writeStorage` (live hooks update)
- failures keep the queue; retry with backoff; status: `signedOut | syncing | synced | offline | error`
- applying a pull must not re-queue the same values (flag while applying)

**First sign-in** (`src/sync/firstSignIn.ts`):

| local data | cloud data | action |
| --- | --- | --- |
| empty/default | any | take cloud |
| has data | empty | upload local |
| has data | has data | dialog: "keep this device's desk" / "use my account's desk" |

After applying cloud data on first sign-in: reload once, so the two init-only readers (window layout, pomodoro lengths) pick it up.

**Sign out**: two choices, "sign out (keep this desk here)" and "sign out and clear this device" (shared computers).

**Account UI**: `account.exe` window (Start menu top-level entry) with our own themed "sign in with Google" button calling `supabase.auth.signInWithOAuth({ provider: "google" })`, sync status, sign-out options, and "delete my account" (two-step confirm, then permanent). Small cloud icon in the taskbar next to the clock shows sync status.

**Config**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (both public by design; RLS protects data). Without them the app runs exactly as today (no account entry), so forks and local dev without secrets still work.

### File Map

Phase 1 (prep, no behaviour change):
- `src/hooks/useLocalStorage.ts` (lines 3-26) -- export `SYNC_EVENT`; keep `writeStorage` as the single write path
- `src/components/Pomodoro/usePomodoro.ts` (lines 33-38) -- save lengths with `writeStorage` instead of `localStorage.setItem`, so changes fire the event
- `src/desktop/WindowManager.tsx` (lines 24-30) -- no change (device-only key); note in registry
- `src/sync/keys.ts` (new directory `src/sync/`) -- synced key list + `isSynced(key)`

Phase 2 (backend, Supabase):
- `supabase/migrations/0001_user_state.sql` (new directory `supabase/`) -- table, RLS policy, size check, updated_at trigger, `delete_my_account()`
- `vite.config.ts` (lines 28-39) -- workbox: don't cache Supabase API calls (runtimeCaching `NetworkOnly` for the Supabase URL)
- `.env.example` -- the two public env vars
- `package.json` (lines 18-22) -- add `@supabase/supabase-js` (check current version before install)

Phase 3 (client auth):
- `src/sync/supabase.ts` -- client created only when env vars exist
- `src/account/AccountWindow.tsx` (new directory `src/account/`) -- sign in/out, status, delete data
- `src/desktop/windowsReducer.ts` (line 1) -- add `"account"` to `WIDGET_IDS`
- `src/desktop/widgets.ts` (lines 199-221) -- `account.exe` widget, `menu: "top"`, next to Settings/About; hidden when Supabase isn't configured
- `src/desktop/Taskbar.tsx` (line 48) -- sync status icon before `<Clock />`
- `src/assets/icons/weather/cloud.svg` -- reuse for the status icon

Phase 4 (sync):
- `src/sync/syncEngine.ts` -- queue, debounce, push/pull, status
- `src/sync/remote.ts` -- pull / push / delete via supabase-js
- `src/sync/firstSignIn.ts` -- decision table above
- `src/sync/useSync.ts` -- mounts the engine for the signed-in user, exposes status
- `src/App.tsx` (lines 8-20) -- mount `useSync` (via a small `SyncProvider`)
- `src/components/About/About.tsx` (lines 6-19) -- one line on what's stored when signed in

Tests:
- `src/sync/keys.test.ts`, `src/sync/syncEngine.test.ts`, `src/sync/firstSignIn.test.ts` -- pure logic
- `supabase/tests/user_state.sql` -- RLS check (user A can't read user B) via pgTAP / `supabase test db`
- `src/sync/remote.test.ts` -- remote calls against a stubbed supabase client (boundary only)
- `src/account/AccountWindow.test.tsx` -- signed in/out states with the auth session stubbed
- `src/desktop/Desktop.test.tsx` (lines 21-28, 71-79) -- account entry only shows when Supabase is configured
- `src/components/Pomodoro/Pomodoro.test.tsx` -- lengths still persist after the `writeStorage` switch

## Alternatives Considered

| Alternative | Pros | Cons | Why Not Chosen |
| --- | --- | --- | --- |
| Clerk + Neon + Vercel Functions | polished auth UI, matches usual stack | Neon free compute is capped (100 CU-hours/month, frequent syncs keep it awake); own `api/` code adds Vercel usage | free-tier risk; more moving parts |
| Clerk + Convex | realtime sync built in, typed | new data model + vendor; overkill for key-value blobs | more than needed |
| Firebase | mature offline sync | heavy SDK, Google lock-in | bundle size, preference for Postgres |
| Sync whole state as one blob | simplest API | every change uploads everything; one device overwrites another's unrelated changes | per-key LWW avoids most clobbering |
| CRDT / field merging | true merges | complexity way beyond a one-person desk | not needed |
| Required login | simpler mental model | breaks today's zero-friction desk | local-first stays |

## Open Questions

- [ ] Privacy policy: review the draft in `docs/privacy_policy_DRAFT.md`, then publish it at a public URL (Google sign-in needs one)
- [ ] Recheck Supabase/Vercel free limits right before launch

Decided (2026-11-27): Google is the only sign-in method (no GitHub, no email); account deletion is automatic and self-service; weather location stays device-only.

## Implementation Plan

### Phase 1: Foundation
- [x] Export `SYNC_EVENT` from `src/hooks/useLocalStorage.ts` (lines 3-26)
- [x] Switch pomodoro lengths to `writeStorage` — `src/components/Pomodoro/usePomodoro.ts` (lines 33-38)
- [x] Create synced key registry — `src/sync/keys.ts`
- [x] Tests for the registry — `src/sync/keys.test.ts` (scans the code: every `studylofi.*` key must be classified)

### Phase 2: Backend
- [ ] Create a free Supabase project; enable the Google provider (Google Cloud OAuth client; needs your accounts)
- [ ] Add `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in Vercel + `.env.example`
- [ ] Migration: table, RLS, size check, trigger, `delete_my_account()` — `supabase/migrations/0001_user_state.sql`
- [ ] RLS + deletion tests (user A can't touch B; deleting removes the user and their rows) — `supabase/tests/user_state.sql`
- [ ] Don't cache Supabase calls in the service worker — `vite.config.ts` (lines 28-39)

### Phase 3: Client auth
- [ ] Install supabase-js (current version) — `package.json`
- [ ] Optional client — `src/sync/supabase.ts`
- [ ] `account.exe` window — `src/account/AccountWindow.tsx`; register in `src/desktop/windowsReducer.ts` (line 1) and `src/desktop/widgets.ts` (lines 199-221)
- [ ] Tests — `src/account/AccountWindow.test.tsx`, `src/desktop/Desktop.test.tsx`

### Phase 4: Sync
- [ ] Remote pull/push/delete — `src/sync/remote.ts` (+ `src/sync/remote.test.ts`)
- [ ] Queue + debounce + push/pull + status — `src/sync/syncEngine.ts`
- [ ] First sign-in decision + dialog — `src/sync/firstSignIn.ts`, `src/account/AccountWindow.tsx`
- [ ] Mount for signed-in users — `src/sync/useSync.ts`, `src/App.tsx` (lines 8-20)
- [ ] Taskbar status icon — `src/desktop/Taskbar.tsx` (line 48)
- [ ] Sign out (keep / clear device); delete my account (confirm twice, RPC, sign out, offer to clear this device)
- [ ] Tests — `src/sync/syncEngine.test.ts`, `src/sync/firstSignIn.test.ts`

### Phase 5: Polish & Testing
- [ ] Offline: queue survives reload, uploads on `online`
- [ ] Two-device manual check on a Vercel preview (sign in on both, edit todos, feed pet)
- [ ] About line on stored data — `src/components/About/About.tsx` (lines 6-19)
- [ ] Update `docs/roadmap.md` (replace the "No login (dropped)" decision)
- [ ] README: env vars + creating your own Supabase project for local work

## Appendix

- The client never sends data for keys outside the registry; the server whitelists too.
- Coins/pets are client-authoritative by design (single player).
- Free tier sources (Nov 2026, third-party summaries; verify on official pricing pages): Supabase https://dev.to/nayankyada/supabase-pricing-2026-free-tier-limits-compute-costs-when-to-upgrade-52af · Neon https://neon.com/docs/introduction/plans · Clerk https://isuptime.com/blog/clerk-pricing-2026 · Vercel Hobby https://www.natecue.com/en/learn/tech/serverless-functions-explained/
- Storage keys keep the `studylofi.` prefix (see rename decision in `docs/roadmap.md`).

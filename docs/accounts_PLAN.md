# lofi desk accounts + sync Design Doc

## Problem Context

Everything lives in one browser: ~30 `studylofi.*` localStorage keys (todos, pets, coins, settings, game progress) plus user images in IndexedDB (`studylofi` db, 10 MB cap). Pain points:

- switch laptop (work vs personal) or clear site data → todos, pets and coins are gone
- no way to use the same desk on two devices
- roadmap decision "no login" (2026-11-26) is being revisited now that the app targets working too

## Proposed Solution

Optional accounts. The app stays local-first and fully usable signed out; signing in adds cloud backup + sync across devices.

- Auth: Clerk (hosted sign-in, email + Google), `@clerk/clerk-react` in the SPA
- API: Vercel Functions in `api/` (same repo/deploy as the Vite app)
- DB: Postgres (Neon via Vercel Marketplace), one key-value table per user
- Client sync engine listens to the existing storage write event, pushes changed synced keys (debounced), pulls on sign-in / focus / reconnect, last-write-wins per key
- First sign-in on a device with existing data asks: keep this device's desk or use the account's desk

Key advantage: no widget rewrites. State already flows through `useLocalStorage` / `writeStorage`, which fire `studylofi:storage`; the sync engine hooks there.

## Goals and Non-Goals

### Goals

- Sign in / out from inside the desk (account window + Start menu entry)
- Same todos, pets, coins, settings, game progress on every signed-in device
- Works offline; queued changes upload on reconnect
- No data loss on first sign-in (explicit choice when both sides have data)
- Delete account data on request
- Signed-out experience unchanged

### Non-Goals

- Image sync (blobs need object storage, e.g. Vercel Blob; later phase)
- Real-time multi-tab/multi-device collaboration (pull on focus is enough for one person)
- Social features (sharing pets, leaderboards)
- Anti-cheat for coins (single-player; cheating only affects yourself)
- Per-field merging of complex values (whole key = unit of sync)

## Design

```
 browser                                   vercel
┌─────────────────────────────┐   HTTPS   ┌───────────────────────────┐
│ widgets ─ useLocalStorage   │           │ api/state.ts              │
│        └ writeStorage ──┐   │           │  GET    → all user keys   │
│  "studylofi:storage" ev │   │  Bearer   │  PUT    → upsert changes  │
│ sync engine ◄───────────┘   │──────────►│  DELETE → wipe user data  │
│  queue (localStorage)       │  Clerk JWT│   verify token (Clerk)    │
│  pull on login/focus/online │◄──────────│   Neon Postgres           │
│ ClerkProvider + account.exe │           └───────────────────────────┘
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
  user_id    text        not null,  -- Clerk user id
  key        text        not null,  -- e.g. 'studylofi.todo.lists'
  value      jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
```

**API** (`api/state.ts`, auth via `Authorization: Bearer <Clerk session token>`):

- `GET /api/state` → `{ items: [{ key, value, updatedAt }] }`
- `PUT /api/state` `{ items: [{ key, value }] }` → upsert, server sets `updated_at = now()`; returns new timestamps. Rejects keys not in the registry and values > 256 KB.
- `DELETE /api/state` → removes all rows for the user (account deletion itself via Clerk's account UI)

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

**Account UI**: `account.exe` window (Start menu top-level entry) with Clerk `<SignIn />` / `<UserButton />` themed via Clerk `appearance` to match the theme tokens, sync status, sign-out options, "delete my data". Small cloud icon in the taskbar next to the clock shows sync status.

**Config**: `VITE_CLERK_PUBLISHABLE_KEY` (client), `CLERK_SECRET_KEY`, `DATABASE_URL` (server). Without the publishable key the app runs exactly as today (no account entry), so forks and local dev without secrets still work.

### File Map

Phase 1 (prep, no behaviour change):
- `src/hooks/useLocalStorage.ts` (lines 3-26) -- export `SYNC_EVENT`; keep `writeStorage` as the single write path
- `src/components/Pomodoro/usePomodoro.ts` (lines 33-38) -- save lengths with `writeStorage` instead of `localStorage.setItem`, so changes fire the event
- `src/desktop/WindowManager.tsx` (lines 24-30) -- no change (device-only key); note in registry
- `src/sync/keys.ts` (new directory `src/sync/`) -- synced key list + `isSynced(key)`

Phase 2 (backend):
- `api/state.ts` (new directory `api/`) -- GET/PUT/DELETE handler
- `api/_lib/auth.ts` -- verify Clerk session token, return user id
- `api/_lib/db.ts` -- Neon client + queries
- `db/schema.sql` (new directory `db/`) -- `user_state` table
- `vite.config.ts` (lines 28-39) -- workbox: never cache `/api/*` (add `navigateFallbackDenylist: [/^\/api\//]`)
- `.env.example` -- the three env vars (no secrets)
- `package.json` (lines 18-22) -- add `@clerk/clerk-react`, `@clerk/backend`, `@neondatabase/serverless` (check current versions before install)

Phase 3 (client auth):
- `src/main.tsx` (lines 8-12) -- wrap `<App />` in `ClerkProvider` when the publishable key is set
- `src/account/AccountWindow.tsx` (new directory `src/account/`) -- sign in/out, status, delete data
- `src/desktop/windowsReducer.ts` (line 1) -- add `"account"` to `WIDGET_IDS`
- `src/desktop/widgets.ts` (lines 199-221) -- `account.exe` widget, `menu: "top"`, next to Settings/About
- `src/desktop/Taskbar.tsx` (line 48) -- sync status icon before `<Clock />`
- `src/assets/icons/cloud.svg` -- status icon (or reuse `src/assets/icons/weather/cloud.svg`)

Phase 4 (sync):
- `src/sync/syncEngine.ts` -- queue, debounce, push/pull, status
- `src/sync/api.ts` -- fetch wrapper adding the Clerk token
- `src/sync/firstSignIn.ts` -- decision table above
- `src/sync/useSync.ts` -- mounts the engine for the signed-in user, exposes status
- `src/App.tsx` (lines 8-20) -- mount `useSync` (via a small `SyncProvider`)
- `src/components/About/About.tsx` (lines 6-19) -- one line on what's stored when signed in

Tests:
- `src/sync/keys.test.ts`, `src/sync/syncEngine.test.ts`, `src/sync/firstSignIn.test.ts` -- pure logic
- `api/state.test.ts` -- handler against a real Postgres (PGlite in-process), token verifier stubbed at the boundary
- `src/account/AccountWindow.test.tsx` -- signed in/out states with Clerk hooks stubbed
- `src/desktop/Desktop.test.tsx` (lines 21-28, 71-79) -- account entry only shows when Clerk is configured
- `src/components/Pomodoro/Pomodoro.test.tsx` -- lengths still persist after the `writeStorage` switch

## Alternatives Considered

| Alternative | Pros | Cons | Why Not Chosen |
| --- | --- | --- | --- |
| Supabase (auth + Postgres + storage) | one service, row-level security, no own API, storage ready for images later | auth UI less polished, RLS policies to get right, second auth model to learn | strong runner-up; pick if you'd rather not run `api/` functions |
| Clerk + Convex | realtime sync built in, typed | new data model + vendor; overkill for key-value blobs | more than needed |
| Firebase | mature offline sync | heavy SDK, Google lock-in | bundle size, preference for Postgres |
| Sync whole state as one blob | simplest API | every change uploads everything; one device overwrites another's unrelated changes | per-key LWW avoids most clobbering |
| CRDT / field merging | true merges | complexity way beyond a one-person desk | not needed |
| Required login | simpler mental model | breaks today's zero-friction desk | local-first stays |

## Open Questions

- [ ] Clerk + Neon (recommended, matches stack preference) or Supabase?
- [ ] Sign-in methods: email code + Google? (GitHub for the coding crowd?)
- [ ] Sync user images in a later phase (Vercel Blob), or keep them device-only?
- [ ] Weather place: device-only (current plan) or synced?
- [ ] Privacy policy page needed once emails are collected; who writes it?
- [ ] Clerk free tier limits are fine for now? (check current pricing before launch)

## Implementation Plan

### Phase 1: Foundation
- [ ] Export `SYNC_EVENT` from `src/hooks/useLocalStorage.ts` (lines 3-26)
- [ ] Switch pomodoro lengths to `writeStorage` — `src/components/Pomodoro/usePomodoro.ts` (lines 33-38)
- [ ] Create synced key registry — `src/sync/keys.ts`
- [ ] Tests for the registry — `src/sync/keys.test.ts`

### Phase 2: Backend
- [ ] Provision Neon Postgres via Vercel Marketplace; add env vars in Vercel (needs your accounts)
- [ ] Create Clerk app (email + Google); add keys to Vercel + `.env.example`
- [ ] Schema — `db/schema.sql`
- [ ] Token check — `api/_lib/auth.ts`; DB access — `api/_lib/db.ts`
- [ ] GET/PUT/DELETE handler with key whitelist + size cap — `api/state.ts`
- [ ] Keep `/api` out of the service worker — `vite.config.ts` (lines 28-39)
- [ ] Handler tests on PGlite — `api/state.test.ts`

### Phase 3: Client auth
- [ ] Install Clerk React (current version) — `package.json`
- [ ] Conditional `ClerkProvider` — `src/main.tsx` (lines 8-12)
- [ ] `account.exe` window — `src/account/AccountWindow.tsx`; register in `src/desktop/windowsReducer.ts` (line 1) and `src/desktop/widgets.ts` (lines 199-221)
- [ ] Theme Clerk components with the desk's tokens (`appearance`)
- [ ] Tests — `src/account/AccountWindow.test.tsx`, `src/desktop/Desktop.test.tsx`

### Phase 4: Sync
- [ ] API client with token — `src/sync/api.ts`
- [ ] Queue + debounce + push/pull + status — `src/sync/syncEngine.ts`
- [ ] First sign-in decision + dialog — `src/sync/firstSignIn.ts`, `src/account/AccountWindow.tsx`
- [ ] Mount for signed-in users — `src/sync/useSync.ts`, `src/App.tsx` (lines 8-20)
- [ ] Taskbar status icon — `src/desktop/Taskbar.tsx` (line 48)
- [ ] Sign out (keep / clear device), delete my data
- [ ] Tests — `src/sync/syncEngine.test.ts`, `src/sync/firstSignIn.test.ts`

### Phase 5: Polish & Testing
- [ ] Offline: queue survives reload, uploads on `online`
- [ ] Two-device manual check on a Vercel preview (sign in on both, edit todos, feed pet)
- [ ] About line on stored data — `src/components/About/About.tsx` (lines 6-19)
- [ ] Update `docs/roadmap.md` (replace the "No login (dropped)" decision)
- [ ] README: env vars + `vercel dev` for local API work

## Appendix

- The client never sends data for keys outside the registry; the server whitelists too.
- Coins/pets are client-authoritative by design (single player).
- Storage keys keep the `studylofi.` prefix (see rename decision in `docs/roadmap.md`).

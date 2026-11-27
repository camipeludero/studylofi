# Database (Neon)

Accounts + sync storage for studylofi. Plan: `docs/accounts_PLAN.md`.

## Apply

Neon Console > **SQL Editor**, pick the branch, paste and run, in order:

1. `migrations/0001_desk_state.sql`: the `desk_state` table, its privacy rule and grants
2. `checks/0001_check.sql`: confirms it (and lists the sign-in tables for the delete function)

Migrations are safe to re-run.

## Rules

- The app reaches the database only through the Data API, as the `authenticated` role; row-level security limits every user to their own row.
- `VITE_NEON_AUTH_URL` and `VITE_NEON_DATA_API_URL` are public. `DATABASE_URL` holds a password: never prefix it with `VITE_`.
- Try anything risky (like the account-deletion function) on a throwaway Neon branch first.

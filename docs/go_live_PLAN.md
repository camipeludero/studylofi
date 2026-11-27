# studylofi go-live plan

Everything needed before sharing studylofi widely. Accounts already work in production (sign-in, sync across devices, delete my account); this is the launch checklist. Must stay free: Neon free plan, Vercel Hobby (non-commercial).

## 1. Privacy policy page
- [ ] Contact email for the policy (public)
- [ ] Fill `[date]`, `[contact email]` in `docs/privacy_policy_DRAFT.md` (region done: AWS us-east-1)
- [ ] Re-read the draft against the final build (synced keys in `src/sync/keys.ts`, services list)
- [ ] Public page at `studylofi.vercel.app/privacy` (static, same pixel style) — `public/privacy.html` (or an in-app route)
- [ ] Link it from About (`src/components/About/About.tsx`) and account.exe (`src/account/AccountWindow.tsx`)

## 2. Own Google sign-in keys
- [ ] Google Cloud project + OAuth consent screen: app name "studylofi", support email, privacy policy URL, `studylofi.vercel.app`; scopes: email, profile, openid only
- [ ] OAuth client (Web application), redirect URI `https://ep-square-rain-bcci3h95.neonauth.c-16.us-east-1.aws.neon.tech/neondb/auth/callback/google`
- [ ] Paste client ID + secret in Neon > Settings > Better Auth > Google > use own keys
- [ ] Check what Google asks for to show the app name/logo (domain ownership may be harder on a `vercel.app` address; a custom domain avoids it)
- [ ] Test Google sign-in on production again

## 3. Separate dev database, localhost off in production
- [ ] Neon branch `dev` from main (copies `desk_state` + `delete_my_account`)
- [ ] Enable Auth + Data API on `dev`; point `.env.local` at its two URLs
- [ ] Turn off "Allow Localhost" on main
- [ ] Trusted domains on main: `https://studylofi.vercel.app` (+ preview wildcard if previews should sign in)

## 4. Email sign-in
- [ ] Sign up, confirm, sign in, reset password: end to end on production
- [ ] Check the shared sender (`auth@mail.myneon.app`) doesn't land in spam; if it does, a free SMTP tier as custom email provider

## 5. App checks
- [ ] Verify the PWA with a production build (offline shell, install)
- [ ] Recheck Neon free limits (60k MAU auth, 100 CU-hours/month, 1 GB) and Vercel Hobby terms right before launch
- [ ] Settings layout bug after picking the afro house mood (needs browser + window size to reproduce)

## Done
- [x] Accounts: Google + email sign-in, sync, sync chip, delete my account, account.exe on first visit (see `docs/accounts_PLAN.md`)
- [x] Offline changes kept with timestamps, uploaded on next open / `online`
- [x] README env setup

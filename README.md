# This is ✨ studylofi ✨

A cozy retro desktop for studying and working.

Visit the site -> https://studylofi.vercel.app/

## About

STUDYLOFI was born after the constant hours I spend on my laptop -coding, studying, coding again- and the awful _beep_ sound that the Pomodoro App on my phone had. So I mixed some lofi ambience and REACT to make it the perfect study/coding buddy.

Now I'm loving that my favourite app on the web is made by me ❤

## 🍅Pomodoro

This was the perfect app for including that Pomodoro Component that I made back when I was learning React's basics, *and it DOES HAVE A PLEASANT BEEP SOUND!!* 🤩


## 📝To do list

Well, as I'm a recycler both in real life and in the virtual world, I included a really helpful to-do list (for lists lovers)

## 🌇Lofi Ambience and music

I included here some lofi playlists for background music 🎶 

*disclaimer: I do not own any of these videos or music, and will happily remove any of them if there's some trouble with copys*

## 🖐Draggable

I included the react-draggable library in order to make everything draggable and improve UX

## 📱Mobile friendly

Although this app was created thinking about desktop first, it also works on mobile devices! Now we can enjoy studylofi everywhere 🥳

## Development

Requires [Bun](https://bun.sh) and Node 22.12+.

```bash
bun install
bun run dev        # http://localhost:3000
bun run test       # vitest
bun run typecheck
bun run lint
bun run build
```

Stack: React 19, Vite 8, TypeScript, Tailwind CSS v4, Vitest + Testing Library, ESLint.

### Accounts (optional)

Sign-in and desk sync use Neon Auth + the Neon Data API (free tier). Without these variables the app runs local-only, with no Account entry. Copy `.env.example` to `.env.local` and fill in:

- `VITE_NEON_AUTH_URL`: Neon Console > Settings > Better Auth > Auth URL
- `VITE_NEON_DATA_API_URL`: Neon Console > Data API > API URL

Both are public (row-level security protects the data). Database setup: `db/README.md`. Design: `docs/accounts_PLAN.md`.

## This will continue...

I'm planning on adding more cool stuff on this app so stay tuned for more!🥰

##

Made with ♥ by Cami 

Thank's for reading! You can check [my portfolio](https://portfolio-camipeludero.vercel.app/) for more of my work

# Coy Discover

A swipe-based "Discover" tab for Coy. Built with Next.js (App Router), API routes, and a JSON-file store.

## Run
```bash
npm install
npm run dev     # http://localhost:3000  (use mobile view for drag gestures)
```
State lives in `data/db.json` (auto-created from the seed on first request, git-ignored), so swipes and matches survive reloads. Use "Reset demo data" on the empty screen (or `POST /api/reset`) to start over.
The file store needs a writable disk, so run locally or on a VM. For Vercel, swap `lib/db.js` for SQLite/Postgres.

## Demo tips
8 of the 32 seeded profiles have already liked you. The 3rd card (Ishaan) is one: swipe right to see "It's a match!". Desktop: use the buttons or the left/right arrow keys.

## API
| Route | Description |
|---|---|
| `GET /api/feed` | Profiles not yet swiped on |
| `POST /api/swipe` `{profileId, action: "like"\|"pass"}` | Records swipe, returns `{matched, profile}` |
| `GET /api/matches` | Mutual matches |
| `POST /api/reset` | Demo helper |

## Privacy design (the core Coy promise)
- The `likedMe` flag exists only server-side; `toPublic()` strips it from every response (feed, swipe, matches).
- `/swipe` returns a profile only when `matched` is true. A pass or one-sided like reveals nothing.
- Feed order is the fixed seed order, so ordering can't leak who liked you.
- Swipes are idempotent: a profile can't be swiped twice, and swiped profiles are filtered from `/feed` server-side.

## Part A: Two feature suggestions
*(Edit these after using the app yourself.)*

**1. Anonymous nudge.** Let a user send a content-free signal ("someone from your college is thinking about you") that never identifies the sender, capped per week. *Why:* crush apps go quiet for days. A privacy-safe nudge gives the other person a reason to return without breaking the promise that nothing is revealed unless mutual.

**2. Crush check-in and expiry.** Crushes added long ago get a gentle prompt to keep, pause or remove. *Why:* stale crushes occupy slots (the paid resource) and feelings change. It keeps slots meaningful, re-engages users, and avoids awkward late matches.

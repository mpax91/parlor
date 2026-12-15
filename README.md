# Parlor

Ad-free game room PWA: Solitaire, Blackjack, Texas Hold'em, Hearts, Daily word, Street Trader, Crossword, Perfect Season.

## Deploy (Cloudflare Pages)
1. Workers & Pages → Create → Pages → Connect to Git → this repo. Framework: None. Build command: (blank). Output directory: `/`.
2. Storage & Databases → KV → Create namespace `parlor-sync`.
3. Pages project → Settings → Bindings → Add → KV namespace → Variable name `PARLOR_SYNC` → namespace `parlor-sync` (Production). Redeploy.

`functions/api/sync.js` is the sync endpoint. Each device links with the code shown under Sync on the home screen.

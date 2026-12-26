# RoKo Challenge

Free cricket guessing game for WhatsApp groups: guess Rohit + Kohli's total runs in the next India match, closest guess wins bragging rights. No login, no money.

## How it works

1. Host creates a challenge and enters their guess.
2. Host shares the link in a WhatsApp group (or X/Threads poll with the link).
3. Friends open the link and enter their exact guess in under 20 seconds — no signup.
4. Ranking stays hidden until you guess, then unlocks.
5. After the match, the host enters the actual total and the result card goes back to the group.

## Run locally

```bash
npm install
npm test
npm run dev
```

## Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public site URL for share/OG previews |
| `MINDCASE_API_KEY` | Optional: Mindcase API for cricket buzz headlines (hidden if unset) |
| `NEXT_PUBLIC_MINDCASE_BADGE_SCRIPT` | Optional: Mindcase badge script URL |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional: durable storage (falls back to local file store) |

Built for the Mindcase Break the Feed challenge. Not affiliated with BCCI, ICC, or any player.

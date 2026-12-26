# RoKo Challenge — Architecture (27 Dec 2026)

How similar products are built, what RoKo does today, and the January plan.
Audience: Indian WhatsApp cricket fans, phone-first, 20-second guess, no login/money.
Matches: India vs Zimbabwe ODIs 3/6/9 Jan 2027, guesses lock 14:00 IST.

## How the reference products do it (patterns only)

- **Cricbuzz / ESPNcricinfo**: score is the UI; dense cards, live strip, share
  = link with rich OG preview (title = score line, image = match card).
- **Dream11 private leagues**: create contest → invite link/code → share on
  WhatsApp → friends join the private group. RoKo copies this loop without
  money/KYC: create challenge → `/c/{id}` link → WhatsApp → friend guesses.
- **Hotstar/broadcast**: scorebug lower-third, team-color chips, player stat
  cards. RoKo UI uses this visual language (typographic, no photos/logos).
- **Prediction/poll games (WhatsApp polls, Kahoot-style)**: one-tap quick
  picks, instant ranking reveal, result card forwarded back to the group.
- **Sharing mechanics that matter**: exactly one link in the WhatsApp message
  (two links = no preview), link on its own last line, OG title carries the
  hook (host's guess), 1200×630 OG image, native share sheet
  (`navigator.share`, text without link + `url` separately to avoid duplicate
  links), copy-link fallback, Telegram/X intent links.

## RoKo architecture today

```
WhatsApp group ──link──▶ /c/{id} (Next.js 16, Render free, Singapore)
                            │
   Browser (phone)          ├─ Server: generateMetadata + dynamic OG image
   ├─ React game UI         │   (host guess in title/card → WhatsApp preview)
   ├─ Mindcase badge.js     ├─ POST /api/challenge (create/guess/view/settle)
   │   start() on first     │   rate limit 30/min/IP, 2 KB body cap, hashed tokens
   │   form touch,          ├─ GET /api/buzz → Mindcase google/news, cached 6h
   │                         ├─ GET /api/pulse → Mindcase youtube/videos + twitter/tweets +
   │                         │    twitter/trends (India, cricket-filtered) + reddit/posts r/Cricket,
   │                         │    cached 6h, ~$0.09/refresh, hidden on failure (27 Dec)
   │   finish() on result   ├─ GET /api/health (storage mode probe)
   └─ Share: WhatsApp /     └─ Store: file (.data, ephemeral) OR Upstash Redis
       native / copy /          (env-switched, CAS via Lua, already coded)
       Telegram / X / card
```

- **Frontend**: Next.js 16 App Router, one client game component, server OG.
  No realtime sockets: ranking refreshes on guess/reload — right-sized for
  group scale (tens–hundreds per challenge); polling/SSE only if a challenge
  goes viral (see scaling).
- **Storage**: single JSON doc per challenge (`game-{id}`), compare-and-swap
  updates, acceptance-order picks, earliest-wins ties. File store = demo only
  (Render ephemeral disk wipes on restart/redeploy). **Upstash Redis free
  tier is the January store** — code already supports it via
  `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`; only env vars needed.
- **Identity/tokens**: no login. Random 32-byte token per player, only its
  SHA-256 digest stored; host token settles the result once, after lock.
  Nickname uniqueness per challenge (case/unicode-normalised).
- **Anti-bot**: Mindcase badge (Turnstile + scrambled IP) counts verified
  users; API rate limit; body-size/content-type checks; nickname validation.
  Badge exactly as instructed: script every page, `start()` when the main
  action starts (first form touch), `finish()` on result. No wait copy.
- **Caching**: Match buzz cached 6h in store with error backoff (Mindcase
  credit burn ≈ 4 calls/day). Static assets/OG home image cached by Next.
  Challenge pages are dynamic (OG must reflect live count/result).
- **Security**: CSP (self + Mindcase badge + Turnstile only), HSTS, nosniff,
  referrer/permissions policy, `poweredByHeader` off, tokens never in URLs.
- **Settle flow**: host enters actual Rohit+Kohli total after match (manual,
  labelled host-entered), winner computed server-side, result share card +
  WhatsApp text go back to the group. One settle only, host-token gated.
- **Notifications**: none server-side (no login/phone). The group itself is
  the notification channel: host forwards result card. Optional January:
  host reminder via calendar/WhatsApp manually on match days.

## Viral-spike scaling (January, within credit)

| Risk | Today | January fix | Cost |
|---|---|---|---|
| Render free sleep (~50s cold start) | demo only | smallest paid Render instance, cancel after 25 Jan | within $15 credit (verify price, stop if card charge) |
| Ephemeral file storage | data loss on restart | Upstash Redis free env vars | ₹0 |
| One challenge huge (10k picks) | JSON doc CAS retries | acceptable to ~thousands; shard only if proven | ₹0 |
| Ranking freshness | reload | add 15s poll on ranking view only if groups ask | ₹0 |
| Buzz API cost | 6h cache | keep; balance $19.978 at 26 Dec | ~$0.01/day |
| OG image generation | per-request render | Next caches; fine at group scale | ₹0 |
| Domain | onrender.com | Pintu's purchased domain + update Mindcase submission URL (editable) + `NEXT_PUBLIC_SITE_URL` | already paid |

## January checklist (ordered)

1. Upstash Redis free → Render env → verify `/api/health` shows `redis`.
2. Paid Render smallest plan within credit before 3 Jan; cancel after 25 Jan.
3. Custom domain → DNS → `NEXT_PUBLIC_SITE_URL` → update Mindcase submission
   link → re-verify badge counting on new domain (origin allowlist!).
4. One real phone guess → leaderboard count verified → only then promote.
5. Match days 3/6/9 Jan: host settles after match, result card to groups.
6. Keep live till winners 25 Jan 2027; Mindcase deadline 18 Jan 13:29 IST.

## 27 Dec adds: Daily + VS + Open Board + locked rescue
- `/daily`: 24 verified past ODIs rotate by IST date (answers server-only in
  lib/daily.ts with source URLs), instant grade, localStorage streak,
  Wordle share, aggregate count in store (`daily-YYYY-MM-DD`).
- VS: challenge `kind:'vs'`, server cap 2 picks, VS share text, rematch.
- `/board`: per-match public board (`board-{day}`), distribution buckets
  before guess, ranking after, no user settle (central settle pending).
- Locked challenge/board rescue to Daily/next match. Badge exact on all.

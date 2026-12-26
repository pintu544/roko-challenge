# RoKo UI research — patterns only, no copied assets (27 Dec 2026)

Sources searched: Cricbuzz design tokens/teardown, Dream11 UX teardown,
cricket broadcast scorebug/lower-third graphics, WhatsApp polls,
prediction-game / leaderboard podium patterns.

## What authentic cricket products do
- **Cricbuzz:** data-first scorecard cards, strong brand green header,
  score numbers biggest on screen, dense but scannable, small radius,
  status color-coded, match card = teams + score + status at a glance.
  Polls refreshed as first-class engagement. Lesson: the number IS the UI.
- **Dream11/My11Circle (visual only):** dark stadium backdrop, match
  cards with teams + start time + countdown urgency, player cards with
  one big stat, captain/vice-captain badges, thumb-reach CTA, progress/
  fill bars, celebration states. Lesson: countdown + player-card framing
  creates match-day energy. We take NO money/contest language.
- **Broadcast (JioHotstar/Star style scorebug):** lower-third bar —
  team color chips (IND blue / ZIM red-yellow), abbreviated names,
  tabular big numerals, overs/status strip, player stat lower-third
  (name + jersey number + one stat), FOUR/SIX/WICKET event popups,
  points-table rows with rank movement. Lesson: a scorebug strip +
  45/18 player lower-thirds instantly reads "live cricket" vs SaaS form.
- **WhatsApp polls:** native to chat, scannable options, vote counts,
  closure state with winner highlighted. Lesson: quick-pick chips
  (range taps) for speed, exact number still the real guess; result
  must surface as a shareable closure card.
- **Leaderboards:** top-3 podium (gold/silver/bronze, crown on #1),
  countdown above, clean rank table below, own row highlighted.
  Lesson: ranking should feel like a podium, not a plain list.

## RoKo translation (no logos, no player photos, no money)
1. Scorebug strip under hero: IND chip | vs | ZIM chip, ODI + date/city,
   lock time — broadcast lower-third, tabular numerals.
2. Player duel cards: ROHIT 45 + KOHLI 18 as typographic jersey cards
   with "+" between — player stat-card pattern without photos.
3. Guess = scoreboard number: bigger tabular input, quick-pick chips
   (80/110/137/160/200) poll-style tap-to-fill, +/- steppers.
4. Ranking podium: #1 crown/gold, #2/#3 raised blocks, own row blue,
   distance-to-actual after result.
5. Match buzz as news ticker cards with source label, not plain links.
6. Share section: WhatsApp-green primary, card preview framing.
Keep: Hinglish copy, 20-second flow, no login/money, badge start/finish.

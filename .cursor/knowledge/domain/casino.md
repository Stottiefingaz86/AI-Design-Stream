---
name: casino
description: Domain knowledge: the lobby, game tiles, game pages, demo play, sessions and what happens after a game. Site mechanisms read from code, demo numbers, open questions for product.
sources: [brain]
---
# Casino: lobby, games and sessions

What the brain knows about the lobby, game tiles, game pages, demo play, sessions and what happens after a game. Read it before designing anything that touches this area, together with the taste notes: `knowledge/chris-taste/GAME_INFO.md`, `knowledge/chris-taste/SEARCH.md`, `knowledge/chris-taste/MOBILE_CAROUSELS.md`.

## Rules of evidence
- **Site mechanism** (fact): what the live site's code does today. That is the generated section below, read from the demo site's journey maps, which cite their source files.
- **Demo number** (not a real term): amounts in the demo ($50 first deposit, $10 sessions, spins counts, claim amounts) are demo values. Never put one in a design as the real offer; ask product.
- **Unknown, so ask product**: anything not written here. Never make it up. Add the answer here when product gives it (with who and when).
- Product strategy comes first: `knowledge/product-strategy/BRIEF.md`, `KPIS.md` (0–7 days is the core focus; every bet matters).

## Notes (hand-written; add what we learn, newest last)
- _Nothing yet beyond the generated section._

## Open questions for product
- Where demo play is allowed (jurisdictions, logged out).
- Which games are Originals and which providers are featured.

<!-- generated:start · scripts/brain-domain.mjs — do not edit by hand; change the journey in the demo site -->
_Generated from the demo site's journey maps (19 journeys). Facts here are site mechanisms; amounts are demo numbers._

## How the live site works today

### Launch a casino game · `launch-game` (Play, V1)

**Goal:** From a tile to playing — logged out, with no money, and with money.
**Ways in:** Any game tile; Continue Playing; Search; A game’s own page

1. **The casino lobby** (Casino · Lobby). Player: Lands on Casino; Browses the rows or the Lobby · Slots · Live · Bonus Buy · Originals tabs. Site: Game of the Week up top, then Live Wins, Originals and the game rows.
2. **Logged out: the game page** (Game page). Player: Taps a tile. Site: Opens the game’s own page: art, how to play, RTP, Play for Real and Demo Play.
3. **Demo Play** (Game launcher · demo). Player: Taps Demo Play. Site: Opens with fun money: a Demo pill, no jackpot opt-in, no favourite.
4. **Logged in, $0** (Cashier). Player: Taps a tile with an empty balance. Site: V1–V3: the wallet opens instead of the game; V5 opens the game on an empty wallet.
   - ⚠ A player with $0 never sees the game on V1 — only the wallet
5. **With money: the launcher** (Full-screen launcher (always dark)). Player: Taps a tile; Plays. Site: A spinner on the tile for 1s, then the launcher; Header: title, jackpot opt-in and Jackpot Info, full screen, favourite, close; Saved as last played (Continue Playing). _Timing: 1s on the tile._

**Outcome:** In the game — or in the wallet if there’s no money.  **Next:** `play-session`
**Code:** `components/lumen/casino-game-tile.tsx`, `components/site/shell-context.tsx (launchGame)`, `components/lumen/game-launcher.tsx`

### Every bet matters: after a game · `play-session` (Play, V1)

**Goal:** Every casino session pays the player back: leave a game and rakeback lands, VIP progress goes up, and it’s all in VIP to claim.
**Ways in:** Closing any casino game

1. **Plays** (Game launcher). Player: Plays a casino game. Site: $10 a session in the demo, taken when they leave.
2. **Leaves — and it pays back** (Lobby · header). Player: Taps ✕; Watches the header. Site: The balance rolls down $10; Coins fly from the tile they played into the VIP crown; on impact +$1.72 Casino Rakeback and the crown pulses; Free-spins sessions burn 10 spins instead and leave the balance alone. _Timing: Coins 0.1s after close._
   - ⚠ No toast or amount — the coins and the crown are the only sign the bet earned something
   - ✉ Today · On site · Every session close: Coins into the crown — no words or amount
   - ✉ Suggested · On site · Every session close: A small chip by the crown: “+$1.72 Rakeback · 20% to Silver” — say what the bet earned
3. **VIP progress goes up** (Progress card · home, casino and VIP). Player: Sees the bar move. Site: +20% toward Silver on the same impact, “Just now” under the bar; Five sessions = Silver.
   - ⚠ Sports bets don’t count: a bet takes the stake but adds no rakeback and no VIP progress — “every bet matters” is casino-only in the demo
   - ✉ Suggested · Email · Weekly: “This week: $X rakeback ready, Y% to Silver” — with Claim
   - ✉ Suggested · Push · At 80% to the next tier: “One more session to Silver”
4. **It’s all in VIP** (VIP Hub). Player: Taps the crown (“3 rewards ready to claim”). Site: Casino Rakeback: Claim $1.72 — it grows with every session; The Bronze to Silver bar at 20%.
5. **Every 5th session: Silver** (Header crown · Intercom). Player: Keeps playing. Site: Progress hits 100% → Silver; the crown pulses and progress restarts toward Gold; Weekly Boost and Post-Monthly Reload unlock; $25 Level Up Bonus added; Intercom opens by itself: Laura congratulates, with Open VIP Hub.
   - ⚠ The level-up takes that session’s low-balance or “Tough run?” prompt

**Outcome:** Every session leaves rakeback to claim and VIP closer.  **Next:** `rakeback`, `vip-level-up`
**Code:** `components/site/shell-context.tsx (closeGameLauncher, SESSION_RAKEBACK_AMOUNT, SESSION_VIP_PROGRESS_BUMP, spendBalance)`, `lib/lumen/vip-celebrate.ts`

### Free spins · `free-spins` (Keep, V1)

**Goal:** Where free spins come from, how they’re played, and when they run out.
**Ways in:** First deposit: 100; Low-balance reload: 50; Daily Spin: 10

1. **Granted** (Toast · VIP Hub). Player: Sees the toast. Site: A Free Spins row on Chicken with the spins left.
   - ⚠ A reload adds to the spins left; a Daily Spin win replaces them
2. **Play** (VIP Hub · Free Spins). Player: Taps Play. Site: Opens Chicken in free-spins mode — no stake, no balance check.
3. **Burn** (Lobby). Player: Closes the game. Site: 10 spins used per session; the balance doesn’t move; Started outside the casino: lands on /casino after closing.
4. **Run out** (VIP Hub). Player: —. Site: The row disappears at 0.

**Outcome:** Spins played; the row clears at zero.  **Next:** `play-session`
**Code:** `components/site/shell-context.tsx (grantWelcomeFreeSpins, insertFreeSpinsRow, resolveDailySpin, claimVipReward)`, `lib/lumen/vip-hub.ts`

### Daily Spin · `daily-spin` (Keep, V1)

**Goal:** A free spin a day: a reason to come back.
**Ways in:** Opens after login; VIP Hub: “Available now”; Notification: “Daily Spin available!”

1. **Spin offered** (Daily Spin modal). Player: Taps Spin now; Or closes it. Site: “Your daily spin is ready”.
   - ✉ Today · On site · After every log-in: The Daily Spin opens; “Daily Spin available!” in notifications
2. **Wheel lands** (Daily Spin modal · wheel). Player: Watches the wheel. Site: Four outcomes: Mini $5 · Minor miss · Major 10 Free Spins · Mega $100.
3. **Prize** (Modal · toast · VIP Hub). Player: Taps Done. Site: Cash: celebration, then the balance rolls up; 10 Free Spins: a Free Spins row with Play; Miss: “Nothing this time”, no toast. _Timing: Balance after 3s._
   - ⚠ Free Spins from the wheel replace the Free Spins row — welcome spins still unused are lost
4. **Come back tomorrow** (VIP Hub · Daily Spin row). Player: —. Site: Row: “Come back tomorrow”; The notification is marked read.
   - ✉ Suggested · Push · 24h after the last spin: “Your Daily Spin is ready”
   - ✉ Suggested · SMS · Day 3 without a visit: “<nickname>, 3 Daily Spins missed — today’s is waiting.” _(needs: A mobile number)_

**Outcome:** Prize credited; the next spin is tomorrow.  **Next:** `free-spins`
**Code:** `components/lumen/daily-spin-modal.tsx`, `lib/lumen/daily-spin.ts`, `components/site/shell-context.tsx (resolveDailySpin)`
<!-- generated:end -->

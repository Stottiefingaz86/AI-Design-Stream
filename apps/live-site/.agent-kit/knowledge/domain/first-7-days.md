---
name: first-7-days
description: Domain knowledge: the 0–7 day window: first visit, join, first deposit (FTD), first sessions, the second deposit, churn and coming back. Site mechanisms read from code, demo numbers, open questions for product.
sources: [brain]
---
# The first 7 days (core focus)

What the brain knows about the 0–7 day window: first visit, join, first deposit (FTD), first sessions, the second deposit, churn and coming back. Read it before designing anything that touches this area, together with the taste notes: `knowledge/chris-taste/JOURNEYS.md`, `knowledge/chris-taste/SURFACES.md`.

## Rules of evidence
- **Site mechanism** (fact): what the live site's code does today. That is the generated section below, read from the demo site's journey maps, which cite their source files.
- **Demo number** (not a real term): amounts in the demo ($50 first deposit, $10 sessions, spins counts, claim amounts) are demo values. Never put one in a design as the real offer; ask product.
- **Unknown, so ask product**: anything not written here. Never make it up. Add the answer here when product gives it (with who and when).
- Product strategy comes first: `knowledge/product-strategy/BRIEF.md`, `KPIS.md` (0–7 days is the core focus; every bet matters).

## Notes (hand-written; add what we learn, newest last)
- _Nothing yet beyond the generated section._

## Open questions for product
- The real first-week CRM schedule and who owns it.
- Which 0–7 day KPI matters most this period (FTD rate, second deposit, D7 retention)?

<!-- generated:start · scripts/brain-domain.mjs — do not edit by hand; change the journey in the demo site -->
_Generated from the demo site's journey maps (19 journeys). Facts here are site mechanisms; amounts are demo numbers._

## The first 7 days, phase by phase

- **Day 0 · Arrive** — First visit, logged out Journeys: `first-visit`.
- **Day 0 · Join** — An account, and the offer Journeys: `sign-up`, `sign-up-social`, `welcome-bonus`.
- **Day 0 · First deposit** — $50 in, 100 Free Spins Journeys: `first-deposit`, `free-spins`.
- **First sessions** — Games, rakeback, Silver Journeys: `launch-game`, `play-session`, `rakeback`, `vip-level-up`.
- **When it goes badly** — Rescue and the second deposit Journeys: `churn-rescue`, `low-balance`, `second-deposit`.
- **Days 1–7 · Coming back** — Back in, rewards, friends Journeys: `log-in`, `daily-spin`, `rewards`, `refer-a-friend`. Gap: Away on days 2–7: nothing reaches the player — no email, push or SMS, no day-3 or day-7 offer.

## How the live site works today

### First visit: the homepage · `first-visit` (Arrive, V1)

**Goal:** A first-time visitor lands logged out — everything they see before they join.
**Ways in:** Typing the address or a search result; Any link to the homepage

1. **Arrives** (Logo loader → Home). Player: Opens the site. Site: The BetOnline logo plays at least two loops before the page shows; Hero: “Built for winners. Your next great moment starts here.” with Register and Log in. _Timing: At least 4.8s of logo._
   - ⚠ Every first visit waits at least 4.8s behind the logo, even when the page is already ready
2. **Reads the offers** (Home · offer cards). Player: Swipes the offer cards. Site: Why us: crypto deposits, VIP rewards, high limits, fast payouts, safe & secure; Cards: 100 Welcome Free Spins · Instant VIP Match · Casino Rakeback · $25k Daily Race · Cash Boosts.
   - ⚠ The homepage offers 100 Free Spins; the welcome screen after joining also promises $250 in Free Sports Bets
   - ✉ Suggested · On site · After 20s on the homepage, logged out: Slide-in: “100 Welcome Free Spins — join in under a minute” with Join
3. **Browses games and sports** (Home · Live Wins, Originals, Top 10). Player: Scrolls; Can open a game page without an account. Site: Live Wins, Top Markets, Originals, Trending Sports, Top 10 Games this week, Providers, Jackpots, Live Casino.
4. **Taps Join** (Join form). Player: Taps Join in the header or Register in the hero. Site: The join form opens over the page.
   - ✉ Suggested · On site · Closes the join form without finishing: Bar under the header: “Your 100 Free Spins are one step away” with Finish joining

**Outcome:** On the join form — or gone.  **Next:** `sign-up`, `sign-up-social`, `launch-game`
**Code:** `app/layout.tsx (#site-boot-loader)`, `components/site/site-arrival-loader.tsx`, `components/lumen/homepage-lobby-page.tsx`

### The first 7 days · `first-week` (Keep, V1)

**Goal:** Everything the demo does to keep a new player in week one — and where it goes quiet.
**Ways in:** Signing up

1. **Day 0 · Join** (Welcome · wallet · Intercom). Player: Signs up; Deposits — or leaves. Site: Welcome offer on screen and in the wallet; Leaves empty: Laura’s “Deposit now” in Intercom.
2. **Day 0 · First deposit** (Toast · VIP Hub). Player: Deposits. Site: 100 Free Spins on Chicken.
3. **First sessions** (Lobby · VIP crown). Player: Plays. Site: Rakeback after every session; +20% VIP progress each; 5th session: Silver, $25 Level Up Bonus, two rewards unlock, Laura congratulates.
4. **When it goes badly** (Toast · “Tough run?”). Player: Loses. Site: Under $10 after a session: 50 Free Spins on the next deposit; 3 losses in a row: other games or a deposit with 50 Free Spins (again at 20 losses).
5. **Coming back** (Daily Spin · notifications). Player: Logs in on another day. Site: Daily Spin opens after every login; “Daily Spin available!” in notifications.
6. **Days 2–7 away** (Nothing reaches the player). Player: Doesn’t come back. Site: Not in the demo: no email, push or SMS; no day-3 or day-7 offer; nothing fires on a timer.
   - ⚠ Every retention touch needs the player to come back first — the gap behind 7-day churn
   - ✉ Suggested · Push · Day 2: “Your Daily Spin is ready”
   - ✉ Suggested · Email · Day 3: What they have: rakeback to claim, free spins left, % to Silver
   - ✉ Suggested · SMS · Day 5: A reload offer with a deadline _(needs: A mobile number)_
   - ✉ Suggested · Email · Day 7: “Your first week”: games played, rakeback earned, how close Silver is

**Outcome:** Strong while the player is on the site; silent once they leave.  **Next:** `churn-rescue`, `second-deposit`, `daily-spin`
**Code:** `components/site/shell-context.tsx`, `components/site/intercom-fab.tsx`, `components/site/churn-rescue-modal.tsx`, `lib/lumen/daily-spin.ts`
<!-- generated:end -->

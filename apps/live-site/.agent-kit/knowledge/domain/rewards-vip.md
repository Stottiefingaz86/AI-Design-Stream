---
name: rewards-vip
description: Domain knowledge: rakeback, VIP progress and levels, claims, churn rescue and refer a friend ("every bet matters"). Site mechanisms read from code, demo numbers, open questions for product.
sources: [brain]
---
# Rewards and VIP

What the brain knows about rakeback, VIP progress and levels, claims, churn rescue and refer a friend ("every bet matters"). Read it before designing anything that touches this area, together with the taste notes: `knowledge/chris-taste/SURFACES.md`, `knowledge/chris-taste/JOURNEYS.md`.

## Rules of evidence
- **Site mechanism** (fact): what the live site's code does today. That is the generated section below, read from the demo site's journey maps, which cite their source files.
- **Demo number** (not a real term): amounts in the demo ($50 first deposit, $10 sessions, spins counts, claim amounts) are demo values. Never put one in a design as the real offer; ask product.
- **Unknown, so ask product**: anything not written here. Never make it up. Add the answer here when product gives it (with who and when).
- Product strategy comes first: `knowledge/product-strategy/BRIEF.md`, `KPIS.md` (0–7 days is the core focus; every bet matters).

## Notes (hand-written; add what we learn, newest last)
- _Nothing yet beyond the generated section._

## Open questions for product
- Real rakeback rate and when it pays.
- VIP tier thresholds and level-up rewards.
- Refer-a-friend reward and qualifying rules.

<!-- generated:start · scripts/brain-domain.mjs — do not edit by hand; change the journey in the demo site -->
_Generated from the demo site's journey maps (19 journeys). Facts here are site mechanisms; amounts are demo numbers._

## How the live site works today

### Rakeback · `rakeback` (Keep, V1)

**Goal:** Cash back on play: earned every session, claimed in VIP.
**Ways in:** Closing any game; VIP Hub

1. **Earn** (Lobby · VIP crown). Player: Closes a game. Site: Coins fly from the tile to the crown; the crown shakes; +$1.72 to Casino Rakeback; the row turns claimable.
   - ⚠ No toast when it lands — the coins and the shake are the only signal
   - ✉ Suggested · Push · When unclaimed rakeback passes $5: “$5.16 Casino Rakeback ready to claim”
2. **See it** (VIP Hub · Casino Rakeback). Player: Opens VIP. Site: The amount grows with every session.
3. **Claim** (VIP Hub · reward row). Player: Taps Claim. Site: Row goes to “landing”; confetti and sound from the button; Toast, then the balance rolls up. _Timing: Balance after 3s._

**Outcome:** Rakeback moved into the balance.  **Next:** `rewards`
**Code:** `components/site/shell-context.tsx (closeGameLauncher, claimVipReward)`, `lib/lumen/vip-celebrate.ts`

### VIP rewards · `rewards` (Keep, V1)

**Goal:** What’s in VIP, what’s ready, and what unlocks later.
**Ways in:** VIP crown in the header; Laura’s Open VIP Hub after a level-up

1. **Open VIP** (VIP Hub). Player: Scans the rewards. Site: Ready: Daily Spin, Birthday, Rakeback once earned, Free Spins after a deposit; Not yet: Refer a Friend, Monthly Reloads; Locked until Silver: Weekly Boost, Post-Monthly Reload; Monthly and Post-Monthly Boost locked.
2. **Claim** (VIP Hub · reward row). Player: Taps Claim. Site: Confetti and sound from the button; toast; balance rolls up; Reloads cool down (“3 of 3 claimed”, 10 days).

**Outcome:** Rewards claimed; balance and free spins updated.  **Next:** `daily-spin`, `free-spins`
**Code:** `lib/lumen/vip-hub.ts`, `components/site/shell-context.tsx (claimVipReward)`, `components/site/vip-hub-sheet.tsx`

### VIP level up: Bronze → Silver · `vip-level-up` (Keep, V1)

**Goal:** Five cash sessions take a new player from Bronze to Silver — the first big moment after the first deposit.
**Ways in:** Closing a cash game

1. **Progress every session** (Header VIP crown · progress bars). Player: Plays and closes a game. Site: +20% VIP progress per cash session; coins fly into the crown and it shakes; +$1.72 Casino Rakeback each time.
2. **Hits 100%: Silver** (Header crown · progress). Player: Closes the 5th cash session. Site: Progress lands on 100%; the crown pulses and turns Silver, then progress restarts: “Silver to Gold · 0%”; Post-Monthly Reload and Weekly Boost unlock; a $25 Level Up Bonus is added to VIP.
   - ⚠ The level-up replaces the low-balance and “Tough run?” prompts that session — even at $0
   - ⚠ A “Congratulations” level-up modal exists in the code, but nothing opens it — Laura’s message is the only celebration
3. **Laura congratulates** (Intercom, opened by itself). Player: Reads it; Taps Open VIP Hub. Site: 0.8s after the level-up, Intercom opens with a pop: “Congrats, <nickname>! You just leveled up to Silver”; Lists Post-Monthly Reload, Weekly Boost and Level Up Bonus · $25.00; “Claim your level-up bonus in VIP Hub whenever you’re ready.”.
   - ✉ Today · Intercom · 0.8s after the level-up (opens by itself): Laura’s congrats with the three unlocks and Open VIP Hub
   - ✉ Suggested · Email · Within 1 minute: “You’re Silver” — Level Up Bonus $25, Weekly Boost, Post-Monthly Reload
4. **Claim the $25** (VIP Hub). Player: Taps Claim $25.00. Site: Level Up Bonus sits at the top; below it Weekly Boost (Claim $15.00) and Post-Monthly Reload (Claim $1.00) are open; Claimed once — it doesn’t come back when the hub reopens.
   - ✉ Suggested · Push · 24h if the $25 is unclaimed: “Your $25 Level Up Bonus is waiting”

**Outcome:** Silver, with $25 and two new rewards.  **Next:** `rewards`, `rakeback`
**Code:** `components/site/shell-context.tsx (closeGameLauncher, promoteToSilver, SESSION_VIP_PROGRESS_BUMP)`, `components/site/vip-level-up-modal.tsx`, `lib/lumen/vip-hub.ts (VIP_SILVER_UNLOCKED_LABELS)`

### Tough run: churn rescue · `churn-rescue` (Keep, V1)

**Goal:** Catch a new player on a losing run before they leave: another game, or a deposit with 50 Free Spins.
**Ways in:** Closing a 3rd cash session in a row; 20 sessions in total

1. **Third loss in a row** (Game launcher). Player: Closes a 3rd cash session in a row. Site: Every cash session counts as a loss in the demo; free-spins sessions don’t count.
   - ⚠ No session is ever a win in the demo, so every 3rd close counts as a losing run
2. **“Tough run?”** (Modal). Player: Reads it. Site: “Keep playing · Tough run? Try one of these next, or deposit and get 50 Free Spins.”; A grid of Originals; Deposit & Get 50 Free Spins; Maybe later. _Timing: 0.9s after close._
   - ⚠ Skipped when a level-up is due that session
   - ✉ Today · On site · 0.9s after a 3rd loss in a row: Other Originals, or 50 Free Spins on a deposit
3. **Picks another game** (Game launcher). Player: Taps an Original in the grid. Site: The modal closes and that game opens.
4. **Or deposits** (Wallet). Player: Taps Deposit & Get 50 Free Spins. Site: The wallet opens with the 50 Free Spins offer armed — see Second deposit.
   - ✉ Suggested · Email · 1h after Maybe later, if they left: “A different game? Try these Originals — 50 Free Spins on your next deposit”
   - ✉ Suggested · Push · Next day: “Fresh start: your Daily Spin and 50 Free Spins are ready”
5. **Once more at 20** (Modal). Player: Keeps playing. Site: Shown once more at 20 sessions in total, then not again that login.
   - ⚠ Between those two, only the low-balance toast speaks — and only under $10

**Outcome:** Still playing — on another game, or with 50 Free Spins.  **Next:** `second-deposit`, `low-balance`
**Code:** `components/site/shell-context.tsx (LOSS_STREAK_FOR_CHURN, LOSS_TOTAL_FOR_SECOND_CHURN)`, `components/site/churn-rescue-modal.tsx`

### Refer a friend · `refer-a-friend` (Keep, V1)

**Goal:** Share a link and earn commission when friends play.
**Ways in:** Promotions → Refer a Friend; Account menu → Refer a Friend; Footer → Refer a Friend; VIP Hub → Refer a Friend row

1. **Open Refer-A-Friend** (Promotions · Refer-A-Friend). Player: Opens it from Promotions, the account menu or the footer. Site: The referral link, a Claim button, and totals: Referrals Sent, Joined, Lifetime Commission; A table of referrals: registered, VIP, deposited, wagered, rate (10%), claimed, commission.
   - ⚠ A brand-new player sees sample numbers that aren’t theirs: 79 referrals, 10 joined, $20,000 commission
2. **Share the link** (Share to Link · X · email). Player: Copies the link, posts on X, or emails a friend (first name and email). Site: Copy turns to “Copied”.
   - ✉ Suggested · Email · Day 5, after a first deposit: “Invite a friend — earn 10% of what they wager”
3. **Commission ready** (VIP Hub · Refer a Friend). Player: Opens VIP. Site: The first share makes $40 commission claimable: “Commission ready”; the crown pulses.
   - ⚠ In the demo the commission comes from sharing — before any friend joins or bets
4. **Claim** (VIP Hub). Player: Taps Claim. Site: Confetti and sound; the balance rolls up.

**Outcome:** Link shared, commission claimed.  **Next:** `rewards`
**Code:** `components/lumen/refer-a-friend-page.tsx`, `lib/lumen/refer-a-friend.ts`, `components/site/shell-context.tsx (earnReferShare)`, `lib/lumen/vip-hub.ts (RAF_SHARE_COMMISSION)`
<!-- generated:end -->

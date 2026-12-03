---
name: comms
description: Domain knowledge: what reaches the player, on which channel and when; today vs suggested. Site mechanisms read from code, demo numbers, open questions for product.
sources: [brain]
---
# Comms: email, SMS, push, on-site and Intercom

What the brain knows about what reaches the player, on which channel and when; today vs suggested. Read it before designing anything that touches this area, together with the taste notes: `knowledge/chris-taste/JOURNEYS.md`, `knowledge/chris-taste/COPY.md`.

## Rules of evidence
- **Site mechanism** (fact): what the live site's code does today. That is the generated section below, read from the demo site's journey maps, which cite their source files.
- **Demo number** (not a real term): amounts in the demo ($50 first deposit, $10 sessions, spins counts, claim amounts) are demo values. Never put one in a design as the real offer; ask product.
- **Unknown, so ask product**: anything not written here. Never make it up. Add the answer here when product gives it (with who and when).
- Product strategy comes first: `knowledge/product-strategy/BRIEF.md`, `KPIS.md` (0–7 days is the core focus; every bet matters).

## Notes (hand-written; add what we learn, newest last)
- _Nothing yet beyond the generated section._

## Open questions for product
- Which CRM tools send email, SMS and push today, and who approves copy.
- Opt-in and frequency rules per channel.

<!-- generated:start · scripts/brain-domain.mjs — do not edit by hand; change the journey in the demo site -->
_Generated from the demo site's journey maps (19 journeys). Facts here are site mechanisms; amounts are demo numbers._

## Every message, by journey and step

### First visit: the homepage · `first-visit`
- **Reads the offers** · Suggested · On site · After 20s on the homepage, logged out: Slide-in: “100 Welcome Free Spins — join in under a minute” with Join
- **Taps Join** · Suggested · On site · Closes the join form without finishing: Bar under the header: “Your 100 Free Spins are one step away” with Finish joining

### Sign up · `sign-up`
- **Join form** · Suggested · Email · 1h after the email is entered, if the account isn’t finished: “Finish your account — your 100 Free Spins are waiting.” One button back to Verify _(needs: The email kept from step 1)_
- **You’re in** · Suggested · Email · Within 1 minute: Welcome, <nickname>: the offer, how to deposit with crypto in 2 minutes, and what VIP gives from the first game
- **You’re in** · Suggested · SMS · Within 1 minute: “Welcome to BetOnline, <nickname>. 100 Free Spins on your first deposit.” _(needs: A mobile number (optional at Verify))_

### Sign up with socials · `sign-up-social`
- **You’re in** · Suggested · Email · Within 1 minute: Same welcome email, using the name from Google/Telegram

### Welcome bonus · `welcome-bonus`
- **See the offer** · Today · On site · On the welcome screen and in the wallet: “$250 in Free Sports Bets + 100 Free Spins”
- **Leaves without depositing** · Today · Intercom · 2.5s after closing the wallet with $0: Laura’s welcome, using the nickname, with Deposit now
- **Leaves without depositing** · Suggested · Push · 1h with no deposit: “Your 100 Free Spins are waiting — deposit with crypto in 2 minutes”
- **Leaves without depositing** · Suggested · SMS · 3h with no deposit: “<nickname>, 100 Free Spins on your first deposit. Tap to finish.” _(needs: A mobile number)_
- **Leaves without depositing** · Suggested · Email · Day 1 with no deposit: A 60-second crypto deposit guide, with the offer
- **Leaves without depositing** · Suggested · Email · Day 3 with no deposit: “Still yours: 100 Free Spins + Casino Rakeback from your first game”
- **Bonus lands** · Today · On site · On credit: “Deposit has arrived! $50.00 credited · 100 Free Spins ready — play now.”

### First deposit · `first-deposit`
- **Send and wait** · Today · On site · While it confirms (8s in the demo): Live tracker: waiting → detected → confirming → confirmed
- **Send and wait** · Suggested · Push · On credit, if they left the page: “$50 credited — your 100 Free Spins are ready”
- **Credited** · Today · On site · On credit: Toast with the amount and the 100 Free Spins
- **Credited** · Suggested · Email · Within 1 minute: Receipt + “Play your 100 Free Spins on Chicken” + how rakeback and VIP work

### Second deposit + 50 Free Spins · `second-deposit`
- **The offer: “Tough run?”** · Today · On site · 0.9s after a 3rd loss in a row: “Tough run?” — another Original, or 50 Free Spins on a deposit
- **Or: Maybe later — and no offer again** · Suggested · On site · The first close at $0: Show the 50 Free Spins offer at $0 too — today the level-up or a plain wallet takes its place
- **Or: Maybe later — and no offer again** · Suggested · Email · 10 min after hitting $0: “50 Free Spins on your next deposit — for the next 24h”
- **Or: Maybe later — and no offer again** · Suggested · Push · Next day, still at $0: “Your 50 Free Spins offer ends tonight”
- **Or: Maybe later — and no offer again** · Suggested · SMS · Day 2 at $0: “<nickname>, 50 Free Spins on your next deposit. Ends today.” _(needs: A mobile number)_

### Every bet matters: after a game · `play-session`
- **Leaves — and it pays back** · Today · On site · Every session close: Coins into the crown — no words or amount
- **Leaves — and it pays back** · Suggested · On site · Every session close: A small chip by the crown: “+$1.72 Rakeback · 20% to Silver” — say what the bet earned
- **VIP progress goes up** · Suggested · Email · Weekly: “This week: $X rakeback ready, Y% to Silver” — with Claim
- **VIP progress goes up** · Suggested · Push · At 80% to the next tier: “One more session to Silver”

### Rakeback · `rakeback`
- **Earn** · Suggested · Push · When unclaimed rakeback passes $5: “$5.16 Casino Rakeback ready to claim”

### VIP level up: Bronze → Silver · `vip-level-up`
- **Laura congratulates** · Today · Intercom · 0.8s after the level-up (opens by itself): Laura’s congrats with the three unlocks and Open VIP Hub
- **Laura congratulates** · Suggested · Email · Within 1 minute: “You’re Silver” — Level Up Bonus $25, Weekly Boost, Post-Monthly Reload
- **Claim the $25** · Suggested · Push · 24h if the $25 is unclaimed: “Your $25 Level Up Bonus is waiting”

### Tough run: churn rescue · `churn-rescue`
- **“Tough run?”** · Today · On site · 0.9s after a 3rd loss in a row: Other Originals, or 50 Free Spins on a deposit
- **Or deposits** · Suggested · Email · 1h after Maybe later, if they left: “A different game? Try these Originals — 50 Free Spins on your next deposit”
- **Or deposits** · Suggested · Push · Next day: “Fresh start: your Daily Spin and 50 Free Spins are ready”

### Low balance and losing runs · `low-balance`
- **Balance under $10** · Today · On site · 0.9s after a close under $10: “Balance running low · 50 Free Spins on your next deposit”

### Daily Spin · `daily-spin`
- **Spin offered** · Today · On site · After every log-in: The Daily Spin opens; “Daily Spin available!” in notifications
- **Come back tomorrow** · Suggested · Push · 24h after the last spin: “Your Daily Spin is ready”
- **Come back tomorrow** · Suggested · SMS · Day 3 without a visit: “<nickname>, 3 Daily Spins missed — today’s is waiting.” _(needs: A mobile number)_

### Refer a friend · `refer-a-friend`
- **Share the link** · Suggested · Email · Day 5, after a first deposit: “Invite a friend — earn 10% of what they wager”

### The first 7 days · `first-week`
- **Days 2–7 away** · Suggested · Push · Day 2: “Your Daily Spin is ready”
- **Days 2–7 away** · Suggested · Email · Day 3: What they have: rakeback to claim, free spins left, % to Silver
- **Days 2–7 away** · Suggested · SMS · Day 5: A reload offer with a deadline _(needs: A mobile number)_
- **Days 2–7 away** · Suggested · Email · Day 7: “Your first week”: games played, rakeback earned, how close Silver is
<!-- generated:end -->

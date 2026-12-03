---
name: cashier
description: Domain knowledge: the wallet, crypto deposits, the welcome offer, reloads and low balance. Site mechanisms read from code, demo numbers, open questions for product.
sources: [brain]
---
# Cashier: deposits and bonuses

What the brain knows about the wallet, crypto deposits, the welcome offer, reloads and low balance. Read it before designing anything that touches this area, together with the taste notes: `knowledge/chris-taste/SURFACES.md`, `knowledge/chris-taste/COPY.md`.

## Rules of evidence
- **Site mechanism** (fact): what the live site's code does today. That is the generated section below, read from the demo site's journey maps, which cite their source files.
- **Demo number** (not a real term): amounts in the demo ($50 first deposit, $10 sessions, spins counts, claim amounts) are demo values. Never put one in a design as the real offer; ask product.
- **Unknown, so ask product**: anything not written here. Never make it up. Add the answer here when product gives it (with who and when).
- Product strategy comes first: `knowledge/product-strategy/BRIEF.md`, `KPIS.md` (0–7 days is the core focus; every bet matters).

## Notes (hand-written; add what we learn, newest last)
- _Nothing yet beyond the generated section._

## Open questions for product
- The real welcome offer: the homepage says 100 Free Spins, the welcome screen also promises $250 Free Sports Bets. Which is right, and the terms?
- Reload / second-deposit offer terms.
- Minimum deposit per coin and the fiat methods.

<!-- generated:start · scripts/brain-domain.mjs — do not edit by hand; change the journey in the demo site -->
_Generated from the demo site's journey maps (19 journeys). Facts here are site mechanisms; amounts are demo numbers._

## How the live site works today

### Welcome bonus · `welcome-bonus` (Fund, V1)

**Goal:** Turn a new, empty account into a first deposit with the welcome offer.
**Ways in:** The welcome screen after sign up; The wallet that opens next; Laura in Intercom

1. **See the offer** (Welcome screen · wallet offer card). Player: Reads the offer; Can dismiss the card in the wallet. Site: “$250 in Free Sports Bets + 100 Free Spins” on the welcome screen and as a card in the wallet.
   - ⚠ The deposit credits the 100 Free Spins only — the $250 in free sports bets is never given in the demo
   - ✉ Today · On site · On the welcome screen and in the wallet: “$250 in Free Sports Bets + 100 Free Spins”
2. **Leaves without depositing** (Intercom · Laura). Player: Closes the wallet with $0; Taps Deposit now on Laura’s card. Site: Laura’s welcome alert in Intercom, using the nickname; Deposit now reopens the wallet.
   - ⚠ Not shown once a deposit is on its way or credited
   - ✉ Today · Intercom · 2.5s after closing the wallet with $0: Laura’s welcome, using the nickname, with Deposit now
   - ✉ Suggested · Push · 1h with no deposit: “Your 100 Free Spins are waiting — deposit with crypto in 2 minutes”
   - ✉ Suggested · SMS · 3h with no deposit: “<nickname>, 100 Free Spins on your first deposit. Tap to finish.” _(needs: A mobile number)_
   - ✉ Suggested · Email · Day 1 with no deposit: A 60-second crypto deposit guide, with the offer
   - ✉ Suggested · Email · Day 3 with no deposit: “Still yours: 100 Free Spins + Casino Rakeback from your first game”
3. **Bonus lands** (Toast · VIP Hub). Player: Deposits. Site: On credit: 100 Free Spins on Chicken added to VIP rewards; The offer card goes; Laura’s pitch is cancelled.
   - ✉ Today · On site · On credit: “Deposit has arrived! $50.00 credited · 100 Free Spins ready — play now.”

**Outcome:** A funded account with 100 welcome Free Spins.  **Next:** `first-deposit`, `free-spins`
**Code:** `components/site/auth-modal.tsx (JoinWelcomePanel)`, `components/site/cashier-sheet.tsx`, `components/site/intercom-fab.tsx`, `lib/lumen/vip-hub.ts (WELCOME_FREE_SPINS)`

### First deposit · `first-deposit` (Fund, V1)

**Goal:** A new player funds the account.
**Ways in:** Wallet opens after sign up; Laura’s “Deposit now”; Balance in the header

1. **Pick a method** (Cashier · Deposit). Player: Chooses Crypto, Credit Card or Others. Site: Crypto lists the coins (Bitcoin, Ethereum, Litecoin, USD Coin, Tether…); Welcome offer card at the bottom.
   - ⚠ Credit Card asks for billing details first: first name, last name, address, city, state, zip, mobile
   - ⚠ Card deposits are $25 to $500
2. **Crypto address** (Cashier · Bitcoin). Player: Picks Bitcoin; Copies the address. Site: QR code, the address with a copy button, the network, and a USD converter.
3. **Send and wait** (Cashier · deposit tracker). Player: Copies the address and sends (crypto) or taps Deposit (card); Can close the wallet. Site: Waiting → detected → confirming 0/2 → 1/2 → confirmed 2/2; With the wallet closed, a balance toast mirrors the progress. _Timing: 2s · 3.5s · 5.5s · 8s._
   - ⚠ The progress toast can’t be dismissed until it lands
   - ✉ Today · On site · While it confirms (8s in the demo): Live tracker: waiting → detected → confirming → confirmed
   - ✉ Suggested · Push · On credit, if they left the page: “$50 credited — your 100 Free Spins are ready”
4. **Credited** (Toast · header balance · VIP). Player: Sees the credit and the free spins. Site: Deposit toast with the free spins; Balance rolls up by the amount (crypto demo: $50); VIP crown pulses.
   - ✉ Today · On site · On credit: Toast with the amount and the 100 Free Spins
   - ✉ Suggested · Email · Within 1 minute: Receipt + “Play your 100 Free Spins on Chicken” + how rakeback and VIP work

**Outcome:** Money in the account, ready to play.  **Next:** `launch-game`, `free-spins`
**Code:** `components/site/cashier-sheet.tsx`, `components/site/shell-context.tsx (startDepositTracking, completeDepositCredit)`

### Second deposit + 50 Free Spins · `second-deposit` (Fund, V1)

**Goal:** Bring a first depositor back to deposit again, with 50 Free Spins on the next deposit when the run goes badly.
**Ways in:** “Tough run?” after 3 losses in a row; The “Balance running low” toast (under $10); A game tapped at $0 (no offer)

1. **First deposit spent** (Lobby · header balance). Player: Plays cash sessions. Site: The first deposit is $50 in the demo; every cash session takes $10; Free-spins sessions don’t touch the balance or count as losses.
2. **The offer: “Tough run?”** (Modal). Player: Closes a 3rd session in a row. Site: “Tough run? Try one of these next, or deposit and get 50 Free Spins.” — a grid of Originals, Deposit & Get 50 Free Spins, Maybe later. _Timing: 0.9s after the 3rd close._
   - ⚠ For a $50 depositor this is the only second-deposit offer they’ll see — see the last step
   - ✉ Today · On site · 0.9s after a 3rd loss in a row: “Tough run?” — another Original, or 50 Free Spins on a deposit
3. **Takes it** (Wallet). Player: Taps Deposit & Get 50 Free Spins; Taps Crypto to start a new deposit. Site: The wallet opens with the offer armed.
   - ⚠ Blocker: the wallet reopens on the first deposit’s “Deposit confirmed · $50.00”, and picking any coin shows that same screen again — a second crypto deposit can’t start
   - ⚠ It only clears if the player tapped Use Free Spins or Discover after the first deposit; closing the wallet (the usual move) leaves it stuck
   - ⚠ Nothing on that screen mentions the 50 Free Spins
4. **Deposits again** (Wallet · confirmed). Player: Picks a coin and sends. Site: When it can start: the credit adds 50 reload Free Spins (not the welcome 100), on top of any spins left; The loss streak resets.
   - ⚠ Not reachable in the demo after the wallet was closed on the first deposit — see Takes it
5. **Spins ready** (VIP Hub · Free Spins). Player: Opens VIP and plays the spins. Site: The Free Spins row on Chicken shows the spins left.
6. **Or: Maybe later — and no offer again** (Lobby → wallet). Player: Taps Maybe later; Plays sessions 4 and 5; Taps a game at $0. Site: Session 4 ends on exactly $10 — not under $10, so no “Balance running low” toast; Session 5 hits $0, but the Silver level-up takes that session’s prompt; At $0 a game opens the wallet instead — a plain one, with no 50 Free Spins.
   - ⚠ With $50 in, “Balance running low” never shows at all
   - ⚠ A second deposit made from the $0 wallet gets no Free Spins — only the toast and “Tough run?” arm the offer
   - ✉ Suggested · On site · The first close at $0: Show the 50 Free Spins offer at $0 too — today the level-up or a plain wallet takes its place
   - ✉ Suggested · Email · 10 min after hitting $0: “50 Free Spins on your next deposit — for the next 24h”
   - ✉ Suggested · Push · Next day, still at $0: “Your 50 Free Spins offer ends tonight”
   - ✉ Suggested · SMS · Day 2 at $0: “<nickname>, 50 Free Spins on your next deposit. Ends today.” _(needs: A mobile number)_

**Outcome:** A second deposit with 50 Free Spins — if they take the first offer and the wallet lets them.  **Next:** `free-spins`, `churn-rescue`
**Code:** `components/site/shell-context.tsx (closeGameLauncher, openDepositFromLowBalance, launchGame, DEPOSIT_DEMO_AMOUNT, LOW_BALANCE_THRESHOLD)`, `components/site/churn-rescue-modal.tsx`, `components/lumen/vip-claim-toast.tsx`

### Low balance and losing runs · `low-balance` (Keep, V1)

**Goal:** Keep a player who is running out of money: free spins on a reload, or another game.
**Ways in:** Closing a cash session

1. **Balance under $10** (Toast by the header balance). Player: Taps Deposit now, or lets it go. Site: After every cash session that ends under $10 (including $0): “Balance running low · 50 Free Spins on your next deposit”. _Timing: 0.9s after close · stays 8s, hover pauses._
   - ⚠ With the demo’s $50 first deposit it never shows: session 4 ends on $10, session 5’s level-up wins, and at $0 games open the wallet
   - ✉ Today · On site · 0.9s after a close under $10: “Balance running low · 50 Free Spins on your next deposit”
2. **Three losses in a row** (Modal · “Tough run?”). Player: Picks another Original, or deposits. Site: First time after 3 losses in a row; again at 20 losses in total; Grid of Originals; a deposit gets 50 Free Spins.
   - ⚠ Replaces the low-balance toast that time
   - ⚠ Skipped when a level-up is due
3. **Reload** (Cashier). Player: Deposits. Site: Low-balance offer armed: the credit adds 50 reload Free Spins (not the welcome 100); Loss streak resets.

**Outcome:** Back in the game with reload free spins — or on a different game.  **Next:** `second-deposit`, `churn-rescue`
**Code:** `components/site/shell-context.tsx (closeGameLauncher, openDepositFromLowBalance)`, `components/lumen/vip-claim-toast.tsx`, `components/site/churn-rescue-modal.tsx`
<!-- generated:end -->

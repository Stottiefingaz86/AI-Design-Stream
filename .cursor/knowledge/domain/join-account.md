---
name: join-account
description: Domain knowledge: registration, social sign-up, verification and log in. Site mechanisms read from code, demo numbers, open questions for product.
sources: [brain]
---
# Join, log in and the account

What the brain knows about registration, social sign-up, verification and log in. Read it before designing anything that touches this area, together with the taste notes: `knowledge/chris-taste/AUTH_JOIN.md`, `knowledge/chris-taste/COPY.md`.

## Rules of evidence
- **Site mechanism** (fact): what the live site's code does today. That is the generated section below, read from the demo site's journey maps, which cite their source files.
- **Demo number** (not a real term): amounts in the demo ($50 first deposit, $10 sessions, spins counts, claim amounts) are demo values. Never put one in a design as the real offer; ask product.
- **Unknown, so ask product**: anything not written here. Never make it up. Add the answer here when product gives it (with who and when).
- Product strategy comes first: `knowledge/product-strategy/BRIEF.md`, `KPIS.md` (0–7 days is the core focus; every bet matters).

## Notes (hand-written; add what we learn, newest last)
- _Nothing yet beyond the generated section._

## Open questions for product
- Required fields and verification by jurisdiction; when KYC happens.
- Which social sign-ins are live in which markets.

<!-- generated:start · scripts/brain-domain.mjs — do not edit by hand; change the journey in the demo site -->
_Generated from the demo site's journey maps (19 journeys). Facts here are site mechanisms; amounts are demo numbers._

## How the live site works today

### Sign up · `sign-up` (Join, V1)

**Goal:** A new player creates an account and lands in the wallet ready to deposit.
**Ways in:** Join in the header; Join on a logged-out game page

1. **Join form** (Auth modal · Join tab). Player: Types an email; Sets a password; Ticks 18+ and the terms; Optionally opens Referral Code. Site: Checks the email live as it’s typed (spinner → tick or cross); Shows the password rules still missing while the field is focused; Create account shows a spinner while the account is made.
   - Field **Email** (required): Valid format, not already registered (checked live)
   - Field **Password** (required): 8+ characters, upper, lower, number, special character
   - Field **18+ and terms** (required): Must be ticked
   - Field **Referral code** (optional): Collapsed by default
   - ⚠ “Email is already registered”
   - ⚠ “Password does not meet all requirements”
   - ⚠ “Confirm you are 18+ and agree to the terms”
   - ✉ Suggested · Email · 1h after the email is entered, if the account isn’t finished: “Finish your account — your 100 Free Spins are waiting.” One button back to Verify _(needs: The email kept from step 1)_
2. **Verify** (Auth modal · Verify your account). Player: Enters the 5-digit code; Picks a nickname; Optionally adds a mobile number for the code by SMS. Site: Checks the nickname live; SMS send shows a spinner, then the code hint; Resend code is available.
   - Field **Code** (required): 5 digits (demo: 12345 or any 5 digits)
   - Field **Nickname** (required): 3–20 characters; letters, numbers, underscore; no spaces
   - Field **Mobile number** (optional): 7+ digits, with country code
   - ⚠ Closing here doesn’t create the account
   - ⚠ “Enter the 5-digit code”
   - ⚠ “Enter a valid mobile number”
3. **You’re in** (Auth modal · welcome). Player: Reads the welcome and the offer; Taps the button or X to carry on. Site: Confetti burst; “Built for Winners. Welcome, {nickname}! Your account is ready.”; Welcome offer: “$250 in Free Sports Bets + 100 Free Spins”; Activation link sent to the email.
   - ✉ Suggested · Email · Within 1 minute: Welcome, <nickname>: the offer, how to deposit with crypto in 2 minutes, and what VIP gives from the first game
   - ✉ Suggested · SMS · Within 1 minute: “Welcome to BetOnline, <nickname>. 100 Free Spins on your first deposit.” _(needs: A mobile number (optional at Verify))_
4. **Wallet opens** (Cashier · Deposit). Player: Chooses Crypto, Credit Card or Others; Or closes the wallet. Site: Account created: balance $0, VIP Bronze at 0%, rewards reset; Welcome offer card in the wallet (dismissable); No Daily Spin — that’s for returning players.
   - ⚠ Closing the wallet with $0 arms Laura’s welcome in Intercom (“Deposit now”)

**Outcome:** Logged in with an empty wallet and the welcome offer in view.  **Next:** `welcome-bonus`, `first-deposit`
**Code:** `components/site/auth-modal.tsx`, `components/site/shell-context.tsx (completeJoin)`, `lib/lumen/join-journeys.ts`

### Sign up with socials · `sign-up-social` (Join, V1)

**Goal:** A new player signs up with Google, Telegram or Kick instead of filling in the form.
**Ways in:** Join → Or sign up with → Other sign up options

1. **Pick a provider** (Auth modal · Join tab · Other sign up options). Player: Opens Other sign up options; Picks Google, Telegram or Kick. Site: No email, password or terms to fill in; A spinner while the provider answers (demo: always succeeds).
2. **Verify** (Auth modal · Verify your account). Player: Enters the 5-digit code; Checks the nickname. Site: Code “sent” to the provider’s email (demo: player@gmail.com, tg.player@telegram.demo, player@kick.demo); Nickname filled in from the provider’s name, e.g. “Google Player”.
   - Field **Code** (required): 5 digits
   - Field **Nickname** (required): Pre-filled; 3–20 characters, no spaces
   - Field **Mobile number** (optional): 7+ digits, with country code
   - ⚠ The pre-filled nickname has a space (“Google Player”), so Complete stays disabled with no message — the player is stuck until they edit it
3. **You’re in** (Auth modal · welcome). Player: Taps Let’s Go. Site: Confetti; the welcome offer; activation link sent to the provider’s email.
   - ✉ Suggested · Email · Within 1 minute: Same welcome email, using the name from Google/Telegram
4. **Wallet opens** (Cashier · Deposit). Player: Chooses a deposit method, or closes the wallet. Site: Same as the email sign-up from here.

**Outcome:** Logged in with an empty wallet — once the nickname is fixed.  **Next:** `welcome-bonus`, `first-deposit`
**Code:** `components/site/auth-modal.tsx (SocialSignUpOptions, goToJoinVerify, validateNickname)`

### Log in · `log-in` (Join, V1)

**Goal:** A returning player gets back in and is offered the Daily Spin.
**Ways in:** Login in the header; Favouriting a game while logged out

1. **Login form** (Auth modal · Login tab). Player: Enters email or Customer ID and password. Site: Log in enables once both are filled.
   - Field **Email or Customer ID** (required): Not empty
   - Field **Password** (required): 6+ characters
2. **Daily Spin** (Daily Spin modal). Player: Spins, or closes it. Site: Opens straight after login; Never the welcome or the wallet for a returning player.

**Outcome:** Logged in, with today’s spin offered.  **Next:** `daily-spin`
**Code:** `components/site/auth-modal.tsx`, `components/site/shell-context.tsx (completeLogin)`
<!-- generated:end -->

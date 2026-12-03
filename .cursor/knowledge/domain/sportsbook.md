---
name: sportsbook
description: Domain knowledge: sports lobbies, events, markets, the betslip and combos. Site mechanisms read from code, demo numbers, open questions for product.
sources: [brain]
---
# Sportsbook

What the brain knows about sports lobbies, events, markets, the betslip and combos. Read it before designing anything that touches this area, together with the taste notes: `knowledge/chris-taste/SPORTSBOOK.md`, `knowledge/chris-taste/SPORTS_V5_COMBOS.md`, `knowledge/chris-taste/SOCCER_EVENT_VIEW.md`, `knowledge/chris-taste/SOCCER_ALT_LINES.md`, `knowledge/chris-taste/US_SPORTS_BETSLIP_MY_BETS.md`, `knowledge/chris-taste/SPORTS_HOME.md`.

## Rules of evidence
- **Site mechanism** (fact): what the live site's code does today. That is the generated section below, read from the demo site's journey maps, which cite their source files.
- **Demo number** (not a real term): amounts in the demo ($50 first deposit, $10 sessions, spins counts, claim amounts) are demo values. Never put one in a design as the real offer; ask product.
- **Unknown, so ask product**: anything not written here. Never make it up. Add the answer here when product gives it (with who and when).
- Product strategy comes first: `knowledge/product-strategy/BRIEF.md`, `KPIS.md` (0–7 days is the core focus; every bet matters).

## Notes (hand-written; add what we learn, newest last)
- _Nothing yet beyond the generated section._

## Open questions for product
- Market depth per sport and which markets allow same-game parlays.
- Combo / boost rules and limits.

<!-- generated:start · scripts/brain-domain.mjs — do not edit by hand; change the journey in the demo site -->
_Generated from the demo site's journey maps (19 journeys). Facts here are site mechanisms; amounts are demo numbers._

## How the live site works today

### Build and place a combo · `combo` (Play, V5)

**Goal:** A player builds a multi-leg combo, sees the boost grow and places it.
**Ways in:** Combos in the sports sub nav; Combo Builder in the side nav; Build your own card; A ready-made combo card

1. **Pick legs** (Combo builder · market cards). Player: Taps Yes or No on markets; Or adds a ready-made combo in one tap. Site: The pick flies to the slip; Legs number in order; the multiplier in the title grows.
2. **Watch the boost** (Builder · boost meter). Player: Adds legs to reach a tier. Site: Legs at 1.50x+ count: x1.05 at 4, x1.15 at 6, x1.25 at 8, x1.5 at 12; Short prices don’t move the meter.
3. **Stake** (Builder slip (a sheet on phones)). Player: Types a stake or taps $5 / $10 / $25 / $50. Site: Empty field animates until there’s a stake; To win updates as they type.
   - Field **Stake** (required): Minimum $1; maximum depends on the bet type
   - ⚠ Under the minimum: red edge and “Minimum risk is $1.00.”
   - ⚠ Stake over the balance: “Deposit to place bet” opens the wallet
4. **Place** (Builder slip). Player: Taps Place combo. Site: A live leg that moved: amber “Odds changed”, then “Accept odds & place”; Spec for the real API: “Placing…”, failure and offline notes, “Try again”.
5. **Ticket and bet stack** (Slip · ticket). Player: Taps More picks, or closes the slip. Site: Notched ticket with legs, stake and to-win; confetti; Hands over to the bet stack once; the next pick clears the ticket.

**Outcome:** A placed combo on the bet stack, ready for the next pick.
**Code:** `components/lumen/v5/combo-builder.tsx`, `components/lumen/soccer-betslip.tsx`, `components/lumen/v5/v5-combo-boost.tsx`
<!-- generated:end -->

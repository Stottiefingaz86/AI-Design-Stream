# SPORTSBOOK

**Source:** Chris, learned by the design agent.

## Learned rules

_Added by the design agent from feedback; the Owner keeps or undoes each one on the Studio Taste page._
- **Don’t:** Don't send players to an in-between landing page (e.g. a public shared-bet page with the bet card and an Add to betslip button) when a link is about betting. — It adds a step between the link and the bet; the sportsbook itself is the landing. _(learned 2026-11-09 from on-sportbook-after-a-bet-we-want-to-be-able-to-s)_ <!-- rule:4179a534 -->
- **Do:** Shared or deep links to a bet land on the sportsbook (/sports/<sport>) with the picks already in the betslip and the slip open, ready for a stake; logged-out players hit Join only at Place Bet. — Fewest steps from link to bet; the player lands where betting happens. _(learned 2026-11-09 from on-sportbook-after-a-bet-we-want-to-be-able-to-s)_ <!-- rule:a9a5ef57 -->
- **Do:** Start every new sportsbook feature from V5 (Combos), which sits on V1's parts: breadcrumbs, league tiles, mode pills, the V1 card, Typography and odds chips. Layer the new idea on top; if it doesn't look like V1, it's wrong. — Chris called the V5 build great; versions that ignored V1 read as AI slop. _(learned 2026-12-01 from demo-site-v5-combos)_ <!-- rule:75b13bc6 -->
- **Do:** Use the Kalshi-style layout: a main column plus a sticky right rail from the top (promos, movers, casino, forecasts). Interleave combos with other widgets rather than giving one thing a whole section. — The layout Chris approved in V5 round 4. _(learned 2026-12-01 from demo-site-v5-combos)_ <!-- rule:73c65781 -->
- **Do:** On the event view, keep the stream, match tracker and stats in the right rail, and give every live game a tracker. — It is what prediction markets don't offer, so it's our advantage. _(learned 2026-12-01 from demo-site-v5-combos)_ <!-- rule:9d6f129b -->
- **Don’t:** Don't build a second slip or float new buttons: keep the existing betslip logic (refresh its look per version, with SGP and combo at the bottom) and put new entry points inside existing UI such as the Selections bar. — The betslip is the slip; floating entry points felt bolted on. _(learned 2026-12-01 from demo-site-v5-combos)_ <!-- rule:e2871ae8 -->
- **Don’t:** Don't open a modal over the open betslip. Follow-up offers appear after the slip closes, docked where it was. — A pop-up over the slip interrupts the bet. _(learned 2026-12-01 from demo-site-v5-combos)_ <!-- rule:3f79e760 -->
- **Do:** Every sport in the nav gets a real lobby, league pages, events and deep markets, so players can move around the whole sportsbook. — Dead sports made the demo feel fake. _(learned 2026-12-01 from demo-site-v5-combos)_ <!-- rule:f07a0485 -->
- **Don’t:** No live-bet feed lists. The live feel is bets streaming up the event's chance chart. — Chris meant live bets on the event view, not a list. _(learned 2026-12-01 from demo-site-v5-combos)_ <!-- rule:73b93a45 -->

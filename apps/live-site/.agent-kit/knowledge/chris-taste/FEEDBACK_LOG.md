---
name: Chris feedback log
description: Likes vs dislikes from 6 months of design reviews, by surface. Read before designing any surface; every Don't is a hard reject.
---

# Chris feedback log — likes vs dislikes

**Purpose:** Positive / negative product taste for Design Agent and live-site builds. Not a chat dump.  
**Read by:** the Design Agent playbook (`.claude/skills/design-agent/SKILL.md`) before every design, next to the learned rules on the Taste page.  
**Hard rules also live in:** `lumen-betonline-build` skill + `patterns.md` + other notes in this folder.

**Rule:** On every correction or “love this / hate this,” append here **and** update the matching chris-taste note the same turn. No vendor / prior-employer brand names in this file — describe the pattern, not the company.

Format for new chronological entries (bottom of file):

```

### YYYY-MM-DD — short topic
- **Sentiment:** positive | negative | mixed
- **Surface:** …
- **Signal:** what Chris said (paraphrase OK)
- **Do:** …
- **Don't:** …
```

---

## How Design Agent must use this

1. Before inventing UI, grep this file for the **surface** (sub-nav, carousel, OTP, toast, …).  
2. Treat every **Don't** as a hard reject — do not retry with a small tweak.  
3. Prefer shipped neighbors + Lumen over invention.  
4. After Chris corrects you, append + promote into the taste note / skill.

---

## Settled Do / Don't by surface

<!-- promoted-through: 2026-12-03 -->
_Promoted weekly from the entries below (chris-feedback-learn skill). Newest wins when two rows disagree._

### Sub-nav (repeated heavily — do not re-litigate)

| | |
|--|--|
| **Do** | Match design-tool frame pixel-for-pixel before inventing. Glass frost bar (token `--container`), no invented divider. White / high-contrast **icon chip** + category **pills** with soft card shadow on the glass field. Semibold/medium pills; animated **glide** thumb on select (not hard on/off). Sub-nav sits in the **sticky chrome stack**; content scrolls underneath. Mobile: pills **full-bleed**, track scrolls with the grey field (not text clipped inside). Desktop may keep glass edge arrows when fine pointer. |
| **Don't** | Invent a different sub-nav. Light-hardcoded glass in dark mode. Extra `border-b` when Figma is blur-only. Faint icons on muted capsule instead of the white chip. Flat inactive chips with no shadow. Mobile **crop** so pills don't flow off the right. Mobile arrows on the sub-nav track. Search / Favourites chrome on mobile when those live in the dock. Late-loading sub-nav after the rest of the page. Ship without checking the design-tool source. |

### Shell / sticky chrome

| | |
|--|--|
| **Do** | One sticky chrome block (chips + header + glass sub-nav). Scroll in `#shell-scroll`. Soft-nav: spinner on tile **before** route change. Destination skeletons. Sidebar/dock active = real route. Ultra-wide: brand bar inner `max-w-[1440px]` aligned to content. Sidebar open/close: smooth ease; closed state persists across pages. Mobile dock: Search / Play Random / Favourites; hide on scroll up, show on scroll down (opposite of top tabs). Drawers: drag-to-dismiss with centered handle; don't dismiss on every content swipe. |
| **Don't** | Invent wordmark headers or a second shell. Sticky with `top: 0 !important`. Full-page boot loader on soft top-nav. Broken hover/active on VIP / UBC / logout. Side-nav that doesn't match design-tool. Intercom-style chat bubble on mobile product chrome. |

### Carousels / shelves / arrows

| | |
|--|--|
| **Do** | **Mobile + touch = swipe only.** Desktop glass arrows only when `(hover: hover) and (pointer: fine)`. Separate scrollport from flex row so overflow is swipeable. See More + arrows readable on the shelf background. Align Top 10 / shelves with sibling rows (same gutters). Live Wins: shelf h4, play/pause beside title, primary live dot, tile spring hover — see `LIVE_WINS_CAROUSEL.md`. |
| **Don't** | Overlay chevrons on mobile “for discoverability.” `touch-pan-x` on odds rails (kills vertical scroll). Numbers / rank badges more behind cards after being told to fix depth. Broken See More. Indent one shelf differently from the rest. |

### Activity / BA workshop

| | |
|--|--|
| **Do** | Sports: pending/live. Score-only box aligned to teams. **Parlay Event = logo stacks** (featured leg clock + matchup); pick count in Selection; Pending parlays (not started) + live parlays. **All** (+ sport pills) include graded wins; Graded tab = wins only. Graded Status = amount won (`toWin`, success). |
| **Don't** | `N-Pick` pill/card in the Event cell. Treating every parlay as live. Wrap teams in score card. Expand parlays into N rows. Bare `Won` in Graded Status. Hide graded from All. |

### Cards / surfaces / hover

| | |
|--|--|
| **Do** | Default card: `rounded-lg border border-border bg-card` (Lumen radius token; same as the old 10px) + soft `0 0 16px` shadow. Hover/active/focus on interactive chrome. Tooltips on icon hits. Casino tiles: smooth spring hover. Sheet close: `rounded-lg` + `hover:bg-accent`. |
| **Don't** | Decorative cards for static logos/marketing. Missing hover/active states. White heart / faded icons when neighbors use proper token states. Random shimmer skeletons that aren't Lumen. Hamburger when the product icon already exists. Desktop drawer when the pattern is **sheet**. |

### Inputs / fields

| | |
|--|--|
| **Do** | Match cashier BTC converter: `rounded-lg border border-input bg-popover`. Text `text-foreground`; placeholders muted. One frost field — dial/prefix inside the country dropdown, not a second tone. |
| **Don't** | `bg-card` / plain `bg-background` fields that disappear on dark secondary washes. Nested Select backgrounds / two-tone grey phone fields. |

### Join / verify / OTP / SMS

| | |
|--|--|
| **Do** | Join CTA **Next**; verify CTA **Complete**. **Nickname** only on Verify (live: no spaces / no special chars). OTP = **5** bare square boxes, full width, paste OK. SMS optional like Referral expand (chevron); collapse dismisses. Country from IP; flag + dial in dropdown; **Send SMS** beside field. Hover wash centered on prefix. |
| **Don't** | Full Name / real-name field on Verify for journeys 1/5. Nickname on first join form. Spaces or special characters in Nickname. Trap in required phone. OTP as grey stripe, dashed groups, 6 boxes, or boxes inside a card “block.” Off-center hover pill. AI sports-gate copy — see `AUTH_JOIN.md` / `COPY.md`. |

### Copy

| | |
|--|--|
| **Do** | One concrete fact. Match shipped neighbors. Login CTA = **Login**. |
| **Don't** | AI-slop filler, em-dash pitches, “You’re in” as body copy, explaining the product in three clauses. See `COPY.md`. |

### Claims / toasts / tooltips

| | |
|--|--|
| **Do** | Claim → toast under balance (readable, correct tokens, centered on mobile). Tooltips on info icons. Confetti/celebrate via shared VIP path. |
| **Don't** | Transparent unreadable toasts. Toast stuck left / wrong colour. Shipping claim UI with no toast. Ignoring tooltip requests across turns. |

### Lumen / design-tool / component gallery

| | |
|--|--|
| **Do** | Lumen only. Pull from design-tool MCP before coding. Reuse gallery components (confetti, shimmer, tiles). Exact tokens — no parallel system. Skeletons that match real layout. |
| **Don't** | Invent outside the system. “Looks live” with no link. Fake peer UI from memory when peer-screen library / research exists. Skip MCP then invent pages. |

### Figma handover (live-site → eng)

| | |
|--|--|
| **Do** | Full Shell chrome. **Build journey frames with `use_figma` + Lumen library instances** (Mode vars, sports/*, Button, Shell). HTML `generate_figma_design` capture = **layout reference only** — then delete or quarantine. Real IconSelector. Anatomy after full screens. |
| **Don't** | Ship HTML-capture as the handover (grey IMAGE squares, unbound `#FAFAFA`). Patch captures forever and call it Lumen. Wireframe-only strips. Fake ⇅ arrows. IntercomFab over Dev Mode. |

### Design Agent / process

| | |
|--|--|
| **Do** | One clear master Design Agent flow. BRD → skills + research → build → human gates → learn from this log → package. Always load lumen-betonline-build (+ patterns) every request. Separate back-office styling from the demo site. Show what needs attention, screens, and what’s going to engineering. |
| **Don't** | Confusing multi-agent soup. Clunky back office shared with live demo. Approve with no artifact. Pause with no explanation. Handoffs missing peer-screen / research tooling when competitor flows matter. |

### Responsive / large screens

| | |
|--|--|
| **Do** | Center content on large desktops (`max-w` alignment). Mobile product tabs: don’t double-highlight Casino + Live Casino. Smooth lobby scroll (no snap hitch). |
| **Don't** | Left-jammed ultra-wide layouts. Mobile casino sub-nav with desktop chrome leftovers. |

### Polish (icons, hover, buttons, spacing)

| | |
|--|--|
| **Do** | Icons are foreground or muted. Hover lights the surface up (`bg-accent`); light-mode hover is a whisper. Styled dropdowns; scroll areas fade at the edge that has more; desktop gets glass chevrons, phones swipe. Secondary actions (Demo Play, a frame's play button) are stroke only: transparent with a thin border. Facts as a spec sheet (hairline rule, small muted label, large value); yes/no features as stroked pills. Each page section gets clear space (about 64–80px on desktop) and a heading. |
| **Don't** | Red icons, red glows or black glyphs (red is for CTAs, the live clock and picked chips only). Borders or strokes that change on hover. Native selects, visible scrollbars, hard-clipped carousels. Grey-filled secondary buttons. Grids of filled grey fact cards. Sections running into each other. |

### Casino game page & search

| | |
|--|--|
| **Do** | Lead with a V1 card (`rounded-[10px] border bg-card`, soft shadow): art, title, provider, facts as value-over-label cells, actions inside the card. Logged out: Play for Real (opens onboarding) + Demo Play (fun money); logged in: the game opens straight in the launcher. Real copy: how it plays, what sets it apart, How to play in three outlined, numbered blocks. Hero = the game's own cover blurred heavily with an even dim; white text and stroke buttons in both themes. Logged out, the page is a long SEO article beside a sticky Games for you rail. Search answers from one letter in pages of 24 with Load more, waits for a pause, cancels stale requests, caches recent queries. |
| **Don't** | Gradient heroes. How to play as a loose list. An Exclusives shelf or Follow button on a game page (recommendations live in the rail). Search that loads the whole catalogue or fires on every keystroke. |

### Sportsbook (V5 base, event view, betslip)

| | |
|--|--|
| **Do** | Start every new sportsbook feature from V5 (Combos), which sits on V1's parts (breadcrumbs, league tiles, mode pills, V1 card, Typography, odds chips); if it doesn't look like V1, it's wrong. Kalshi-style main column plus a sticky right rail from the top; interleave combos with other widgets. Event view: stream, match tracker and stats in the right rail; every live game gets a tracker. Keep the existing betslip logic (SGP and combo at the bottom); new entry points go inside existing UI (Selections bar). Follow-up offers dock where the slip was, after it closes. Every sport in the nav gets a lobby, league pages, events and deep markets. The live feel is bets streaming up the event's chance chart. |
| **Don't** | A second slip or new floating buttons. A modal over the open betslip. Live-bet feed lists. One idea taking a whole section. |

### Promotions (V2 heroes, races, raffles, tours)

| | |
|--|--|
| **Do** | Gate behind `useSiteVersion() === 'v2'`. `PromoPageHero` (latest): solid `bg-primary` banner, `rounded-[14px]`, Figtree 900 white title, white Register-style CTA, `bg-black/20` cells; type + CTA + countdown only. Races = h1 + Daily/Weekly tabs → V1-style status card → leaderboard. Standard cards; atmosphere at most a faint corner wash and a near-invisible sheen. Product tours once per browser: centred welcome, then one-line spotlights, equal progress dots. |
| **Don't** | Busy heroes. Elongated progress dashes. Em-dashes in player copy. |

### Intercom & site versions

| | |
|--|--|
| **Do** | The version list lives in Intercom Home only; the player opens it. Intercom Home carries the Design library links (Changelog, Journey maps). |
| **Don't** | A site-version pop that opens itself on arrival. |

### Journeys

| | |
|--|--|
| **Do** | The real site, driven live, in a phone pool that keeps up with scrolling (players prepared in the background, the next step swaps in at once). Setup a journey isn't about happens out of view. "Then" is the last node of the timeline. Every step shows comms: what reaches the player today and suggested email / SMS / push / on-site with timing and copy. Show every beat of "every bet matters" (rakeback, VIP progress). Launch a game: lobby → tile → game page → Demo Play. The 0–7 day window first. A change to a flow updates its journey in the same change. Feedback is knowledge: research, suggest, build only what Chris accepts, and show him what's waiting. |
| **Don't** | Sketches of screens. Loaders anyone waits on. Sign-up or deposit in a journey that isn't about them. "Then" as a separate section. Journeys inside the changelog. Building from feedback before Chris accepts. |

### Changelog

| | |
|--|--|
| **Do** | Every change: an id (the BRD's id once BRDs flow, otherwise DS-####), the delta, the changed components isolated in key states, and a Scenarios tab (API OK/slow/fails/offline, add/remove, replay, phone width, self-checking runs). Versions on top (V1 = live site in elements, V5 = ideas), then sections, grouping, filters, board. The demo runs inside the entry. Every view has a URL and a Copy link. Commits start with the id. |
| **Don't** | Words-only deltas. Demos in a new tab. Journeys in the changelog. |

---

## Chronological entries (append below)

## Session: Join verify + Design Agent + handoff (Nov 2026)

### 2026-11-04 — Join CTAs
- **Sentiment:** positive (after fix)
- **Surface:** join/auth
- **Signal:** First page CTA **Next**, verify CTA **Complete**.
- **Do:** Journey 1/5 join = **Next**; verify = **Complete**.
- **Don't:** Full Name on the first join form for journeys 1/5.

### 2026-11-04 — SMS optional / closable
- **Sentiment:** negative then fixed
- **Surface:** phone/SMS
- **Signal:** Opening mobile must be dismissible; mobile is optional.
- **Do:** SMS expand like Referral; collapse dismisses; phone never required.
- **Don't:** Trap users in a required phone step.

### 2026-11-04 — Prefer SMS UX
- **Sentiment:** mixed → settled
- **Surface:** phone/SMS
- **Signal:** Prefer SMS like the referral arrow; hover chip so it looks clickable; hover must be centered.
- **Do:** Flag + dial in dropdown; one frost Input; hover wash vertically centered on prefix.
- **Don't:** Nested Select backgrounds, two-tone field, floating dial mid-field, off-center hover.

### 2026-11-04 — OTP boxes
- **Sentiment:** strongly negative on several attempts
- **Surface:** OTP
- **Signal:** Rejected stripe, dash groups, and card wrapper; wants plain OTP squares.
- **Do:** **5** separate square OTP boxes, full width, paste-friendly.
- **Don't:** Full-width grey stripe; 6 boxes; mid dash; OTP inside a card block.

### 2026-11-04 — Phone + Send SMS
- **Sentiment:** negative → cleaner after flatten
- **Surface:** phone/SMS
- **Signal:** Patchwork field; put prefix in dropdown; country from IP; Send SMS beside field.
- **Do:** One auth Input; country popover = flag + dial ▾; IP default; primary **Send SMS** same height.
- **Don't:** Nested tones; dial duplicated outside dropdown.

### 2026-11-05 — Design Agent north star
- **Sentiment:** positive direction
- **Surface:** Design Agent / process
- **Signal:** Wants detailed flow (skills, MCPs, human gates) and a handoff pack with full skills + peer-screen tooling.
- **Do:** BRD → skills + research → build → Human#1 → refine → learn → Final sign-off → eng package.
- **Don't:** Invent peer UX without research; skip learning from negative feedback.

### 2026-11-06 — Handoff missing peer-screen tooling
- **Sentiment:** negative on omission
- **Surface:** Design Agent / process
- **Signal:** Handoff pack was missing the peer-screen library skill/MCP.
- **Do:** Always include peer-screen skill + MCP in Cursor/other-agent exports when competitor flows are in scope.
- **Don't:** Ship handoff packs with design-tool only.

### 2026-11-06 — Unhappy paths are part of the design
- **Sentiment:** negative on omission
- **Surface:** every feature / Figma
- **Signal:** Don't only design happy paths; capture skeleton, logged in/out, failed API calls.
- **Do:** Every prototype and Figma page covers logged in, logged out, loading skeleton, empty, API failure + retry, image failure.
- **Don't:** Hand over happy-path-only screens.

### 2026-11-06 — Figma output
- **Sentiment:** negative
- **Surface:** Figma / handover
- **Signal:** Agent appeared in Figma and left with nothing built; icons were missing.
- **Do:** Build the full page every run; icons from the Lumen icon set; hover/pressed as variants; motion notes beside components. Figma is part of the handover.
- **Don't:** End a Figma run with an empty or half-built page; leave icons out or draw them.

### 2026-11-06 — No lane bar on prototypes
- **Sentiment:** negative
- **Surface:** prototype shell
- **Signal:** Didn't like the "Prototype · design lane" bar above the header.
- **Do:** Prototypes render the real shell only, exactly like the live site.
- **Don't:** Add any bar or chrome above the shell header.

### 2026-11-06 — Text sizes jumped
- **Sentiment:** negative
- **Surface:** banners, casino tiles
- **Signal:** Banner text and tile tags went oversized and overlapping after a token change.
- **Do:** After any typography/token change, screenshot homepage banners and casino tiles (desktop + mobile) before calling it done.
- **Don't:** Ship token changes without checking text sizes on real screens.

### 2026-11-07 — Proposal quality (review comments)
- **Sentiment:** negative (quality control)
- **Surface:** banner cards / homepage
- **Signal:** Too much empty space and content not centred; a card missing its data should show an error; the first-week strip must not sit above the hero.
- **Do:** Centre content when a card has spare height. Missing data = the card's error state with Retry. Feature strips sit in the lobby as blocks, like casino content.
- **Don't:** Large empty areas in cards; half-empty cards when data fails; anything above the hero banner.

### 2026-11-07 — Ideas mocks: simple, compact, polished
- **Sentiment:** mixed (ideas strong, designs not)
- **Surface:** ideas mocks (payout tracker, tournaments)
- **Signal:** Payout tracker takes too much space on desktop and is crowded on mobile; Notify me could be an icon; tournaments composition is messy and peers do it better.
- **Do:** Simple, compact, polished. Size status cards to their content (slim stepper). One primary action on mobile; secondary actions as icon buttons. Study the best peer compositions (peer-screen library + research folder) before designing lobbies, tournaments, leaderboards.
- **Don't:** Full-width tall status cards; rows of text buttons on mobile; busy multi-panel compositions with no focal point.

### 2026-11-08 — Studio UI polish
- **Sentiment:** negative on clutter
- **Surface:** Design Studio (back office)
- **Signal:** Sidebar links looked messy; account menu disorganised; stray hint text by the send button; ideas box misaligned.
- **Do:** Group navigation in the account menu (Ideas, Taste, Skills, Settings, Resources, Notifications); one Resources page; aligned single-row inputs with a button.
- **Don't:** Loose link rows, underlined menu items, truncated helper text.

### 2026-11-09 — Feedback archive purpose
- **Sentiment:** negative on wrong artifact
- **Surface:** Design Agent / process
- **Signal:** Full chat dumps (and prior-company names) are not useful; need positive/negative design feedback (e.g. sub-nav repeated many times).
- **Do:** Keep this log as the Design Agent context; consolidate repeated corrections into surface Do/Don't tables.
- **Don't:** Store raw multi-session chat or vendor/prior-employer names as “feedback.”

### 2026-11-09 — Peer benchmark set
- **Sentiment:** positive (direction)
- **Surface:** research / all surfaces
- **Signal:** The peers we like are Rainbet and Winna; Stake is our main influence; for sportsbook we aim to be like Kalshi and Polymarket.
- **Do:** Research these peers first for every BRD (`knowledge/product-strategy/PEERS.md`); translate their patterns into Lumen and cite them.
- **Don't:** Clone their look; benchmark against random operators instead of this set.

### 2026-11-09 — Shared bet links land on the sportsbook
- **Sentiment:** negative
- **Surface:** sportsbook / betslip / shared links
- **Signal:** Rejected a public shared-bet landing page; the friend should land on sports with the bets already in the slip.
- **Do:** Bet deep links open /sports/<sport> with the picks in an open betslip (see `SPORTSBOOK.md`).
- **Don't:** An in-between landing page with a bet card and an Add to betslip button.

### 2026-11-09 — Don't send players to an in-between landing page (e.g. a public shared
- **Sentiment:** negative
- **Surface:** sportsbook · on-sportbook-after-a-bet-we-want-to-be-able-to-s
- **Signal:** “I dont like how a player lands on this screen, they should land on sports with the bets already in the slip”
- **Don’t:** Don't send players to an in-between landing page (e.g. a public shared-bet page with the bet card and an Add to betslip button) when a link is about betting. <!-- rule:4179a534 -->

### 2026-11-09 — Shared or deep links to a bet land on the sportsbook (/sports/<sport>)
- **Sentiment:** positive
- **Surface:** sportsbook · on-sportbook-after-a-bet-we-want-to-be-able-to-s
- **Signal:** “they should land on sports with the bets already in the slip”
- **Do:** Shared or deep links to a bet land on the sportsbook (/sports/<sport>) with the picks already in the betslip and the slip open, ready for a stake; logged-out players hit Join only at Place Bet. <!-- rule:a9a5ef57 -->

### 2026-11-10 — Nickname on Verify
- **Sentiment:** positive direction (requested)
- **Surface:** join/auth
- **Signal:** Change Full Name to **Nickname** with live validation — no spaces or special characters.
- **Do:** Verify field = Nickname; live green/red status; letters, numbers, `_` only; 3–20 chars; welcome greets with full nickname.
- **Don't:** First Name, Last Name on Verify for journeys 1/5; allow spaces or special chars in Nickname.

### 2026-11-10 — UBC Account ID + nickname on leaderboards
- **Sentiment:** negative on email in UBC
- **Surface:** UBC / leaderboards
- **Signal:** Nickname on all leaderboards; UBC must not show email — show unique Account ID like B954663.
- **Do:** Profile `accountId` (B######) under Nickname in UBC + My Account; leaderboard “You” = Nickname.
- **Don't:** Show email under the name in UBC; use email or legal name on race boards.

### 2026-11-10 — My Account P&L vs Top 10
- **Sentiment:** positive request
- **Surface:** My Account / Performance
- **Signal:** Next to P&L, show how I perform compared to the top 10 best performing players.
- **Do:** Compact **vs Top 10** board beside Net P&L (nickname + net); your rank + gap to #1; sticky You row if outside top 10.
- **Don't:** Use email on the board; bury the comparison far from Performance.

### 2026-11-10 — Nickname wiped + Top 10 dumped in graph
- **Sentiment:** strongly negative
- **Surface:** My Account / UBC / Performance
- **Signal:** Nickname became “Player”; vs Top 10 table dumped into the P&L graph.
- **Do:** Persist nickname + accountId in localStorage; restore on remount. **Separate card** for vs Top 10 (own list + own chart) beside Net P&L — never nest inside the P&L chart.
- **Don't:** Clear nickname on refresh; show generic “Player” when accountId exists; jam Top 10 into the Performance graph column.

### 2026-11-10 — Account ID shown twice
- **Sentiment:** negative
- **Surface:** UBC / My Account
- **Signal:** Nickname missing; Account ID shown as both title and subtitle (e.g. B474432 / B474432). Signup nickname was stottiefingaz.
- **Do:** Title = Nickname only; subtitle = Account ID once. Persist nickname separately (`lumen-shell-demo-nickname`) and restore if profile wipe.
- **Don't:** Fall back display name to Account ID (duplicates the ID line).

### 2026-11-10 — Performance cards must feel like finance
- **Sentiment:** strongly negative
- **Surface:** My Account / Performance
- **Signal:** Cards look terrible; should look like a finance app. Nickname still showed as Account ID in vs Top 10.
- **Do:** Dense finance desk UI — uppercase micro-labels, tabular P&amp;L, profit/loss pill, metric strip, area chart with axes; vs Top 10 as ranked table with relative fill bars + nickname header. Reject Account ID masquerading as nickname.
- **Don't:** Nested chip soup; empty bar chart boxes; Account ID as the player name on the board.

### 2026-11-10 — VIP crowns on vs Top 10
- **Sentiment:** positive request
- **Surface:** My Account / vs Top 10
- **Signal:** On players show their VIP level crown.
- **Do:** Crown next to each nickname (and header), tinted with `VIP_LEVEL_COLOR`; your crown from shell `vipTier`.
- **Don't:** Plain nickname-only rows on the top performers board.

### 2026-11-10 — Player dossier modal from vs Top 10
- **Sentiment:** positive request
- **Surface:** My Account / vs Top 10
- **Signal:** Click a name → modal of that player — bets, sports they bet, casino games they play.
- **Do:** Clickable nickname opens glass dossier (sports mix bars, recent sports bets, casino games with net); VIP crown in header.
- **Don't:** Dead names on the board with nowhere to inspect activity.

### 2026-11-11 — Mobbin: take the journey, never the layout
- **Sentiment:** mixed
- **Surface:** all surfaces · research
- **Signal:** “our agent should not just copy mobbin layout as it would not fit igaming, but it can be inspired by journeys”
- **Do:** Use Mobbin (non-gambling apps only — it has no casino or sportsbook apps) for journey patterns: steps, order, states, feedback, timing. Say which step was borrowed.
- **Don't:** Copy a Mobbin screen's layout, structure or visual style into our site, or search Mobbin for casino/sportsbook competitors by name.

### 2026-11-12 — BA workshop Activity variants
- **Do:** `/BA` lab with Casino / Sports / Mixed; filter pills (casino: none; sports: leagues + Parlays). No Mixed variant.; Live Wins only where casino tiles apply; PRD sheet for hover-pause + 900ms cadence.
- **Don't:** Invent a sports tile carousel; don’t put workshop Jackpot/Daily Race filters back on production lobby Activity.

### 2026-11-12 — BA sports activity (reject AI slop)
- **Don't:** CASINO / SPORTS product tags on rows; all sports bets shown as graded; flat "Event" text instead of sportsbook matchup; empty/missing VIP crowns.
- **Do:** Sports rows = pending | live (clock + score) | graded; teams stacked like soccer EventScoreboard (logo dots + home/away + score when live/final); every user has a crown; no product pills.

### 2026-11-12 — BA PRD portal + league fill
- **Don't:** Sheet/Radix PRD without body carve-out (opens under the shell). League filters with 2 seed rows leaving an empty table.
- **Do:** `data-ba-prd-root` portal + globals carve-out (same as dossier). Pad/expand sports pools so every league filter fills 8 live rows.

### 2026-11-12 — BA sports Status / logos / betslip
- **Don't:** Payout column for open sports bets; graded Final rows (dead click); empty logo dots; squashed team+score in one cramped line.
- **Do:** Status (Pending / Live); live+pending only; sportsbook matchup with real logos + score column; roomy Event cell; tap sports row → add selection to SoccerBetslip.

### 2026-11-12 — BA sports row density / score divide
- **Don't:** Oversized sports rows (empty belly under teams); scores stretched to the far edge of a wide Event column away from team names.
- **Do:** Sports row **6rem** (clock + teams + score need air — not casino 3.5rem, not empty belly). Event capped `min(42%,300px)`; score-only box aligned to team rows.

### 2026-11-12 — BA parlays in activity
- **Do:** Show multi-game bets as one row — `N-Pick` badge, primary matchup (+N more), Selection = “N-Pick Parlay” with leg preview; combined odds; tap adds **all legs** to betslip. Filter pill **Parlays**.
- **Don't:** Expand every leg as separate activity rows; invent a second table for parlays.

### 2026-11-12 — BA score box + parlay featured leg
- **Don't:** Hairline-only scores floating across the Event cell; vague “Live” on parlays with no clock for the shown game.
- **Do:** Box the score (`border` + `bg-secondary`) and keep it glued to the team stack (`inline-flex` / `w-fit`). Parlay meta = `N-Pick` + `+N more` + **featured leg’s clock + league** (prefer live leg) so it’s obvious why that matchup is shown.

### 2026-11-12 — BA score align + divides
- **Don't:** Floating score pill beside the stack (hard to map which number is which team); score not on the team row.
- **Do:** One matchup card — each score cell on the same row as its team; vertical divide teams|score; horizontal divide between the two team rows.

### 2026-11-12 — Casino Activity no Jackpot/Race pills
- **Don't:** Jackpot Winners / $25k Daily Race (or All Bets) filter pills above casino Activity — not on `/BA` Casino either.
- **Do:** Casino Activity = heading + table only (production rule). Race/jackpot live in VIP Hub / promotions.

### 2026-11-12 — BA score box = scores only
- **Don't:** Put team names inside the bordered matchup card.
- **Do:** Teams free outside; **score-only** box glued beside them; each score on its team row with a divide between the two numbers.

### 2026-11-12 — BA sports row height breathe
- **Don't:** Cram clock + two teams + score box into ~4.25rem so the row feels squashed.
- **Do:** Sports activity rows **6rem** (`h-24`) so clock + teams sit inside the row with air; no Event py that overflows the fixed height.

### 2026-11-12 — BA parlay hierarchy calm
- **Don't:** `N-Pick` badge/card in Event; stack pick + “+N more” + clock as one noisy meta; imply all parlays are live.
- **Do:** Event hierarchy = straight (when/league + matchup); Selection carries “N-Pick Parlay”; soft `+N more` under teams. Mix **pending** (kickoff, no score) and **live** parlays; Status column tells the truth.

### 2026-11-12 — BA sports row no clip
- **Don't:** Cram Event content taller than the fixed row (text crossing dividers); `+N more` under the matchup blowing the height.
- **Do:** Sports rows `h-24` / 6rem, Event vertically centered with no extra cell py; parlay Event = straight stack only — pick count in Selection.

### 2026-11-12 — BA parlays readable + no Mixed
- **Don't:** Strip all parlay cues so Event looks like a straight; keep a Mixed casino+sports table.
- **Do:** Event label plain text `N-Pick Parlay · +N` (no pill card) above the featured-leg clock; Selection still shows picks. Workshop = **Casino | Sports only** — separate tables, never interleaved.

### 2026-11-12 — BA parlay = stacked game logos
- **Don't:** Reuse the straight matchup (full team names + score) for parlays — too heavy and looks like a single.
- **Do:** Parlay Event = `N-Pick Parlay` + clock/kickoff + **stacked logo pairs per leg** (home/away overlap, no names). Live leg can ring lightly. Selection still lists picks.

### 2026-11-12 — BA Activity PRD eng handover
- **Do:** Keep `ACTIVITY_FEED_BEHAVIOUR.md` as the detailed eng PRD — why UI looks this way, casino vs sports split, parlay logo stacks, click → slip/launch, unhappy paths (unavailable / finished / odds / auth), component + file map.
- **Don't:** Leave the PRD as pause/play-only notes once sports Activity is in scope for build.

### 2026-11-12 — Soccer alternate spread/total lines
- **Do:** Spread + Total columns get an up/down (`IconSelector`) control → popover of alternate point pairs. Changing the line updates the board chips. If that side is already on the betslip, **replace** the slip line (same side, new points + odds) — don’t add a duplicate.
- **Don't:** Leave alt lines as a dead board-only toggle; don’t stack a second slip pick when swapping points on an existing selection.

### 2026-11-12 — Soccer board badges + alt-line menu position
- **Don't:** Grey placeholder dots for teams when crests exist; short alt-line chevron shorter than odds chips; Radix popover flipping **above** the trigger so picks aren’t selectable.
- **Do:** Real `/team` crests on the board; selector `self-stretch` to match odds height; alt-line menu via body portal with trigger staying put (list opens **left of** the arrow — see later entry).

### 2026-11-12 — Soccer alt-line portal carve-out
- **Don't:** Body-portal the alt-line menu with only Tailwind `z-*` — shell forces `position: relative` and the menu lands under/below the site.
- **Do:** `data-soccer-alt-line-menu` + globals carve-out (`:not` list + `position: fixed !important; z-index: 260`) like pick-a-game / PRD.

### 2026-11-12 — Soccer board score box + chevron hover
- **Do:** Live scores in a **score-only box** (same as BA activity — glued to teams, hairline between). Event chevron gets `hover:bg-accent hover:text-foreground` hit target.
- **Don't:** Bare floating score numbers + muted chevron with no hover.

### 2026-11-12 — Soccer alt-line menu left of arrow
- **Don't:** Drop the alternate-line popover centered **under** the selector so it covers the next rows and hides the arrow.
- **Do:** Open the menu **to the left of the arrow**, top-aligned with the trigger — odds get covered; **arrow stays visible on the right**. Keep body portal + carve-out so it stays above the shell.

### 2026-11-12 — Soccer score box spacing + alt-line vertical center
- **Don't:** Glue the score box to the team name (`gap-1.5`); use soft `rounded-md` on a short score column (reads too pill-like); top-align the alt-line menu so it hangs **below** the selector.
- **Do:** More air between names and score (`gap-3`); sharper score box (`rounded-sm`); alt-line menu **vertically centered** on the up/down arrows (and still left of them so the arrow stays visible).

### 2026-11-12 — Sports nav Lumen icons + My Bets ticket
- **Don't:** Leave A–Z / Top Sports on generic `star`; leave My Bets on the betslip `bets` mark when sub-nav uses ticket.
- **Do:** Extract Lumen `sports/*` SVGs into `public/shell/figma/sports/lumen/` and wire through `ShellIcon`; My Bets side nav uses `ticket` (same as sports sub-nav). Horse Racing had no Lumen mark — local monochrome fallback.

### 2026-11-12 — Sports icons optical size
- **Don't:** Drop edge-to-edge Phosphor sports SVGs into the sidebar at the same `size-5` as padded shell marks — they read huge.
- **Do:** Normalize Lumen sports icons to a 24×24 viewBox with ~0.75px inset — match Live Betting / Odds Boosters fill (3.75 was too small).

### 2026-11-12 — Sports sub-nav Lumen icons + alt-line scroll
- **Don't:** Keep Tabler balls on the sports sub-nav once Lumen sports marks are in ShellIcon; use native OS scrollbar on the alt-line menu; leave fill sports icons optically heavier than Live.
- **Do:** Sub-nav uses the same `ShellIcon` sports set as the side rail; alt-line popover uses `.shell-scroll`; sports SVGs match Live/Odds Boosters fill (~0.75 inset); Chris rejected the smaller pad.

### 2026-11-12 — Sports side-nav accordion + icon fill + Home active
- **Don't:** Leave Sports Home red-active on `/sports/soccer`; over-inset Lumen sport glyphs smaller than Live/Odds Boosters; leave Top Leagues / Top Sports / A–Z as static headings.
- **Do:** Sports Home active only on exact `/sports`; sport SVGs near edge-to-edge like Live/rocket (`~0.75` inset); collapsible headed sections (default open) in sidebar + drawer.

### 2026-11-12 — Side-nav section collapse ≠ FAQ accordion
- **Don't:** Chunky accordion triggers (hover wash on whole heading, abrupt mount/unmount). Don't hide the section chevron until hover — he wants it visible + hover state.
- **Do:** Keep the quiet section label; chevron **always visible** with hover wash on the hit target (not hide-until-hover); smooth height open/close (`grid-rows` / overflow clip).

### 2026-11-12 — Activity PRD feed configuration + Graded
- **Do:** PRD §14 — VIP/page/ratio/stake/lifecycle configs; propose variations; sports **Graded** filter for results (no slip-add). Soft “out of scope” for try-outs that stay configurable.
- **Don't:** Treat graded as forever banned, or mix settled into All without a config flag.

### 2026-11-12 — Graded = wins only + handover pack
- **Do:** Sports **Graded** filter shows settled **wins** only; rows non-clickable (finished). Ship `public/ba/HANDOVER.md` + PRD §0 so eng matches `/BA` with Lumen components.
- **Don't:** Graded lost/push in the win filter; clickable finished games; handover without a living `/BA` reference.

### 2026-11-12 — Graded Status = amount won
- **Sentiment:** negative
- **Surface:** /BA sports Activity · Graded Status column
- **Signal:** Status showed only “Won” — should show the amount won.
- **Do:** Graded Status = `toWin` in `text-success` tabular nums (e.g. `+$116.00`), same idea as casino payout.
- **Don't:** Bare label `Won` in the Status cell for graded rows.

### 2026-11-12 — BA All includes graded + preview files on CDN
- **Sentiment:** negative
- **Surface:** /BA sports filters + PRD path popovers
- **Signal:** Prod still “Could not read file”; graded only on Graded tab — wants graded in All filters too.
- **Do:** All + sport filters include graded wins; ship previews under `public/ba/preview/` (static) + API bundle fallback.
- **Don't:** Hide graded from All; rely on serverless `readFile` of source for PRD chips.

### 2026-11-12 — PRD sheet: no private paths, no red links
- **Don't:** Link chris-taste / FEEDBACK_LOG / agent-only paths in the BA PRD sheet; style doc links with `text-primary` (reads as error red); leave handover in a separate .md the sheet barely shows.
- **Do:** Self-contain handover in the PRD body (§0); sheet subtitle plain muted; render markdown with bold/code/tables nicely.

### 2026-11-12 — PRD copy + Future Feature + path preview
- **Don't:** AI-slop PRD voice; `Future Feature` badge on Live Wins; dead private paths in the sheet; non-clickable path chips with nowhere to go.
- **Do:** Tight eng PRD; no Future Feature tag; `` `path` `` chips open a preview box via `/api/ba-artifact`.

### 2026-11-12 — PRD download + solid preview + copy
- **Don't:** Preview file boxes with `bg-card` (dark = transparent wash); leave handover without a downloadable pack; preview without Copy.
- **Do:** `bg-popover` solid preview; **Download package** zip at PRD top; **Copy** on artifact preview.

### 2026-11-12 — Figma PropShopX handover rejected (wireframe)
- **Sentiment:** negative
- **Surface:** Figma handover / sportsbook Spread→betslip
- **Signal:** Figma looked nothing like production — no shell, wrong arrows, thin section wireframe, not Figma-to-code ready. Wants full sportsbook identical to live, journey focused on spread/alt points, anatomy OK but advanced.
- **Do:** Full Shell (header + side-nav + sub-nav + board + betslip); match live `/sports/soccer` pixel-close; real IconSelector (Tabler selector / up-down), Lumen tokens + Shell library; capture live into Figma then compose journey states; document path + anatomy for eng.
- **Don't:** Wireframe-only “handover” frames; invent ⇅ text instead of the product selector icon; omit shell chrome; ship a lonely market card as the “design.”

### 2026-11-12 — Figma capture missing Lumen tokens + Intercom blocker
- **Sentiment:** negative
- **Surface:** Figma handover / PropShopX
- **Signal:** Live HTML capture has no Mode token bindings (raw #FAFAFA 5% fills); icons black/broken squares; IntercomFab frame covers whole screen and blocks Dev Mode; journey incomplete (need menu w/ slip closed, mobile/breakpoints, animations, components).
- **Do:** Strip Intercom overlays from captures; bind Mode variables (not hex); full path frames including points-open + slip closed; mobile + breakpoints; components/animations inventory; Shell icons from library.
- **Don't:** Ship unbound capture hex as “Lumen”; leave IntercomFab covering frames; stop at one thin desktop page.

### 2026-11-12 — PropShopX still not on Lumen tokens
- **Sentiment:** negative
- **Surface:** Figma handover / PropShopX / SPREADS odds cells
- **Signal:** “its also not using lumen tokens” — selected alt-line button still showed hard radius `8` + fill `#FAFAFA` @ 5%, not Mode.
- **Do:** Rebind all journey paints to Mode (`opacity/secondary/10`, `color/border`, `border-radius/md`, `color/foreground` / `muted-foreground`); document on Components + Tokens page; treat unbound capture hex as broken until rebound.
- **Don't:** Leave capture defaults visible in Dev Mode; call it Lumen when the right panel shows raw hex.

### 2026-11-12 — /BA prod popovers empty (tokens / path chips)
- **Sentiment:** negative
- **Surface:** /BA PRD sheet path previews (+ Design Agent Skills on hosted)
- **Signal:** Local OK; prod popovers open with no content for tokens / paths / skills.
- **Do:** Bundle BA artifacts into imported module at prebuild (`bundle-ba-artifacts.mjs`); NFT-include `.agent-kit/**` for Skills APIs. Never rely on bare `fs.readFile` of untraced source on Vercel.
- **Don't:** Assume `process.cwd()` source trees exist in serverless the way they do in `next dev`.

### 2026-11-12 — PropShopX worse than ever (capture ≠ Lumen)
- **Sentiment:** negative
- **Surface:** Figma handover / PropShopX
- **Signal:** File is a mess of grey icon squares / thin unbound layers — “we used Figma MCP to build sports so tokens should be 1:1 — what the hell is this.”
- **Do:** Explain: HTML capture flattens SVGs→IMAGE + drops Mode bindings. Rebuild handover with Lumen DS instances from the same library the live site uses; quarantine captures as refs; delete when rebuilt.
- **Don't:** Keep polishing capture frames as if they were the design system.

### 2026-11-12 — Soccer alt-line slot reel
- **Sentiment:** mixed
- **Surface:** Soccer Spread/Total alternate lines
- **Signal:** Selected line should stay on the event-row axis (red ring); scroll must never leave the ring between two rows; click smooth-scrolls into centre like a slot reel.
- **Do:** Fixed destructive ring locked to selector/odds Y; mandatory snap on a fixed stride (no flex gap); open with active line in ring; click → smooth scroll to ring then apply; settle-correct if scroll stops mid-tick. See `SOCCER_ALT_LINES.md`.
- **Don't:** Free-scroll list where the highlight drifts off the board row or sits in the gutter between lines.

### 2026-11-12 — Alt-line size match + one scrollbar + tap-to-roll
- **Sentiment:** negative
- **Surface:** Soccer Spread/Total alternate lines
- **Signal:** Popover odds smaller than event-row (visible shift on open); two scrollbars clashing; don’t like fixed reel frame — red = current selection; tap rolls into place then closes.
- **Do:** Measure board chip pair for exact W/H; same OddsButton chrome; open overlays board chips with zero shift; red outline on selected only; tap → smooth scroll into board slot → apply/close; single inner list scroll, scrollbar hidden; menu shell overflow hidden.
- **Don't:** Smaller popover chips; outer+inner scrollbars; free-scroll fixed ring that drifts off the event row.

### 2026-11-12 — Alt-line empty spacers + clipped red
- **Sentiment:** negative
- **Surface:** Soccer Spread/Total alternate lines
- **Signal:** “terrible” — big empty gaps top/bottom in the scroll; red selection clipped at the popover edge.
- **Do:** Compact list only (no padY spacers); short list repositions menu so active row = board chips; inset red (`shadow inset`) so ring isn’t clipped.
- **Don't:** Fake top/bottom spacers for a middle “slot”; outer `outline`/`ring` that gets chopped by `overflow: hidden`.

### 2026-11-12 — Alt-line: one team at a time, no red stroke
- **Sentiment:** negative
- **Surface:** Soccer Spread/Total alternate lines
- **Signal:** Popover was swapping both teams' lines on one tap. Left side = team A, right side = team B — change only the one tapped. Remove the red row stroke; use the same hover/selection as the event row.
- **Do:** Each popover chip is its own button; tap updates only that side on the board + slip. Chips reuse `OddsButton` hover + primary selected fill. See `SOCCER_ALT_LINES.md`.
- **Don't:** Whole-row pick that moves both sides; destructive inset ring around the row.

### 2026-11-12 — Alt-line: main line centred, pair moves, tapped pick to slip
- **Sentiment:** negative (correcting the per-side change)
- **Surface:** Soccer Spread/Total alternate lines
- **Signal:** “what we did was wrong” — main/default line must be the centre row; higher lines above, lower below (4.25, 4, 3.75, **3.5**, 3.25…). Tapping an option updates the **pair** on the event row and adds the **tapped** pick to the betslip.
- **Do:** Sort rows high → low; active board line overlays the board chips; tap → pair on board + tapped pick on slip (replace existing leg for that event market). See `SOCCER_ALT_LINES.md`.
- **Don't:** Per-side line state that moves only one team on the board; ascending lists; tap that changes the board without adding the pick.

### 2026-11-12 — Alt-line reopen: anchor on main line, not selection
- **Sentiment:** mixed (first open “perfect”)
- **Surface:** Soccer Spread/Total alternate lines
- **Signal:** On reopen the menu re-centred on the red (picked) line; main line must always be centre.
- **Do:** Anchor the menu on the main/default row every open; selection only changes chip fill.
- **Don't:** Re-anchor the ladder on the picked / board line.

### 2026-11-12 — Betslip: one selection per market
- **Sentiment:** neutral (new rule)
- **Surface:** Soccer betslip (board chips + alt-line popover)
- **Signal:** Only one market selection per market can be on the betslip; a newer pick updates the existing leg (Spread −1 (−110) → −2 (−115) shows only −2 (−115)).
- **Do:** Replace the leg in place for same event + market; different markets still stack into a parlay.
- **Don't:** Stack two picks from the same market (e.g. home + draw, or two spread lines).

### 2026-11-12 — No Asian handicaps; American lines + odds
- **Sentiment:** negative
- **Surface:** Soccer Spread/Total alternate lines
- **Signal:** Remove all x.25 / x.75 lines — should be American.
- **Do:** Half/whole-point ladders (±0.5 steps); valid American prices only (≤ −100 / ≥ +100), priced via implied probability.
- **Don't:** Quarter (Asian) lines; prices between −99 and +99.

### 2026-11-12 — Figma handover must match prod exactly, in situ
- **Sentiment:** negative
- **Surface:** sportsbook · Figma handover (alternate lines)
- **Signal:** “totals x button in figma is wrong, the event row also doesnt seem correct missing arrows on desktop and the lines seem off, i also want to see everything in situ, sub nav also doesnt look like what we have in prod, the odds selections is opening below rather aligned with the arrows like prod, sportsbook side nav from shell not loading in”
- **Do:** Rebuild screens from the live DOM (sub-nav, shell side nav with its icons, crests, desktop odds-rail edge chevrons, popover position) and compare a prod screenshot next to the Figma frame before handing over. Show every component in situ on the real page, not only isolated.
- **Don't:** Approximate shell pieces (side nav, sub-nav) or position overlays by guesswork; never ship a Figma component whose header layout differs between variants.

## 2026-11-12 (b) · Figma handover: complete prod pages + handover links
- In-situ pages must be the **whole** prod page: header as prod renders it (nav items, active pill, balance, badges), glass sticky sub-nav with its 1px stroke, tiles with prod icons, boards, Live Wins, SEO, footer. Not pieces.
- Mobile sub-nav must sit vertically centred in its 64px band exactly like prod (items 68×56, 4px top/bottom). Check vertical offsets of wrapped instances, not just widths.
- Every interactive affordance gets its states in Figma (e.g. the ">" open-event chevron: Default / Hover / Focus).
- Every handover carries three links together: **prod reference, Figma page, repo handover folder** (README, dev SKILL.md, tokens, components, journeys, acceptance).
- (Nov 12, later) Light mode must follow prod per surface: the **sub-nav is light glass in Light** (`--container` @72%), never dark; the **betslip stays dark in both modes** (prod root has `class="dark"`). Before handing over, check every screen in Light *and* Dark against prod with the mode toggled, and pin fixed-mode surfaces (betslip, header, footer) in Figma.
- (Nov 12, later) Chris loves the in-situ screens, but every Figma handover also needs a **Feature focus** frame: only the new/updated parts, broken down: numbered anatomy with tokens and NEW/UPDATED tags, before → after delta, all states, placement/measurement redlines. Put it first, straight after the Read me.
- (Nov 12, 17:05) Alt-line picker v2 from Chris (code + taste note SOCCER_ALT_LINES.md): 7 lines high → low, no scroll; main line is the centre row and sits exactly on the board chips; chips use OddsButton styling (no row stroke / red ring); tap = pair moves onto the board + only the tapped chip on the slip (one leg per event market, replaced in place; tap again removes); reopening never re-centres. When code changes, update Figma components, every screen that shows the popover, Feature focus, Motion/Dev notes and the handover together.

### 2026-11-13 — Site version switch lives in Laura's arrival message
- **Sentiment:** negative (moved)
- **Surface:** Site versions (V1, V2, …)
- **Signal:** Version toggle in the UBC was wrong — UBC only shows when logged in and skips onboarding.
- **Do:** On arrival (once per browser session), Laura's Intercom card says "You're viewing V1 · Current site." and lists other versions; tapping one saves it and reloads the site in that version. Registry: `lib/lumen/site-versions.ts`.
- **Don't:** Put the version picker in the UBC / account drawer, or behind login.

### 2026-11-13 — Version pop every landing + always in Intercom Home
- **Sentiment:** negative (once-per-session was wrong)
- **Surface:** Laura site-version arrival card
- **Signal:** "Pop only showed once and now I can't access it."
- **Do:** Pop on every landing with the messenger pop sound (like other Laura messages); keep the version list permanently in Intercom Home.
- **Don't:** Gate arrival messages behind sessionStorage "seen" flags, or leave a setting reachable only from a one-shot pop.

### 2026-11-18 — No auto-open Intercom for site version
- **Sentiment:** negative
- **Surface:** Laura site-version arrival pop
- **Signal:** "Intercom keeps popping up repeatedly — don't make it trigger open; I can go to Home manually."
- **Do:** Keep the version list in Intercom Home only; player opens it.
- **Don't:** Auto-open Intercom on every landing for informational messages (version, settings). Reserve auto-open for earned moments (welcome after join, level-up, VIP match).

### 2026-11-18 — V2: Challenges, Raffles, Races in Promotions side menu
- **Sentiment:** neutral (new direction, refs supplied)
- **Surface:** V2 site version · Promotions sidebar
- **Signal:** Wanted V2 with Challenges (Winna grid), Raffles (Rainbet weekly raffle), Races (Winna daily race podium + leaderboard) in the side menu.
- **Do:** Gate new features behind `useSiteVersion() === 'v2'`; translate peer layouts into Lumen cards/Tabs/tokens and BOL red banner art; reuse CasinoGameTile, RankCrest, toast, openAuth.
- **Don't:** Change V1 navigation when building V2 features; clone Winna/Rainbet blue/gold chrome or crypto coin icons.

### 2026-11-18 — Hates image-banner heroes on V2 promo pages; Challenges underwhelming
- **Sentiment:** negative
- **Surface:** V2 Raffles / Races / Challenges heroes + challenge cards
- **Signal:** "I hate the banners you made, layout can be cleaner, challenges looks underwhelming." Ref: Rainbet Casino Challenges (centered icon hero, horizontal cards with Play Game).
- **Do:** Use `PromoPageHero` — bordered card, soft primary radial glow, 64px primary icon tile, centered title with `text-primary` accent word, short subtitle, centered countdown/tabs/CTA beneath. Challenges = horizontal cards (art left; title, objective with bold numbers, Prize/Provider rows, full-width "Play Game" primary button that launches the game).
- **Don't:** Put promo art JPGs behind a black gradient with glass countdown overlays as page heroes; ship portrait-tile-only grids for challenges with no clear CTA; add a separate page h1 above a hero that already says it.

### 2026-11-18 — Races simpler (V1 card structure), raffle hero too tall, perforated tickets
- **Sentiment:** negative (refine)
- **Surface:** V2 Races / Raffles
- **Signal:** "Daily race can simplify like Rainbet and structure more like our daily race cards; raffle banner is so tall; tickets should be perforated."
- **Do:** Races = page h1 + Daily/Weekly tabs on the right → V1-style status card (title + mono clock, Position / Wagered / Current Prize cells) → leaderboard. Raffle hero = `PromoPageHero compact` (one row: icon + title left, countdown + CTA right). Tickets = stub + dashed perforation + half-moon notches, "Draw #N" over the number.
- **Don't:** Tall centered heroes or top-3 podium cards on races; flat pill tickets.

### 2026-11-18 — Red stroke + glow on promo hero = "AI slop, harsh"
- **Sentiment:** strong negative
- **Surface:** V2 Raffle / Race top cards
- **Signal:** "Looks shit, AI slop, not clean, why the stroke, where is the subtleness, so harsh."
- **Do:** Keep the standard card (`border-border`, normal shadow). If adding atmosphere: a faint primary wash (~9%) in one corner and a near-invisible slow sheen (foreground ~3%, 9s). Claimed/confirm state = quiet muted text + small success check.
- **Don't:** Primary-tinted borders, inset red hairlines, outer red glows, big glowing icon shadows, bordered success chips. Subtle > loud, always.

### 2026-11-18 — No red accent words in headings; promo heroes = homepage hero style
- **Sentiment:** negative
- **Surface:** V2 Raffles / Races / Challenges headers
- **Signal:** "I hate the red text on headers only, we don't do this anywhere else. Look how clean our homepage 'Built for winners' banner is — same style."
- **Do:** `PromoPageHero` = solid `bg-primary` banner, `rounded-[14px]`, Figtree 900 white title, white/95 subtitle, white Register-style CTA (`PROMO_HERO_CTA`), `bg-black/20` tiles for icon / countdown cells / stats. Same recipe as `home-hero.tsx`.
- **Don't:** Two-tone headings ("$20K **Weekly Raffle**" in red), dark card heroes with red glows, coloured accent words anywhere in titles.

### 2026-11-18 — No icon tiles next to promo hero titles
- **Sentiment:** negative
- **Surface:** V2 Raffles / Races / Challenges banners
- **Signal:** "Remove the icons next to the headers on raffles races and challenges."
- **Do:** Promo hero is type + CTA + countdown only (homepage "Built for winners" density).
- **Don't:** Ticket / trophy / target icon chips beside the title.

### 2026-11-18 — V2 Promotions arrival product tour
- **Sentiment:** positive (requested)
- **Surface:** V2 /promotions
- **Signal:** On V2, arriving at Promotions should run a product tour for Challenges, Raffles, and Races (new Daily Race location).
- **Do:** Once per browser (`lumen-tour-seen-v2-promotions`); spotlight sidebar/drawer `data-tour` hooks; open mobile drawer for targets; short COPY.md facts.
- **Don't:** Auto-open Intercom for this; re-fire every visit; point Races at VIP Hub in this intro.

### 2026-11-18 — Promo tour needs welcome + no AI slop / no dashes
- **Sentiment:** negative
- **Surface:** V2 Promotions product tour
- **Signal:** "Not very welcoming, introduce with party emoji then where to find them; remove AI slop text and dashed, I keep telling you."
- **Do:** Open with centred 🎉 welcome ("What's new" / short fact / Let's go); then spotlight Challenges → Raffles → Races with one-line facts. Progress = equal dots (not elongated dashes). No em-dashes in player copy.
- **Don't:** Jump straight into a cold nav spotlight; pitchy multi-clause bodies; em-dash lines; stretched pill "dash" progress.

### 2026-11-18 — Soccer event view (live + pre-match), V1
- **Sentiment:** negative on the reference, positive on the direction
- **Surface:** `/sports/soccer/event/[id]` (opens from board team names / row chevron)
- **Signal:** "The reference design is shit; live shows live stream + match tracker on the right; highest quality, look at bet365; build on V1."
- **Do:** Markets left, sticky rail right (lg+): live = Live Stream / Match Tracker tabs + Stats / Timeline; pre-match = Who wins? + Form + Head to head + Match info. Mobile: media in-flow above the market pills. Ladders show main line ±1 with "Show all N lines". One shared slip store across board + event view.
- **Don't:** Asian handicaps or quarter lines; wall-of-rows all-open ladders; a homemade stream clip from another sport; gate this behind V2.

### 2026-11-18 — Event rail under sub-nav, alt points, NFL + slip + My Bets
- **Sentiment:** negative (rail), positive (scope requested)
- **Surface:** event view, `/sports/football`, betslip, `/sports/my-bets`
- **Signal:** "The side panel is going under the sub nav, should stick before"; wants alt points dropdown for goals; NFL league + event; straights / parlays / SGPs in slip and My Bets; confirmation; "product owner prototype: don't use design, just the content."
- **Do:** Stick to `--shell-chrome-h`; reuse `AlternateLinePicker` on the event view; one generic event view per sport model; auto SGP / parlay in one slip; neutral Pending pill. See `US_SPORTS_BETSLIP_MY_BETS.md`.
- **Don't:** Hardcoded sticky tops; copy the prototype's look; slip mode tabs; red Pending pills.

## 2026-11-18 — Sports round 2 (negative)
- Don't: US grid board ("looks awful") → Do: league cards with column rail (header over two chips), See All + Show N More.
- Don't: text tabs for Live Stream / Tracker → Do: square icon buttons like bet365.
- Don't: bespoke My Bets ("looks shocking", broken on mobile) → Do: reuse Bet History table/figures/expand patterns.
- Don't: auto-pop the betslip on route changes → Do: open only on first pick.
- Don't: accordion hover touching content → Do: inset hover with spacing.
- Do: team names above alt-line popup; spinner on sub-nav taps.

## 2026-11-18 — Sports round 3 (negative)
- Don't: clustered football odds → Do: gaps per market + period dividers like soccer.
- Don't: empty betslip after removing last pick → Do: close it.
- Don't: alt-popup labels touching chips; pitch touching panel edges → Do: spacing.
- Don't: blue links in My Bets; boxed figures card top → Do: muted links; pill tabs + flat stats strip.
- Do: All Football tile; live score + clock on My Bets live legs.

## 2026-11-18 — Football board style (negative)
- Don't: period dividers / stacked chip columns on the football board → Do: copy the soccer board layout (header over side-by-side chips, gap between markets).
- Correction: keep the American top/bottom stacking, but with the soccer chip style and spacing. Not side-by-side chips.

## 2026-11-18 — Event markets (negative)
- Don't: put every ladder behind the alt popup → Do: full-list layouts for Asian Handicap, Goal Spread 3-way, team totals per team, 1H correct score.

## 2026-11-18 — Live glow + outrights (negative)
- Don't: red border / glow on live cards → Do: faint left-edge red wash only.
- Don't: short outright list cards → Do: searchable grid, top 12 + Show all.
- Don't: hide the betslip after navigation → Do: always show the collapsed dock when picks exist.

## 2026-11-18 — Sports Home (positive / locked)
- Do: `/sports` real home — casino banners, Popular live mix (soccer+NFL) with ML % bar, sleek SGP pack shelf (whole pack → slip as one SGP), Games/Outrights/All Leagues, Premier League then NFL boards, Live Wins + betslip.
- Don't: redirect Sports Home to soccer; invent PropShopX chrome; put SGP packs as single-leg adds; Sports Home sidebar active off exact `/sports`.
- See `SPORTS_HOME.md`.

## 2026-11-18 — Sports Home round 2 (negative)
- Don't: wrap banner row in extra padding (clips banners); rainbow green/amber/red % bars; static Popular cards; home-only board copy missing market titles/odds; SGP leg list with abbreviations; SGP shelf above the boards.
- Do: banner row owns its gutters; monochrome ML bar; casino-tile spring hover on Popular; reuse soccer `SoccerLeagueBoard` + NFL `LeagueCard`; SGP timeline cards with full selection copy + board odds chip; SGP below Premier League. See `SPORTS_HOME.md`.

## 2026-11-18 — Sports Home round 3 (negative)
- Don't: invent shelf icons / put them in a square card; Games/Outrights/All Leagues + filter icon on Sports Home; invisible grey bar segments; aggressive hover lifts; flat SGP headers with no hierarchy.
- Do: Figma shooting-star Popular icon bare; Starting Soon / Live / Not Started; sport chips on Popular; live red glow on live cards; Odds Boosts carousel under SGP; solid grey secondary bar; subtle hover on all cards; event plate behind teams + chevron. See `SPORTS_HOME.md`.

## 2026-11-18 — Sports Home round 4 (negative)
- Don't: blank red circles for selected SGP legs; cards that navigate with no feedback; status pills on Sports Home (for now).
- Do: ticked nodes; banner-style preloader on Popular / SGP / Boost cards when opening an event.

## 2026-11-18 — My Bets tabs
- Do: All first in the status pill track (All → Pending → Settled); default All.

## 2026-11-18 — Mega Parlay icon
- Do: sports sidebar Mega Parlay uses Lumen DS hexagon **MP** mark (`ShellIcon megaParlay`, `public/shell/figma/sports/mega-parlay.svg` from 52196:37903) — not the users/people glyph.

## 2026-11-18 — Event Back
- Do: from Sports Home → event → Back lands on `/sports`. Same for soccer/football/My Bets.

## 2026-11-18 — Betslip underfunded
- Do: **Deposit to place bet** when balance < stake; open cashier. Don't place on $0.

## 2026-11-19 — Sports V3 markets (negative → corrected)
- Don't: make V3 a replacement for sports (dropping betslip, SGP, Odds Boosts carousels, match tracker / streams, parlay nav); multi-colour chart lines or green/red Yes/No buttons; rails that clip inside the page gutter; a collapsed betslip dock with no affordance.
- Do: V3 = traditional sports **plus** Polymarket-style content (Markets shelf under Popular, event "Who wins?" chance card, My Bets titled Portfolio with an account-value hero); monochrome like the ML % bar with neutral price chips; rails bleed to the gutter like the banner row; up chevron far right on the collapsed slip dock. See `SPORTS_V3_MARKETS.md`.

## 2026-11-19 — Sports V3 markets polish (mixed)
- Do: keep traditional + Polymarket mix (Markets shelf + event Who wins? + Portfolio on top of real sports).
- Don't: open a trade side sheet on Buy / Yes / No — market prices go into the **normal betslip** (fly + dock), same as board odds.
- Don't: side-by-side chart + truncated Buy column ("block UI") — stack header → chance → full-width chart → full-width outcome rows.
- Do: make each chart line clearly tied to a team (short end labels + matching stroke swatch on the row; solid favourite / dashed others, still monochrome).

## 2026-11-19 — Betslip live + event alt grids + Markets card
- Do: live legs on the betslip show **clock + score** next to the event (red clock, bold score, muted event name). Same on SGP headers.
- Do: event-view ladder markets (Alternate Spread / Total / …) show **all lines in a 2-col grid**, not main pair + alt stepper.
- Do: V3 featured Markets card is compact and includes that game’s Yes/No markets in the same card.
- Don't: rename My Bets to Portfolio — keep **My Bets** in nav / rail / dock / page title (account-value hero on V3 My Bets is fine).

## 2026-11-19 — Markets featured + rails
- Don't: crush the featured Markets card (96px chart, h-10 rows, range tabs jammed into the chance line).
- Do: featured = header → chance → ~140px chart → range → full moneyline rows → **More markets** as a 2-col grid of Yes/No cards.
- Don't: nest HorizontalRail inside padded sections with extra `-mx` (clips under shell `overflow-x-hidden`).
- Do: title in `px-4/6`, rail full column width with its own gutter + snap-start (same as banners).

## 2026-11-19 — Featured Markets not skinny rows
- Don't: moneyline as full-width h-12 strips with Buy on the far right + short chart + range jammed next to chance.
- Do: one padded featured card; ~180px chart; range under chart; moneyline + more markets as 2-col grids that fill the card.

## 2026-11-19 — Top movers density
- Don't: stretch Top movers with `justify-around` / `flex-1` to match the tall featured card.
- Do: `h-fit self-start` packed rows; event label as secondary line.

## 2026-11-19 — Movers gap + football/soccer shelves
- Don't: stretch Top movers to featured height (empty void inside or below).
- Do: pack movers; put More markets full-width under the pair.
- Do: Football/Soccer — SGP mode pill; Odds Boosts + Mega Parlays under boards; V3 Markets filtered to that sport.

## 2026-11-19 — Kalshi CTAs + kill Markets grid
- Don't: “Buy 43¢” on market CTAs (Kalshi uses % pills + multipliers).
- Don't: nest mini-cards / separate More-markets grid under featured (looks like a broken dashboard).
- Do: chance pill CTA (`59%`); multiplier beside row (`1.61x`); one featured card with dense outcome + more-market rows; Top movers packed with ~9 teams (no empty stretched column).

## 2026-11-19 — Sport mode pills + featured card
- Don't: put Odds Boosts / Mega Parlays under Games boards.
- Do: Football/Soccer sub-nav = Games | SGP | Odds Boosts | Mega Parlays | …; Markets only at bottom of Games.
- Do: featured card = roomy 2-col outcome tiles + more-markets cards; Kalshi % pills + multipliers (not skinny rows, not Buy ¢).

## 2026-11-19 — Movers tabs + real megas
- Don't: leave empty gap beside featured / stretch an empty movers card.
- Do: one side panel with tabs **Movers | Volume | Live**, `items-stretch` to match featured height, list scrolls inside.
- Do: Mega Parlays = **4+ legs**, big odds — never 2-leg “megas”.

## 2026-11-19 — Featured too huge + market topic filters
- **Sentiment:** negative
- **Surface:** Markets shelf / featured card
- **Signal:** Hates the oversized featured card; wants it smaller; wants filters Football / Soccer / Entertainment / Politics.
- **Don't:** Room-filling featured (tall chart + big outcome tiles + fat more-markets grid); stretch side panel into empty void.
- **Do:** Dense featured (`h-fit`, ~104px chart, compact team header, outcome rows with multiplier + % pill); category pills **All | Football | Soccer | Entertainment | Politics**; side panel `h-fit self-start`.

## 2026-11-19 — Kill featured More markets
- **Sentiment:** negative
- **Surface:** Markets featured card
- **Signal:** Doesn't like the bottom “More markets” Yes/No block on the featured card.
- **Don't:** Nest spread/total / Yes-No props under the featured card.
- **Do:** Featured = moneyline (or topic outcomes) only; props live in the Market questions rail.

## 2026-11-19 — Movers Yes/No context + Popular filter chips
- **Sentiment:** negative
- **Surface:** Markets shelf filters + movers side list
- **Signal:** Bare “Yes/No” doesn’t say what you’re betting on; wants Politics/Entertainment icons; Markets filters should match Popular chips (not a different red pill track).
- **Don't:** Show Yes/No without the question; invent a separate red mode-pill filter under Markets; empty minus-circle marks for topic rows.
- **Do:** Mover primary = `Yes · {question}`; category icon marks; Markets chips = same as Popular (`h-8 rounded-lg` + ShellIcon football/soccer/entertainment/politics).

## 2026-11-19 — 3-up trending + side segmented filter
- **Sentiment:** negative
- **Surface:** Markets shelf
- **Signal:** One huge featured market wastes the row — fit 3 across; side table still bad; want SEA/SF-style tabs or filter icon; “All” should say **Trending**.
- **Don't:** Bare All label; ugly flat Movers/Volume/Live underline tabs without a category control.
- **Do:** First filter chip = **Trending**; side = pill segmented Movers|Volume|Live + filter popover; rows keep question context + ShellIcon marks.

## 2026-11-19 — Keep main card; 2 equal triples
- **Sentiment:** negative
- **Surface:** Markets shelf
- **Signal:** Hates uneven tiles; only 1 market per tile; removed the main chart card by mistake; wants **3 markets side-by-side** inside a card; click opens more markets.
- **Don't:** Replace the featured chart card with a row of mismatched single-market tiles.
- **Do:** Keep **main featured** with **3 markets across** on that card.

## 2026-11-19 — No invented secondary cards; 3 across ON featured
- **Sentiment:** negative
- **Surface:** Markets shelf
- **Signal:** Still one market stretched full-width on featured; hated the extra COV/MUN triple cards (“where did these come from, I didn’t ask”); wants polish/alignment.
- **Don't:** Invent a second row of event cards; stretch moneyline alone across the featured card.
- **Do:** **Only** the main featured card (+ side movers + questions rail). Featured footer = **Winner | line | line** three equal columns. Click featured → event for more.

## 2026-11-19 — Featured CTA size + movers height align
- **Sentiment:** mixed (better, but polish)
- **Surface:** Markets featured + movers
- **Signal:** Odds pills too small / misaligned; featured bottom edge not aligned with movers panel.
- **Don't:** Tiny `h-7` % pills.
- **Do:** Column CTAs `h-10` / ~72px wide with label+multiplier stack.

## 2026-11-19 — No stretch gap on featured
- **Sentiment:** negative
- **Surface:** Markets featured
- **Signal:** Massive empty gap between chart and the 3 market columns after height-stretch.
- **Don't:** `mt-auto` that pulls markets to the bottom of a tall card (void under the chart).
- **Do:** Featured content packed under the chart; outer cards may `items-stretch` so **borders** align.

## 2026-11-19 — Movers top 6 + border align
- **Sentiment:** mixed
- **Surface:** Markets movers
- **Signal:** List too long; still not aligned with featured.
- **Don't:** Dump 12–14 mover rows; leave featured/movers tops/bottoms mismatched.
- **Do:** Side list = **top 6** only; `items-stretch` so card chrome bottoms match; filler under the 6 rows (not under the featured chart).

## 2026-11-19 — Markets pair must not collapse
- **Sentiment:** negative
- **Surface:** Markets shelf / category filters
- **Signal:** Entertainment (sparse) shrunk the movers table and broke the page layout.
- **Don't:** Let featured+movers height follow sparse content and collapse the shelf.
- **Do:** Featured keeps **`min-h-[440px]`**; empty category shows a full-height empty card.

## 2026-11-19 — Kill movers filter + empty filler
- **Sentiment:** negative
- **Surface:** Markets movers
- **Signal:** Table still bad; remove the filter button; empty void under the 6 rows.
- **Don't:** Filter icon on movers; stretch/filler under a short top-6 list.
- **Do:** Movers = tabs only; category filter stays on the shelf chips above.

## 2026-11-19 — Movers row count fits featured height
- **Sentiment:** mixed
- **Surface:** Markets movers
- **Signal:** Show an amount that matches the trending/featured card height (not a fixed 6 with leftover void).
- **Don't:** Fixed row count that leaves empty chrome or overflows the featured.
- **Do:** `ResizeObserver` on featured → movers shows however many rows fit that height (`h-fit`, no filler).

## 2026-11-19 — Featured = event Who wins? + hover
- **Sentiment:** negative
- **Surface:** Markets featured
- **Signal:** Lost hover when selecting; don’t want the 3 market columns — match event-view Who wins? tiles.
- **Don't:** Winner|line|line column footer on featured; missing hover/selected chrome.
- **Do:** Event-view outcome tiles (swatch · crest · % · mult · change · % pill); tile hover + selected border; card `hover:border-foreground/15`.

## 2026-11-19 — Movers same height as featured card
- **Sentiment:** negative
- **Surface:** Markets movers
- **Signal:** Side list widget still shorter than the featured card; bottoms must align.
- **Don't:** `h-fit` / `items-start` leaving movers shorter than featured.
- **Do:** Grid `items-stretch` + both cards `h-full`; fit row count to featured height; list scrolls inside if needed so outer borders match.

## 2026-11-19 — Featured options carousel not stack
- **Sentiment:** negative
- **Surface:** Markets featured / Who wins? tiles
- **Signal:** Multi-outcome options wrapping to a second row with empty space (“like the offering” → carousel).
- **Don't:** Stack / wrap outcome tiles into a multi-row grid when there are more than fit.
- **Do:** One-row carousel when 3+ outcomes (swipe; glass arrows on fine pointer); 2-outcome stays side-by-side grid.

## 2026-11-19 — Markets category pills clipped again
- **Sentiment:** negative
- **Surface:** Markets category chips / sub-nav
- **Signal:** Entertainment chip cropped mid-label; wants full-width track again.
- **Don't:** Let shell `overflow-x-hidden` clip pills mid-label when the row expands past the column.
- **Do:** Full-width pill track (`w-full min-w-0` + `overflow-x-auto`); padding on the track; chips `shrink-0` + `whitespace-nowrap`.

## 2026-11-20 · Betslip parlay row
- **Signal:** “there is a bug on the figma betslip, the betslip should not have this grey box on the parlays should be just a divide line.”
- **Do:** The Parlay row in the betslip sits on the popover surface with only a 1px `border` top divider, like prod. Compare the Figma betslip with a prod screenshot of the open drawer before handing over.
- **Don't:** Put a filled band (secondary or any tint) behind the Parlay row, or any surface the prod slip doesn't show.
- (Nov 20, later) “now the divide line is wrong colour, you have it black, in prod is not black.” Dividers use the `border` token exactly as prod renders it (faint white on dark), never a solid black line. After any Figma fix, screenshot the fixed part in situ, in both modes, next to prod.

## 2026-11-25 · League logos
- **Signal:** “no it should be a transparent svg logo”
- **Do:** League logos are transparent SVGs, logo only, taken from the Lumen "League Logos" page. They live in the demo site at `/leagues/<sport>/<country>/<league>.svg` (see `manifest.json`). Check exports on a dark surface before committing.
- **Don't:** Ship the Figma library tile (grey canvas, white card, icon frame) behind a logo.

## 2026-11-25 · V5 Combos — build on V1, no AI slop
- **Signals:** "why is it flashing and not in my brand style" · "we have an existing betslip which i would like to keep" · "i dont like these live bets, i meant live bets on the event view … number stream up with bets being placed" · "still dont like the design, looks like ai slop, look at my v1 sportsbook" · "i hate where the combo builder button is, maybe nicely integrate to the selection section" · "this top section looks awful" · "i hate the strokes on hover … just make it light up on hover" · "keep the right side for match tracker and streams and stats, one thing [prediction markets] don't offer, so it's an advantage" · "this pop up is also awful, maybe launch it when i close the betslip … betslip could do with a refresh but keep SGP and combo at the bottom".
- **Do:** Start every new sportsbook version from V1's building blocks (breadcrumbs, league tiles, mode pills, V1 card, Typography, odds chips) and layer the new idea on top. Hover = surface lights up. Put new entry points inside existing UI (Selections bar), not as floating buttons. Event view keeps stream / tracker / stats in the rail. Follow-up offers appear after the slip closes, docked where the slip was, no overlay. Keep the existing betslip logic; refresh its look per version; SGP + combo stay at the bottom.
- **Don't:** Hero banners, uppercase tracked eyebrows, font-black headlines, glow / rainbow / pulsing, stroke changes on hover, primary card borders for "selected", live-bet feed lists, a modal over the open betslip, a tinted band behind the combo row.

## 2026-11-25 (evening) · V5 Combos — round 3
- **Signals:** "the betslips need to look better … our SGP style looked better" · "combo builder page should use same betslip, but show on the selection pick 2 markets" · "i like the bold fonts" → "needs to align with rest of site" · "bring back odds boosters carousel … buy points alt points … banner carousel" · "show the up down arrow that opens drop down" · "dont use red icons, ever" · "hover light is too bright" · "see all should be boxed like casino" · "remember we do use these for sub navs" (V1 pill track) · "timer should keep going not stop on hover, make 20 seconds" · "double close, not a great experience" · "same game parlay and mega parlay are basically same game combos and mega combo" · "add content for every sport in the side nav".
- **Do:** Reuse V1 pieces whenever one exists (pill track, alt-line dropdown, SGP card timeline, shelf header with boxed See All). Bold type at the casino scale. Neutral icons. Subtle hover (`bg-accent`). One close per surface. Builder = the real betslip. Timers keep running.
- **Don't:** Red icons, ‹ › line steppers on cards, text-link "See all", custom tab styles for sub-navs, display-size black type, two X buttons side by side.

## 2026-11-25 (night) · V5 Combos — round 4 (Kalshi layout, full sportsbook)
- **Signals:** "can't have a full section on combos, split it up with other widgets" · "browse markets section on home … more sports focused, although we do offer entertainment and politics" · "i dont like these big gaps" · "layout is really bad" · "back button before the title" · "not all games have hover states" · "add way more markets on event view, look at our V1" · "just have the gap where draw is meant to be" · "why are these arrows just hovering here" · "this drop down is awful" (native select) · "trending and search aligned with end of sub nav, right side sticky, casino section in there" · "these icons are black … terrible" · "Slots, Blackjack, Live casino, Originals [+ Top 10] … 16 games each … launch in a mini player I can drag, theatre, full screen" · "allow me to launch casino games even without funds" · "clipping is ridiculous, fade out on the right" · "on the sports page you're showing leagues, you should show sports" → later "remove the sports [tabs on home], we already have it in sub nav" · "fade the bottom of the scroll" · "cramped … animation should be like tinder cards, swipe away on mobile" · "this card icon looks shit" · "red glow … something more elegant" · "I like this combo logo" (holographic double-diamond +) · "combo builder: props, player props, futures, all sports — entice more than one bet" · "glass at the top like the sub nav" · "full height betslip in the builder" · "our sub navs don't add scroll bars — check casino/VIP" · "arrows on desktop only, never mobile" · "add more sports in the sub nav" · "remove the combo builder button when the slip is open" · "hovers in light mode are so dark" · "I still can't click basketball, boxing, golf … let me navigate the sportsbook freely".
- **Do:** Kalshi structure: main column + sticky right rail from the top (promos, movers, casino, forecasts). Interleave combos with other widgets. Grids never leave holes (lone card spans, single card fills). Scroll areas fade at the edge that has more; desktop gets glass chevrons, phones just swipe. Sub-navs: no scrollbars; on phones the capsule scrolls edge-to-edge as one unit (casino behaviour). Every sport in the nav has a real lobby, events and deep markets. Neutral icon tiles; the holographic combo mark is the Combo builder identity. Light-mode hover is a whisper (`--v5-hover`).
- **Don't:** Native `<select>`, scrollbars, hard-clipped carousels, red glows, black glyphs, repeating the sport list on home when the sub-nav already has it, combo builder button inside the open slip, real people's names (players/fighters/golfers/horses are invented).

## 2026-11-26 · V5 Combos — round 5 (polish)
- **Signals:** "this arrow should be a go to casino cta … see more rather than that arrow" · "not showing active state when clicked … side nav goes to top when I click a sport" · "popular widget broken" · "there could be 100's of leagues and multiple countries … popular leagues, then dropdown to select countries" · "the headers can be improved, looks a little messy" · "don't highlight every related side nav item" · "clean the logo up and use on combo builder cta and cards".
- **Do:** Rail sections end in a text CTA ("Go to Casino", "See more"). Side nav keeps its scroll position and lights exactly one item: the one the player clicked, else the first match. Leagues = popular chips with logos + an "All leagues" menu grouped by country with search. Header order: back · title · sort · search, then markets pill track, then league chips. The combo mark is the single identity for combos: Combo builder CTAs, combo cards (popular / same game / mega), builder header and meter, slip hints, rail promo, bet stack. Pastel gradient on dark, deeper gradient on light. Moving sheens sit under the label, never over text. Sport icons are the monochrome sub-nav glyphs everywhere (no dark artwork on dark pills).
- **Don't:** Arrow-only rail heads, the same sport lit three times in the side nav, flat text-tab league lists, a raggedly masked logo, shimmer that washes over copy in light mode.

## 2026-11-26 (morning) · V5 Combos — round 6
- **Signals:** "I don't understand this card's icons" (Live hub logo grid) → "use live betting icon" · "this doesn't go anywhere" (Season forecasts See more) · "click the leagues, icons and text → league page, with futures, odds, trending" · "we made a sports activity feed, add it to pages; remove the casino live activity at the bottom of sports pages" · "activity feed looks broken … filter tabs need cleaning up" → "table looks messy, simplify it and make it useful" · "confirmed betslip needs to be cleaner, remove the live casino tiles" · deck: "on desktop add next arrows, more selections, a close button" · "make our combo meter a bit like this [segmented boost ladder] and show in betslip" · "on odds boost add the odds boost logo" · "browse markets higher up on home" · "betslip header looks shit" (Your combo / Pick 2+ markets) · "this sub nav doesn't work on mobile" · "combo page still has old league menu" · "sticky bit of the betslip is too big".
- **Do:** Leagues are pages (`/sports/<sport>/<league>`): logo + league name on any card link there. Activity = one line per bet (league tile · selection · game line · player + stake · odds button that copies the bet); controls in the title row (All/Combos/Wins switch, scope menu, play/pause). Identity marks: holographic combo mark, warm-gradient boost rocket. Combo boost ladder (x1.05/x1.15/x1.25/x1.5 at 4/6/8/12 legs ≥1.50x). Slip: "Your combo" header with help; pinned footer compact (one-line combo row, stake + to-win side by side). Mobile chip rows: one edge-to-edge scroller, menus as bottom sheets.
- **Don't:** Decorative logo grids as icons, dead CTAs, casino cross-sell on sports receipts or sports pages, wide multi-column tables, uppercase tracked tab rows, real player names (V1 boost copy is rewritten).
- **Round 6 follow-ups (08:36–08:39):** "the question mark can be a filter — singles, combos or SGP, whatever we offer" → slip header bet-type menu showing only available types; switching clears the other types' stakes. "confirmation betslip has a different style — make it look like a ticket" → V5 ticket receipt (slip timeline, notched perforation, stake / to win, ticket no. + time), green placed check. "remove the bottom close button" (deck) → X in the receipt bar only. "price at bottom … roll up with a shimmer, there is no hierarchy" → deck payout panel: "Pays $X" rolls up from the stake, then a soft sweep (`.v5-pay-shimmer`).
- **Round 6 follow-ups (08:40–08:53):** "hovers are clashing" (menu: only the hovered row fills; the picked one gets a tick) · "circle on the close arrow" · "activity odds don't go red; play the table by default" · "combo page betslip is just for combos, no singles" · "I still hate the mobile dock" → floating glass capsule · "remove the back button / logo top left on combo mobile" → search + close only · "the filter shouldn't make my single disappear — combo and straights on one page, the filter just opens the section" · "other sports don't have match trackers; no fades; the breadcrumb looks weird (wrong sport icon); are you using Lumen?" · "I want my match trackers and streams back" (the rail fade wrapper was squashing them — fixed with shrink-0) · "score not aligned" (switcher right column) · "should be able to switch leagues too".
- **Do:** Every live game gets a tracker: V1 soccer/NFL keep their stream + tracker; other sports get a V5 tracker (court/rink/net/table/diamond/cage/ring/pitch/pool) and soccer leagues also get the stream. Breadcrumb = round back · sport glyph / league ▾ / game ▾. Menu rows keep one fixed right column.
- **Don't:** Hard-clipped sticky rails, wrong sport glyphs, outline boxes on breadcrumb buttons, a filter that hides or clears bets.
- **Round 6 follow-ups (08:54–09:06):** "back on events goes to My Bets — should go back to last location" (router.back, league page fallback) · "boost meter text looks a mess" (title + one status, tier labels under the bar) · "My Bets / reuse look out of place … iOS share style circles; the line over the notch kills the ticket effect" · "top section too big, don't make My Bets red" · "add a button that launches the stacks; stacks blend into the background — centre of the page with a blurred overlay, like a game; better swipe-out; timer shakes and goes red at the end" · "I can't deposit and place a bet on the combo page" (cashier was behind the builder sheet).

## 2026-11-26 (midday) · V5 Combos — real-device mobile pass
- **Signals:** "league names get cropped so much" ("Pre…") · "text overlapping on cards" (line stepper under the %) · "that spreads selector on mobile doesn't work great" · "the browse markets sub nav doesn't scroll" · "when I click cards I don't get any feedback — a little bounce, and a loader so I know it's loading" · "the stake input blends in — animate the stroke or shimmer the stake text" · "on event view the breadcrumb dropdown gets cut off" · "stats on mobile should be a toggle on the match tracker, not at the bottom" · "I don't like this drawer, a dropdown will be fine".
- **Do:** Phone titles drop a size and wrap to two lines; sort is icon-only on phones. Line steppers get their own full-width swipeable row on phones (picked line centred, no arrows). Filter rows wrap. Cards squeeze on press with a springy release and show a spinner until the next page loads. An empty stake field sweeps its edge and shimmers "Enter stake". Dropdowns (not drawers) are fixed to the viewport and clamped 16px inside the edges. Phone live stats are a tab on the stream / tracker card.
- **Don't:** Bottom-sheet drawers for simple menus, anything overlapping a percentage, rows that can't be reached on a phone.

## 2026-11-26 · V5 betslip stake + mobile stats (follow-up)
- Stake field still "too blended" → filled field, stronger edge sweep, `$` + blinking caret where the amount goes, "Enter stake" hint. Kept.
- Tried a darker dock behind the stake/place area → "different colour sucks". Slip stays one surface.
- Tried the place button as a dimmed "Enter a stake" CTA → "sucks". Keep "Place $X" (disabled at $0).
- Event view (phones): stats must never fall to the page bottom. Live V5 tracker has a Stats tab (bars + form, H2H, info); pre-match gets a Chance / Stats toggle card at the top.
- Spread cards on phones: rows truncated to the same text ("Barcelona win by…") → line first ("Win by over 5.5 points"), team as the sub line, label wraps to 2 lines.
- Market cards (spreads / totals / props): the whole card must open the event view, with the loader showing — not only "View market". Done with a stretched link under the content; Yes / No, line picker and league links stay their own taps. Loader veil made stronger (spinner on a chip).
- Combo builder (phones): opening the slip must not leave the builder → slip is now a sheet over the builder (scrim, drag handle, minimise), stakes kept between opens.
- Combo builder slip is combos only → its own feel: combo mark tile + "Combo builder" eyebrow, multiplier title ("3 legs · 14.83x"), numbered leg chain, no bet-type pill, "Place combo $X".
- Hated the red "Review" button on the collapsed combo bar → replaced with the same round chevron as the slip's minimise; count badge neutral (no red).
- Bug: after placing, adding picks from the bet stack then reopening the slip showed the old confirmation. V5 slip now drops the ticket once it goes to the stack and whenever a new pick lands.
- Bug: combo builder → place → close slip → no bet stack. Cause: the stack opened *behind* the builder (both z 255; builder later in the DOM). Stack now z 265. Also every way of closing the phone sheet (scrim, drag, minimise) and closing the builder with a ticket showing now hands the ticket to the stack once.
- "All leagues" on phones: the bottom sheet got stuck and wouldn't close → now a dropdown under the button (like the other menus): close X, list scrolls on its own (overscroll-contain), never runs under the bottom bar, no keyboard pop on open. Active chip only auto-scrolls when it's out of view (All leagues button stays visible).
- "Tap twice" on phones: likely the same-section hops (league chips, sport rail) giving no feedback while the next page loads. Chips now light up with a spinner on tap; V5 prefetches the sport and league pages so taps land first time.
- Sub-nav: "Combos" tile (combo mark) right after My Bets — opens the builder over the page; from pages without it, goes to Sports and opens it.
- Likes the V5 shelf edge fade (side with more to scroll fades out, no hard clip). Wants it on all full-width banners and carousels across the site, casino first to check. Done V5-only via the shared Carousel (Embla) + Live Wins rail; plain overflow rails elsewhere wait for sign-off.
- Side nav (V5): Combo Builder replaces Mega Parlay (mono combo icon; opens the builder over the page).
- Combo builder: "Mega Combos · 5+ legs" section under Popular Combos.
- Card loader sat at the top of hero cards (card styled its <span> children relative) → veil is now a div, covers the card, content blurred 3px, spinner dead centre.
- V5 homepage: static Top Markets / Trending Sports replaced by V5 Popular (live games carousel), Popular leagues and Browse markets; Activity gets a Casino / Sports switch; V5 slip + builder + bet stack on home; home dock shows Betslip once there are picks. V1–V3 home unchanged.
- V5 home: casino Activity was "way too different" from sports → new V5 casino feed in the sports shape (game tile, game + Won/Lost line, player + bet, multiplier button that launches the game; All / Wins / High rollers; play/pause). Didn't like Browse markets on home → swapped for Trending.
- Home Activity (casino): whole row launches the game, not just the chip. Providers moved under the Activity table (V5). Home trending block titled "Trending sports".
- V5 home: Providers under Jackpots (was messy above), with room before Live Casino. No combo builder entry on home; the Selections bar only appears once there are picks. V5: games open on an empty wallet — no forced deposit.
- Real phone: top quick links (Home / Casino / Live Casino / Sports…) needed ~5 taps. Row sits at y=0 with viewport-fit=cover — on newer iOS Safari that's under the status bar, where taps scroll-to-top. V5 phones: app padded by env(safe-area-inset-top); chips fill the row height. To verify on device.

### 2026-12-01 — Start every new sportsbook feature from V5 (Combos), which sits on V1'
- **Sentiment:** positive
- **Surface:** sportsbook · demo-site-v5-combos
- **Signal:** “still dont like the design, looks like ai slop, look at my v1 sportsbook”
- **Do:** Start every new sportsbook feature from V5 (Combos), which sits on V1's parts: breadcrumbs, league tiles, mode pills, the V1 card, Typography and odds chips. Layer the new idea on top; if it doesn't look like V1, it's wrong. <!-- rule:75b13bc6 -->

### 2026-12-01 — Use the Kalshi-style layout: a main column plus a sticky right rail fr
- **Sentiment:** positive
- **Surface:** sportsbook · demo-site-v5-combos
- **Signal:** “can't have a full section on combos, split it up with other widgets”
- **Do:** Use the Kalshi-style layout: a main column plus a sticky right rail from the top (promos, movers, casino, forecasts). Interleave combos with other widgets rather than giving one thing a whole section. <!-- rule:73c65781 -->

### 2026-12-01 — On the event view, keep the stream, match tracker and stats in the rig
- **Sentiment:** positive
- **Surface:** sportsbook · demo-site-v5-combos
- **Signal:** “keep the right side for match tracker and streams and stats, one thing [prediction markets] don't offer, so it's an advantage”
- **Do:** On the event view, keep the stream, match tracker and stats in the right rail, and give every live game a tracker. <!-- rule:9d6f129b -->

### 2026-12-01 — Don't build a second slip or float new buttons: keep the existing bets
- **Sentiment:** negative
- **Surface:** sportsbook · demo-site-v5-combos
- **Signal:** “i hate where the combo builder button is, maybe nicely integrate to the selection section”
- **Don’t:** Don't build a second slip or float new buttons: keep the existing betslip logic (refresh its look per version, with SGP and combo at the bottom) and put new entry points inside existing UI such as the Selections bar. <!-- rule:e2871ae8 -->

### 2026-12-01 — Don't open a modal over the open betslip. Follow-up offers appear afte
- **Sentiment:** negative
- **Surface:** sportsbook · demo-site-v5-combos
- **Signal:** “this pop up is also awful, maybe launch it when i close the betslip”
- **Don’t:** Don't open a modal over the open betslip. Follow-up offers appear after the slip closes, docked where it was. <!-- rule:3f79e760 -->

### 2026-12-01 — Every sport in the nav gets a real lobby, league pages, events and dee
- **Sentiment:** positive
- **Surface:** sportsbook · demo-site-v5-combos
- **Signal:** “I still can't click basketball, boxing, golf … let me navigate the sportsbook freely”
- **Do:** Every sport in the nav gets a real lobby, league pages, events and deep markets, so players can move around the whole sportsbook. <!-- rule:f07a0485 -->

### 2026-12-01 — No live-bet feed lists. The live feel is bets streaming up the event's
- **Sentiment:** negative
- **Surface:** sportsbook · demo-site-v5-combos
- **Signal:** “i dont like these live bets, i meant live bets on the event view … number stream up with bets being placed”
- **Don’t:** No live-bet feed lists. The live feel is bets streaming up the event's chance chart. <!-- rule:73b93a45 -->

### 2026-12-01 — Never red icons, red glows or black glyphs. Icons are foreground or mu
- **Sentiment:** negative
- **Surface:** polish · demo-site-v5-combos
- **Signal:** “dont use red icons, ever”
- **Don’t:** Never red icons, red glows or black glyphs. Icons are foreground or muted; red is for CTAs, the live clock and picked chips only. <!-- rule:a202cbef -->

### 2026-12-01 — Hover lights the surface up subtly (bg-accent); borders and strokes ne
- **Sentiment:** positive
- **Surface:** polish · demo-site-v5-combos
- **Signal:** “i hate the strokes on hover … just make it light up on hover”
- **Do:** Hover lights the surface up subtly (bg-accent); borders and strokes never change on hover, and light-mode hover is a whisper. <!-- rule:aae38fc0 -->

### 2026-12-01 — No native selects, scrollbars or hard-clipped carousels. Use styled dr
- **Sentiment:** negative
- **Surface:** polish · demo-site-v5-combos
- **Signal:** “clipping is ridiculous, fade out on the right”
- **Don’t:** No native selects, scrollbars or hard-clipped carousels. Use styled dropdowns; scroll areas fade at the edge that has more; desktop gets glass chevrons and phones just swipe. <!-- rule:1593c7a2 -->

## 2026-12-01 · Casino game info page (logged out)
- **Signals:** "the is is shit, should be a card at the top, this is not following my patterns a taste at all" · "also add Demo Play and Play for Real Cta, play for real launches onboarding"
- **Do:** Lead the page with one V1 card (`rounded-[10px] border bg-card` + soft shadow) holding the art, title, provider, the facts as value-over-label cells and the actions. Logged out: Play for Real (onboarding) + Demo Play (fun money). See `GAME_INFO.md`.
- **Don't:** A loose title and stretched fact boxes floating on the page with no card; Join / Login as a game's actions.

### 2026-12-01 — A page about one game leads with a V1 card at the top (rounded-[10px] 
- **Sentiment:** positive
- **Surface:** game info · demo-site-game-info-page
- **Signal:** “should be a card at the top, this is not following my patterns a taste at all”
- **Do:** A page about one game leads with a V1 card at the top (rounded-[10px] border bg-card with the soft shadow): the art, title and provider, the facts as value-over-label cells like the Daily Race card, and the actions inside the card. <!-- rule:f76e4cb0 -->

### 2026-12-01 — Logged out, a game's actions are Play for Real (opens onboarding) and 
- **Sentiment:** positive
- **Surface:** game info · demo-site-game-info-page
- **Signal:** “add Demo Play and Play for Real Cta, play for real launches onboarding”
- **Do:** Logged out, a game's actions are Play for Real (opens onboarding) and Demo Play (opens the game with fun money); logged in, the game opens straight in the launcher. <!-- rule:bd8d7a70 -->

## 2026-12-01 (b) · Casino game info page, rounds 2–3
- **Signals:** "this still lookkms like shit, 1 card organised nicely with heirachy," (one card with six equal fact boxes in a row) · "more like this a full game info page" (reference: a provider's full game page: blurred-art hero with stacked art, overview bullets beside screenshots, stat cards, feature checklist, platforms, related games).
- **Do:** A full game page with a clear order of reading (see `GAME_INFO.md`). Key figures large; the rest in cards and lists below.
- **Don't:** One card holding a row of equal boxes; every fact at the same weight.

## 2026-12-01 (c) · Casino game info page, round 4
- **Signals:** "i donbt loke demo play button in grey just make a stroke" · "clean this up an polish like the example I give" · "add demo content as currently there is not much text about the game" · "i hate the cards, looks like ai slop" (six filled grey stat cards and filled check boxes).
- **Do:** Secondary buttons as a stroke only. Facts as a spec sheet: hairline rule, small muted label, large value. What a game supports as stroked pills. Real copy: how it plays, what sets it apart, how to play in three steps.
- **Don't:** Filled grey secondary buttons; grids of filled grey cards for facts or checklists.

### 2026-12-01 — Don't fill secondary buttons grey. A secondary action (Demo Play, a fr
- **Sentiment:** negative
- **Surface:** polish · demo-site-game-info-page
- **Signal:** “i donbt loke demo play button in grey just make a stroke”
- **Don’t:** Don't fill secondary buttons grey. A secondary action (Demo Play, a frame's play button) is a stroke only: transparent with a thin border. <!-- rule:f086b78c -->

### 2026-12-01 — Don't put facts or checklists in grids of filled grey cards. Show fact
- **Sentiment:** negative
- **Surface:** polish · demo-site-game-info-page
- **Signal:** “i hate the cards, looks like ai slop”
- **Don’t:** Don't put facts or checklists in grids of filled grey cards. Show facts as a spec sheet (hairline rule, small muted label, large value) and yes/no features as stroked pills. <!-- rule:99246a14 -->

### 2026-12-01 — A game page carries real copy about the game: a short description of h
- **Sentiment:** positive
- **Surface:** game info · demo-site-game-info-page
- **Signal:** “add demo content as currently there is not much text about the game”
- **Do:** A game page carries real copy about the game: a short description of how it plays, what sets it apart, and how to play in three steps. <!-- rule:265f17bd -->

## 2026-12-01 (d) · Casino game info page, round 5
- **Signals:** "why does demo cta not have a hover" (the Demo Play stroke's hover was near invisible and changed the border) · "how to play can be blocked" · "content is bleeding into each other" (overview, steps and details ran together).
- **Do:** Every secondary stroke button lights up on hover (a faint fill); the stroke stays the same. How to play as three outlined blocks, numbered. Clear space between page sections, so each reads as its own block.
- **Don't:** A hover you can't see, or one that changes the border. Sections stacked so tight they read as one run of text.
- **Build note:** Lumen colours are plain CSS variables, so Tailwind's `/opacity` shortcuts (`bg-foreground/60`, `border-foreground/25`) silently don't render. Use `color-mix`, and label it `border-[color:color-mix(...)]` inside `cn()`, or tailwind-merge reads it as a width and drops the border.

### 2026-12-01 — Seen again: Hover lights the surface up subtly (bg-accent); borders and strokes ne
- **Sentiment:** positive (repeated 2×)
- **Surface:** polish · demo-site-game-info-page
- **Signal:** “why does demo cta not have a hover”
- **Do:** Hover lights the surface up subtly (bg-accent); borders and strokes never change on hover, and light-mode hover is a whisper. <!-- rule:aae38fc0 -->

### 2026-12-01 — How to play sits in three outlined, numbered blocks (in a row on deskt
- **Sentiment:** positive
- **Surface:** game info · demo-site-game-info-page
- **Signal:** “how to play can be blocked”
- **Do:** How to play sits in three outlined, numbered blocks (in a row on desktop, stacked rows on phone), never as a loose list. <!-- rule:aa131724 -->

### 2026-12-01 — Don't let page sections run into each other: give each section clear s
- **Sentiment:** negative
- **Surface:** polish · demo-site-game-info-page
- **Signal:** “content is bleeding into each other”
- **Don’t:** Don't let page sections run into each other: give each section clear space (about 64–80px on desktop) and a heading, so it reads as its own block. <!-- rule:8901a667 -->

## 2026-12-01 (e) · Casino game info page, round 6
- **Signal:** "instead of gradienbt will be a blur of the game of the game cover" (the hero had a card-coloured gradient over a faint blur of the art).
- **Do:** The hero background is the game's own cover, blurred heavily and dimmed evenly, so every game's page takes its colours from its art. Text and the Demo stroke on it are white in both themes.
- **Don't:** A gradient wash over a game hero.

### 2026-12-01 — A game page's hero background is the game's own cover, blurred heavily
- **Sentiment:** positive
- **Surface:** game info · demo-site-game-info-page
- **Signal:** “instead of gradienbt will be a blur of the game of the game cover”
- **Do:** A game page's hero background is the game's own cover, blurred heavily with an even dim, never a gradient; text and stroke buttons on it are white in both themes. <!-- rule:bfbd0598 -->


## 2026-12-01 (f) · Casino search guardrails
- **Signal:** "when i type 1 letter the search should give results i think we need performance guardrails in place, maybe show maz 25 games and a load more for rest of results, as i feel this could strain on api to load evet game with A at once, then delting a and pressing b this may cause issue right?"
- **Do:** Search from one letter, in pages (24) with Load more; wait for a pause in typing, cancel stale requests, cache recent queries. See `SEARCH.md`.
- **Don't:** Load every match at once, or send a request on every keystroke.

### 2026-12-01 — Search answers from one letter but in pages of 24 with Load more; it w
- **Sentiment:** positive
- **Surface:** search · demo-site-search
- **Signal:** “maybe show maz 25 games and a load more for rest of results”
- **Do:** Search answers from one letter but in pages of 24 with Load more; it waits for a pause in typing, cancels requests it no longer needs and caches recent queries, so it never loads the whole catalogue or fires on every keystroke. <!-- rule:547665ba -->

## 2026-12-01 (g) · Casino game info page, round 7 (new direction)
- **Signals:** "ok different direction, more like this on the right showing recommend games or our top games game for you, this can remain sticky on scroll, but i like this version, lots of content and benifits seo, only for logged out, dont have follow, just Real Play Demo Play CTA" (reference: Stake's game page) · then "REMOVE THIS" (the Exclusives shelf under the page).
- **Do:** A long-form game page for SEO: one article (header, Description and Game statistics tabs, paytable, features, RTP, deposit, related links, game information table) beside a sticky Games for you rail. Only Play for Real and Demo Play.
- **Don't:** A Follow button; an Exclusives shelf under the game page.

### 2026-12-01 — A logged-out game page is a long, content-rich article for SEO (how to
- **Sentiment:** positive
- **Surface:** game info · demo-site-game-info-page
- **Signal:** “i like this version, lots of content and benifits seo”
- **Do:** A logged-out game page is a long, content-rich article for SEO (how to play, paytable, features, RTP and bet range, deposits, related games, a game information table) beside a sticky Games for you rail; the only actions are Play for Real and Demo Play. <!-- rule:b48c5adc -->

### 2026-12-01 — Don't put an Exclusives shelf (or a Follow button) on a game page; rec
- **Sentiment:** negative
- **Surface:** game info · demo-site-game-info-page
- **Signal:** “REMOVE THIS”
- **Don’t:** Don't put an Exclusives shelf (or a Follow button) on a game page; recommendations live in the rail. <!-- rule:46c64ea9 -->

## 2026-12-02 · Change tracking (changelog)
Context: ideas landed on the demo with no tracking, so we built our own (not Jira): `/changelog` with DS ids, isolated components in key states, scenarios, versions (V1 = the live site in 108 elements, V5 = ideas) and shareable URLs. DS-0025…DS-0028.

### 2026-12-03 — Every change gets a changelog entry with an id, the delta, the changed
- **Sentiment:** positive
- **Surface:** changelog · journeys-and-changelog
- **Signal:** “everything we change now must go into change log, with delta, compont breakdows and scenarios”
- **Do:** Every change gets a changelog entry with an id, the delta, the changed components isolated in their key states, and scenarios that run. Words alone are not a delta. <!-- rule:a60503e7 -->

### 2026-12-03 — Organise the changelog to scale: versions on top (V1 = the live site b
- **Sentiment:** positive
- **Surface:** changelog · journeys-and-changelog
- **Signal:** “change log needs breaking up into version … why is the components not on the same page”
- **Do:** Organise the changelog to scale: versions on top (V1 = the live site broken into elements, V5 = future ideas), then sections, grouping, filters and a board. The demo runs inside the entry, never in a new tab. <!-- rule:741f3fab -->

### 2026-12-03 — Don't put journeys inside the changelog. Journeys are their own platfo
- **Sentiment:** negative
- **Surface:** changelog · journeys-and-changelog
- **Signal:** “journey should not be part of change log should be its own platform”
- **Don’t:** Don't put journeys inside the changelog. Journeys are their own platform. <!-- rule:38afd861 -->

### 2026-12-03 — Every view has its own URL (version, section, item, journey, step) and
- **Sentiment:** positive
- **Surface:** changelog · journeys-and-changelog
- **Signal:** “how can i share to people, please url slugs … also do this when selecting versions”
- **Do:** Every view has its own URL (version, section, item, journey, step) and a Copy link, so anything can be shared. <!-- rule:5a35384b -->

### 2026-12-03 — Once BRDs flow, a change takes the BRD's id as its changelog id; DS id
- **Sentiment:** positive
- **Surface:** changelog · journeys-and-changelog
- **Signal:** “the ids should match the BRD that will come so will be easier to track”
- **Do:** Once BRDs flow, a change takes the BRD's id as its changelog id; DS ids only for changes without a BRD. <!-- rule:b7ab897b -->

### 2026-12-03 — Each changed component gets a Scenarios tab: controls for API OK/slow/
- **Sentiment:** positive
- **Surface:** changelog · journeys-and-changelog
- **Signal:** “toggles that trigger animations, errors or failed api … loading state … scenarios need testing”
- **Do:** Each changed component gets a Scenarios tab: controls for API OK/slow/fails/offline, add/remove items, replay and phone width, plus scripted runs that check themselves (Passed/Failed). <!-- rule:b6c06965 -->

## 2026-12-02 · Journey maps: fluid phone, first 7 days, feedback loop
Context: `/journeys` is its own platform. Real site in a live phone pool that prepares a $50 player in the background, the 0–7 day map, comms per step (`lib/journeys/comms.ts`) and a feedback inbox (accepted items only get built).

### 2026-12-03 — Journeys run on the real site, driven live, never a sketch of a screen
- **Sentiment:** positive
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “this is not our join form why does it look like this”
- **Do:** Journeys run on the real site, driven live, never a sketch of a screen. <!-- rule:89272515 -->

### 2026-12-03 — The live phone keeps up with scrolling: players are prepared in the ba
- **Sentiment:** positive
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “the phone is not keeping up … can we maybe preload the journey platform”
- **Do:** The live phone keeps up with scrolling: players are prepared in the background and the next step swaps in at once. Nobody waits on a loader. <!-- rule:21b87e52 -->

### 2026-12-03 — Don't show steps a journey isn't about (sign-up, deposit). Prepare the
- **Sentiment:** negative
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “why am i seeing deposit on this flow, coins going to vip”
- **Don’t:** Don't show steps a journey isn't about (sign-up, deposit). Prepare them out of view. <!-- rule:c0ed5a94 -->

### 2026-12-03 — Next steps ('Then') are the last node of the step timeline, not a sepa
- **Sentiment:** positive
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “make the then part, they seem so seperate and away”
- **Do:** Next steps ('Then') are the last node of the step timeline, not a separate section below. <!-- rule:4613091b -->

### 2026-12-03 — Every journey step shows comms: what reaches the player today and sugg
- **Sentiment:** positive
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “add suggestion on marketing, ie welcome emails, sms, on site alert, start baking this into the journeys”
- **Do:** Every journey step shows comms: what reaches the player today and suggested email, SMS, push and on-site messages with timing and copy. <!-- rule:41d198d4 -->

### 2026-12-03 — Feedback on a journey is knowledge: the agent researches it and sugges
- **Sentiment:** positive
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “we dont action it we can research it first maybe suggestions … how will i know when i get feedback?”
- **Do:** Feedback on a journey is knowledge: the agent researches it and suggests; nothing is built until Chris accepts, and he sees when something is waiting. <!-- rule:343b3dab -->

### 2026-12-03 — Journeys show every beat of 'every bet matters': after a game, rakebac
- **Sentiment:** positive
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “every bet matters, after a bet rackback happend, vip progress goes”
- **Do:** Journeys show every beat of 'every bet matters': after a game, rakeback lands and VIP progress goes up. <!-- rule:62c6da5f -->

### 2026-12-03 — Launch a casino game starts on the casino lobby, then a tile, the game
- **Sentiment:** positive
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “first screen should show casino lobby, clcik tile goes to game page then demo play”
- **Do:** Launch a casino game starts on the casino lobby, then a tile, the game page, then Demo Play. <!-- rule:3a915355 -->

### 2026-12-03 — Cover the 0–7 day window first: first visit, FTD, second deposit with 
- **Sentiment:** positive
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “the 0-7 days is our core focus … refer a friend and all the rewards vip level up”
- **Do:** Cover the 0–7 day window first: first visit, FTD, second deposit with free spins, churn, refer a friend, VIP level up. <!-- rule:79026e76 -->

### 2026-12-03 — A change to a flow updates its journey map in the same change.
- **Sentiment:** positive
- **Surface:** journeys · journeys-and-changelog
- **Signal:** “journey map the site, onboarding, rewards, balance low … give me links to change log and journey maps”
- **Do:** A change to a flow updates its journey map in the same change. <!-- rule:a0642b95 -->

## 2026-12-03 · One brain that learns
Context: Chris made the learning loop the top priority. `design-studio/knowledge` is the brain; `scripts/learn.mjs` records, `scripts/sync-brain.mjs` keeps every copy in step.

### 2026-12-03 — The agent learns from every piece of feedback into one brain that ever
- **Sentiment:** positive
- **Surface:** pipeline · journeys-and-changelog
- **Signal:** “it must learn everytime, to the point the agent is designing like me and underdstanding domain knowlege”
- **Do:** The agent learns from every piece of feedback into one brain that every agent and repo shares, until it designs like Chris. <!-- rule:0c6b926f -->

### 2026-12-09 — Don't leave a search with no results as a blank box with one line. The
- **Sentiment:** negative
- **Surface:** search · demo-site-casino-search
- **Signal:** “we need a better screen when no results show this looks a bit blank”
- **Don’t:** Don't leave a search with no results as a blank box with one line. The no-results state says what was searched, gives a way forward (check the spelling, fewer letters, clear filters) and offers something to play instead. <!-- rule:c03173ad -->

### 2026-12-09 — On V5 casino, hovering a game tile shows a pull-out icon (bottom-right
- **Sentiment:** positive
- **Surface:** site versions · demo-site-v5-casino-multi-launch
- **Signal:** “for v5 on casino when hovering on a tile i would like this pull out icon, that launches game in a micro launcher. this will allow user to launch multiple games at the same time.”
- **Do:** On V5 casino, hovering a game tile shows a pull-out icon (bottom-right of the tile) that opens the game in a micro launcher, a small floating player, so a player can run several games at once. <!-- rule:41c7a081 -->

### 2026-12-09 — Don't show the centre play button on a V5 tile that has the pull-out. 
- **Sentiment:** negative
- **Surface:** site versions · demo-site-v5-casino-multi-launch
- **Signal:** “should be no play button”
- **Don’t:** Don't show the centre play button on a V5 tile that has the pull-out. Hover shows only the pull-out (bottom right); a click on the tile still plays. <!-- rule:8674fbcb -->

### 2026-12-09 — User stories get their own page in the demo library, built like the ch
- **Sentiment:** positive
- **Surface:** changelog · demo-site-user-stories
- **Signal:** “create a page just like changelog, but lets call it user stories … filter from sports, casino, my account every page, but there should be list of user stories for each section”
- **Do:** User stories get their own page in the demo library, built like the changelog: a list of stories for every section of the site (sports, casino, my account … every page), filterable by section, each with its own URL. <!-- rule:8afb7bd6 -->

### 2026-12-09 — User stories show V1 (the live site) by default; later versions sit be
- **Sentiment:** positive
- **Surface:** changelog · demo-site-user-stories
- **Signal:** “i dont want v5 user stores just v1 or a tab to switch, but just show v1”
- **Do:** User stories show V1 (the live site) by default; later versions sit behind a version switch, never mixed into the V1 list. <!-- rule:0566a722 -->

### 2026-12-09 — Don't leave some sections of a catalogue deep and others thin: every s
- **Sentiment:** negative
- **Surface:** changelog · demo-site-user-stories
- **Signal:** “looks weird sports and casino have lots and rest hardly any”
- **Don’t:** Don't leave some sections of a catalogue deep and others thin: every section gets the same depth (one story per behaviour, with its states). <!-- rule:9266d841 -->

### 2026-12-09 — Don't skim user stories: work through every surface (sidebar open/coll
- **Sentiment:** negative
- **Surface:** changelog · demo-site-user-stories
- **Signal:** “naviagtion is missing open and collpase and its beahviour, draws and hubs also missing, so much is missing you have just skimmed the surface”
- **Don’t:** Don't skim user stories: work through every surface (sidebar open/collapse and its states, drawers/sheets, hubs, sub-navs, empty/loading/error states, phone vs desktop) from the code before calling a section covered. <!-- rule:4a92e3f2 -->

### 2026-12-09 — Write user stories at action level: one story per thing a player does 
- **Sentiment:** positive
- **Surface:** changelog · demo-site-user-stories
- **Signal:** “refer a friend alone can have 10-15, ie copy link, send via email, friend accepts and depsoits make me gain rewrds, i can claim, you really did the bare minium”
- **Do:** Write user stories at action level: one story per thing a player does or gets (e.g. Refer a Friend: copy link, share by email/social, friend joins with my code, friend deposits, I earn, I see it, I claim) — a feature like RAF is 10-15 stories, including the real-product steps the demo doesn't do yet <!-- rule:41674813 -->

### 2026-12-09 — Demo-site commits are authored by Chris Hunt (Stottiefingaz86), the ac
- **Sentiment:** positive
- **Surface:** pipeline · demo-site-deploy
- **Signal:** “not its not ch its stottie git thats on vercel … just deploy it not sure why vercel is not picking up the git update”
- **Do:** Demo-site commits are authored by Chris Hunt (Stottiefingaz86), the account on Vercel; never copy ch86-d (the company account) onto demo-site commits, or Vercel skips the deploy. After a push, check the Vercel URL actually updated. <!-- rule:f6e87aa7 -->

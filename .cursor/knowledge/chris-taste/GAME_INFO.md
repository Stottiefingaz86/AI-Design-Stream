# Game info page (logged out)

**Source:** Chris, Dec 2026. Logged out, opening a game shows the game's own page, not the login pop-up. Logged in, games go straight to the launcher.

## The page (demo site, Dec 2026, round 7: Stake-style long form)
- Route `/casino/games/<slug>`; `components/lumen/casino-game-info-page.tsx`; copy, paytables and facts from `lib/lumen/casino-game-info.ts` (`gameInfo` + `gameArticle`; demo values for the Originals, per-kind for live tables).
- Reference Chris gave for this round: Stake's game page. Long, content-rich, good for SEO. Logged out only; no Follow.
- Layout: breadcrumb → two columns. Left, one article card: a header on the game's blurred cover (small "Originals · Plinko" line, title, provider, ● N playing, released; **Play for Real** and **Demo Play** on the right) → Description | Game statistics tabs.
- Description: tile art beside stroked tags (RTP, family, kind, features) and two intro paragraphs → How to play (a paragraph, then three numbered blocks) → What it pays (a paytable) → How the features work (short heading + paragraph each) → RTP, max win and bet range (with the responsible-gaming line) → How to deposit and play → More Originals / live tables (links) → Game information table.
- Game statistics: playing now, rounds today, biggest win today, top payout; Recent big wins table.
- Right: a sticky "Games for you" rail (dropdown: Games for you · Top games · New releases), each row tile, title, provider, released, ● N playing. Below the article on phones.
- Under the columns: the Activity feed only (Top 10 now lives in the rail; Exclusives removed at Chris's request).
- Tables: a quiet header band and hairline rows, no filled card grids. Section headings with about 64px between sections.

## Learned rules

_Added by the design agent from feedback; the Owner keeps or undoes each one on the Studio Taste page._
- **Do:** A game's page is a full game page with a clear order: a hero card at the top (the game's art blurred behind, the tile stacked beside it, title, one-line pitch, two key figures, the actions), then an overview of how it plays, stat cards, what it supports and platforms. Never a row of equal boxes. — One flat card of equal cells had no hierarchy; the reference is a full game page. _(learned 2026-12-01 from demo-site-game-info-page · seen 3×)_ <!-- rule:f76e4cb0 -->
- **Do:** Logged out, a game's actions are Play for Real (opens onboarding) and Demo Play (opens the game with fun money); logged in, the game opens straight in the launcher. — Let people try the game, and make the real-money path the onboarding. _(learned 2026-12-01 from demo-site-game-info-page)_ <!-- rule:bd8d7a70 -->
- **Do:** A game page carries real copy about the game: a short description of how it plays, what sets it apart, and how to play in three steps. — A page of numbers alone says too little about the game. _(learned 2026-12-01 from demo-site-game-info-page)_ <!-- rule:265f17bd -->
- **Do:** How to play sits in three outlined, numbered blocks (in a row on desktop, stacked rows on phone), never as a loose list. — Loose steps ran into the content around them. _(learned 2026-12-01 from demo-site-game-info-page)_ <!-- rule:aa131724 -->
- **Do:** A game page's hero background is the game's own cover, blurred heavily with an even dim, never a gradient; text and stroke buttons on it are white in both themes. — The gradient looked generic; the blurred cover gives each game its own colours. _(learned 2026-12-01 from demo-site-game-info-page)_ <!-- rule:bfbd0598 -->
- **Do:** A logged-out game page is a long, content-rich article for SEO (how to play, paytable, features, RTP and bet range, deposits, related games, a game information table) beside a sticky Games for you rail; the only actions are Play for Real and Demo Play. — Chris prefers Stake's long game page: more content, better for search. _(learned 2026-12-01 from demo-site-game-info-page)_ <!-- rule:b48c5adc -->
- **Don’t:** Don't put an Exclusives shelf (or a Follow button) on a game page; recommendations live in the rail. — Chris asked for it to be removed. _(learned 2026-12-01 from demo-site-game-info-page)_ <!-- rule:46c64ea9 -->

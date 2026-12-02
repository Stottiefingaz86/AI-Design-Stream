/**
 * Demo site changelog — every change on the demo gets a DS-#### id, so engineering (and Lumen Studio
 * blueprints later) can find it, see what changed and why, and open it in the demo.
 *
 * Adding a change: append an entry at the end with the next id, newest last. Reference the id in the
 * commit message ("DS-0025 · …"). Never reuse or renumber an id; update the entry instead.
 */

export type ChangeStatus = 'exploring' | 'review' | 'signed-off' | 'with-engineering' | 'parked'
export type ChangeVersion = 'v5' | 'all'
export type ChangeArea =
  | 'Sportsbook'
  | 'Betslip'
  | 'Combos'
  | 'Event page'
  | 'Casino'
  | 'Homepage'
  | 'Navigation'
  | 'Search'
  | 'Mobile'
  | 'Tooling'

export type ChangeEntry = {
  /** DS-0001 … — permanent, never reused. */
  id: string
  title: string
  /** yyyy-mm-dd — the day it landed on the demo. */
  date: string
  version: ChangeVersion
  area: ChangeArea
  status: ChangeStatus
  /** One line: what a reviewer will see. */
  summary: string
  /** The problem or feedback that triggered it. */
  why: string
  /** What it was → what it is now. */
  delta: { before: string; after: string }[]
  /** "As a … I want … so that …" */
  userCases: string[]
  /** States, edge cases and accessibility notes — the start of a page spec. */
  states?: string[]
  /** Deep links into the demo. Relative to the demo site. */
  links: { label: string; href: string }[]
  /** Main files, relative to apps/live-site. */
  files?: string[]
  commits?: string[]
  related?: string[]
}

export const STATUS_LABEL: Record<ChangeStatus, string> = {
  exploring: 'Exploring',
  review: 'Ready for review',
  'signed-off': 'Signed off',
  'with-engineering': 'With engineering',
  parked: 'Parked',
}

export const VERSION_LABEL: Record<ChangeVersion, string> = { v5: 'V5', all: 'All versions' }

export const CHANGES: ChangeEntry[] = [
  {
    id: 'DS-0001',
    title: 'Sportsbook as a prediction exchange (V5 Combos)',
    date: '2026-11-25',
    version: 'v5',
    area: 'Sportsbook',
    status: 'review',
    summary: 'Prices read as chance (76%) with Yes / No buttons and multipliers, Kalshi-style, built on the V1 sportsbook.',
    why: 'American odds (−335) are hard for new bettors to read; chance and multipliers make every price understandable at a glance.',
    delta: [
      { before: 'Odds shown as American prices only.', after: 'Chance %, Yes / No and a multiplier (1.32x) on every market.' },
      { before: 'Separate sportsbook look per version.', after: 'V5 shell built on V1 parts: same nav, slip and event frame.' },
    ],
    userCases: [
      'As a new bettor, I want to see the chance of an outcome, so that I understand a price without learning odds formats.',
      'As a regular, I want Yes / No on any line, so that I can back or oppose an outcome in one tap.',
    ],
    states: ['Prices move live; a moved price shows the old value struck through in the slip.', 'Draw is its own row on three-way markets.'],
    links: [{ label: 'Sports home', href: '/sports?v=5' }, { label: 'Soccer', href: '/sports/soccer?v=5' }],
    files: ['components/lumen/v5/combo-sports-page.tsx', 'components/lumen/v5/combo-ui.tsx', 'lib/lumen/v5-combos.ts', 'lib/lumen/v5-sportsbook.ts'],
    commits: ['0198980', '24aaef9'],
  },
  {
    id: 'DS-0002',
    title: 'Combo builder',
    date: '2026-11-25',
    version: 'v5',
    area: 'Combos',
    status: 'review',
    summary: 'A full-screen builder to pick legs across games, with popular and mega combos, leagues and Winner / Spread / Total tabs.',
    why: 'Building a parlay meant hopping between event pages; combos are the product we want to push.',
    delta: [
      { before: 'Parlays built one event page at a time.', after: 'One builder: every game, every league, legs added in two taps.' },
    ],
    userCases: [
      'As a bettor, I want to add legs from many games in one place, so that I can build a combo quickly.',
      'As a new bettor, I want ready-made combos, so that I can start from something popular.',
    ],
    states: ['Search filters games and combos.', 'Empty slip prompts “Pick 2+ markets”.'],
    links: [{ label: 'Open the builder', href: '/sports?v=5&combo=1' }],
    files: ['components/lumen/v5/combo-builder.tsx', 'components/lumen/v5/v5-shelves.tsx'],
    commits: ['24aaef9', '8efc530'],
    related: ['DS-0010', 'DS-0015', 'DS-0018'],
  },
  {
    id: 'DS-0003',
    title: 'Market views, sort and shelves',
    date: '2026-11-25',
    version: 'v5',
    area: 'Sportsbook',
    status: 'review',
    summary: 'Games / Live / Spreads / Totals / Props / Futures views with sort, plus shelves for Popular, Combos, Odds boosts and Upcoming.',
    why: 'One long list of games gave no way to browse by market type or find what is hot.',
    delta: [{ before: 'One list of games.', after: 'Market views with sort and filter menus, and themed shelves.' }],
    userCases: ['As a bettor, I want to browse by market type, so that I can find spreads or totals across every game.'],
    links: [{ label: 'Spreads', href: '/sports/basketball?v=5&view=spreads' }, { label: 'Futures', href: '/sports/football?v=5&view=futures' }],
    files: ['components/lumen/v5/v5-market-cards.tsx', 'components/lumen/v5/v5-shelves.tsx', 'lib/lumen/v5-markets.ts'],
    commits: ['8efc530'],
  },
  {
    id: 'DS-0004',
    title: 'Event page: chance chart and sticky rail',
    date: '2026-11-25',
    version: 'v5',
    area: 'Event page',
    status: 'review',
    summary: 'Event page with a chance chart that moves with bets, every V1 market as Yes / No rows, and a sticky rail for stream, tracker and stats.',
    why: 'The event page should show how the market is moving and keep live info in view while betting.',
    delta: [
      { before: 'Markets only.', after: 'Chance chart with live bets streaming in, markets underneath.' },
      { before: 'Stream and stats scrolled away.', after: 'Sticky rail (desktop) that fades at its edge instead of clipping.' },
    ],
    userCases: ['As a live bettor, I want the stream and tracker to stay visible, so that I can bet while watching.'],
    links: [{ label: 'Live soccer event', href: '/sports/soccer/event/cov-bri?v=5' }],
    files: ['components/lumen/v5/combo-event-page.tsx'],
    commits: ['8f56f3a'],
    related: ['DS-0008'],
  },
  {
    id: 'DS-0005',
    title: 'Bet stack after placing',
    date: '2026-11-25',
    version: 'v5',
    area: 'Betslip',
    status: 'review',
    summary: 'After a bet, a swipeable deck of follow-ups opens: same league, live now, bigger price, popular combos, a live table and 20 free spins.',
    why: 'Placing a bet ended the session; the deck gives a next step while the bet runs.',
    delta: [{ before: 'Receipt, then nothing.', after: 'Deck of cards with a 20s timer per card, swipe or arrows to move.' }],
    userCases: ['As a bettor who just placed a bet, I want a relevant next pick, so that I can keep playing while I wait.'],
    states: [
      'Timer shakes and turns red in the last 5 seconds.',
      'Phones show a one-time swipe hint.',
      'Overlay matches other modals (60% black, no blur).',
    ],
    links: [{ label: 'Preview (needs a placed bet)', href: '/sports?v=5&stack=preview' }],
    files: ['components/lumen/v5/bet-stack-popup.tsx'],
    commits: ['8f56f3a', 'abb75ee'],
    related: ['DS-0016'],
  },
  {
    id: 'DS-0006',
    title: 'League pages and league switching',
    date: '2026-11-26',
    version: 'v5',
    area: 'Navigation',
    status: 'review',
    summary: 'Every league has its own page (trending, odds by day, futures). League logos and names link there; the breadcrumb switches league and game.',
    why: 'There was no way to land on one league; logos and names looked clickable but went nowhere.',
    delta: [
      { before: '?league= filter on the sport page.', after: '/sports/<sport>/<league> pages; old links redirect.' },
      { before: 'Breadcrumb text only.', after: 'Breadcrumb dropdowns to switch league and game, never cut off.' },
    ],
    userCases: ['As a fan of one league, I want its own page, so that I see only its games and futures.'],
    links: [{ label: 'NBA', href: '/sports/basketball/nba?v=5' }, { label: 'NFL', href: '/sports/football/nfl?v=5' }],
    files: ['app/sports/[sport]/[league]/page.tsx', 'components/lumen/v5/v5-event-crumbs.tsx', 'lib/lumen/v5-combos.ts'],
    commits: ['abb75ee'],
  },
  {
    id: 'DS-0007',
    title: 'Sports Activity feed',
    date: '2026-11-26',
    version: 'v5',
    area: 'Sportsbook',
    status: 'review',
    summary: 'A live feed of bets (singles, combos, wins) on sports pages; tap a price to copy the bet into your slip.',
    why: 'Social proof and an easy answer to “what should I bet?”; replaced the casino live-wins strip on sports pages.',
    delta: [{ before: 'Casino live wins at the bottom of sports pages.', after: 'Sports activity: All / Combos / Wins, scope filter, plays by default.' }],
    userCases: ['As a bettor with no strong opinion, I want to copy what others are backing, so that I can bet quickly.'],
    states: ['Mouse hover pauses the feed; touch never does.', 'A price in your slip turns red; tap again to remove.'],
    links: [{ label: 'Sports home (bottom)', href: '/sports?v=5' }],
    files: ['components/lumen/v5/v5-activity.tsx'],
    commits: ['abb75ee'],
    related: ['DS-0020'],
  },
  {
    id: 'DS-0008',
    title: 'Match trackers for every sport',
    date: '2026-11-26',
    version: 'v5',
    area: 'Event page',
    status: 'review',
    summary: 'Live tracker for every sport (court, rink, net, diamond, cage…) with play-by-play and live stats; streams back for live games.',
    why: 'Only soccer and NFL had trackers; other live games had nothing to watch.',
    delta: [
      { before: 'No tracker outside soccer and NFL.', after: 'Generated tracker per sport surface.' },
      { before: 'Phones: stats at the bottom of the page.', after: 'Phones: Stats is a tab on the tracker; pre-match gets a Chance / Stats card.' },
    ],
    userCases: ['As a live bettor on phone, I want stats next to the tracker, so that I don’t scroll the whole page.'],
    links: [{ label: 'Live NBA game', href: '/sports/basketball/event/basketball-nba-ip-gsw?v=5' }],
    files: ['components/lumen/v5/v5-tracker.tsx', 'components/lumen/v5/combo-event-page.tsx'],
    commits: ['abb75ee', 'f8ed3a3', '97795d4'],
  },
  {
    id: 'DS-0009',
    title: 'Ticket-style bet receipt',
    date: '2026-11-26',
    version: 'v5',
    area: 'Betslip',
    status: 'review',
    summary: 'Placed bets show as a ticket (notched stubs) with Share, My Bets, More picks and Reuse as round buttons.',
    why: 'The confirmation was cluttered with casino tiles and didn’t feel like a bet ticket.',
    delta: [{ before: 'Receipt with casino tiles and text buttons.', after: 'Compact ticket + four round actions; Share uses the phone share sheet.' }],
    userCases: ['As a bettor, I want to share my ticket, so that I can show friends.', 'As a bettor, I want to reuse my picks, so that I can bet them again.'],
    links: [{ label: 'Sports home (place a bet)', href: '/sports?v=5' }],
    files: ['components/lumen/soccer-betslip.tsx'],
    commits: ['abb75ee'],
  },
  {
    id: 'DS-0010',
    title: 'Combo boost meter',
    date: '2026-11-26',
    version: 'v5',
    area: 'Combos',
    status: 'review',
    summary: 'A segmented ladder (x1.05 at 4 legs → x1.5 at 12) in the builder and the slip, saying how many legs to the next boost.',
    why: 'Combo boosts were invisible; a ladder makes “one more leg” a clear next step.',
    delta: [{ before: 'No boost shown.', after: '12-segment meter with tier labels; turns green once a boost is on.' }],
    userCases: ['As a combo bettor, I want to see how close I am to a boost, so that I know when to add a leg.'],
    states: ['Only legs at 1.50x or more count.'],
    links: [{ label: 'Open the builder', href: '/sports?v=5&combo=1' }],
    files: ['components/lumen/v5/v5-combo-boost.tsx'],
    commits: ['abb75ee'],
  },
  {
    id: 'DS-0011',
    title: 'Betslip: combo header, bet-type filter, stake cue',
    date: '2026-11-26',
    version: 'v5',
    area: 'Betslip',
    status: 'review',
    summary: '“Your combo / Pick 2+ markets” header, a filter that jumps to Combo / Singles / SGP, a compact sticky bottom, and a stake field that reads as an input.',
    why: 'Header was weak, singles disappeared when switching type, the bottom took half the slip and the stake field blended in.',
    delta: [
      { before: 'Switching bet type hid or cleared bets.', after: 'Filter only opens and jumps to a section; combo and singles go on together.' },
      { before: 'Stake field blended into the slip.', after: 'Filled field, animated edge, “$” and blinking caret, “Enter stake” hint.' },
    ],
    userCases: ['As a bettor, I want singles and a combo in one slip, so that I can place both together.'],
    links: [{ label: 'Sports home (add picks)', href: '/sports?v=5' }],
    files: ['components/lumen/soccer-betslip.tsx', 'app/globals.css'],
    commits: ['abb75ee', 'f8ed3a3', '97795d4'],
  },
  {
    id: 'DS-0012',
    title: 'Mobile pass (sportsbook)',
    date: '2026-11-26',
    version: 'v5',
    area: 'Mobile',
    status: 'review',
    summary: 'Titles wrap instead of cropping, line stepper swipes, cards press with a bounce and a loader, menus are dropdowns (not drawers).',
    why: 'Tested on a real phone: cropped league names, overlapping text, a stepper that didn’t work and no feedback on tap.',
    delta: [
      { before: 'No feedback when pressing a card.', after: 'Press bounce + loader on the card until the page opens.' },
      { before: 'Bottom-sheet menus.', after: 'Dropdowns clamped to the screen.' },
    ],
    userCases: ['As a phone user, I want to see that my tap registered, so that I don’t tap again.'],
    links: [{ label: 'Sports home', href: '/sports?v=5' }],
    files: ['components/lumen/v5/v5-market-cards.tsx', 'components/lumen/v5/combo-ui.tsx', 'components/lumen/v5/combo-event-page.tsx'],
    commits: ['f8ed3a3'],
  },
  {
    id: 'DS-0013',
    title: 'Readable spread rows',
    date: '2026-11-26',
    version: 'v5',
    area: 'Sportsbook',
    status: 'review',
    summary: 'Spread rows lead with the line (“Win by over 5.5 points”) with the team underneath.',
    why: 'On phones every row truncated to the same text (“FC Barcelona win…”).',
    delta: [{ before: '“FC Barcelona win by over 5.5 points” truncated.', after: '“Win by over 5.5 points” + team line; wraps to two lines on phones.' }],
    userCases: ['As a phone user, I want to tell spread lines apart, so that I back the one I mean.'],
    links: [{ label: 'Spreads', href: '/sports/basketball?v=5&view=spreads' }],
    files: ['lib/lumen/v5-markets.ts', 'components/lumen/v5/v5-market-cards.tsx'],
    commits: ['97795d4'],
  },
  {
    id: 'DS-0014',
    title: 'Whole-card press on market cards',
    date: '2026-11-26',
    version: 'v5',
    area: 'Sportsbook',
    status: 'review',
    summary: 'Pressing anywhere on a spread, total or props card opens the event; Yes / No and the line picker stay their own taps.',
    why: 'Cards moved when pressed but only “View market” opened the event.',
    delta: [
      { before: 'Only “View market” navigated.', after: 'Whole card navigates, with a centred loader over a softly blurred card.' },
    ],
    userCases: ['As a bettor, I want to tap a card to see the game, so that I don’t hunt for a small link.'],
    links: [{ label: 'Spreads', href: '/sports/basketball?v=5&view=spreads' }],
    files: ['components/lumen/v5/v5-market-cards.tsx', 'components/lumen/v5/combo-ui.tsx'],
    commits: ['49440ce', 'a072d50'],
  },
  {
    id: 'DS-0015',
    title: 'Combo builder slip on phones',
    date: '2026-11-26',
    version: 'v5',
    area: 'Combos',
    status: 'review',
    summary: 'On phones the slip opens as a sheet over the builder; the builder slip has its own combo look; the red “Review” button is gone.',
    why: 'Opening the slip took you away from the builder; the builder slip looked like any other slip.',
    delta: [
      { before: 'Review closed the builder and opened the global slip.', after: 'Sheet over the builder (overlay, drag handle, minimise); stakes kept.' },
      { before: 'Generic slip.', after: 'Combo mark, “Combo builder”, multiplier title, numbered legs, “Place combo”.' },
    ],
    userCases: ['As a phone user building a combo, I want to check my slip without losing my place, so that I can keep adding legs.'],
    links: [{ label: 'Open the builder (phone)', href: '/sports?v=5&combo=1' }],
    files: ['components/lumen/v5/combo-builder.tsx', 'components/lumen/soccer-betslip.tsx'],
    commits: ['49440ce'],
  },
  {
    id: 'DS-0016',
    title: 'Bet stack fixes in the builder',
    date: '2026-11-26',
    version: 'v5',
    area: 'Betslip',
    status: 'review',
    summary: 'The stack now appears after placing from the builder, and the slip shows your new picks instead of the old confirmation.',
    why: 'The stack opened behind the builder; adding picks from the stack then reopening the slip showed the old receipt.',
    delta: [
      { before: 'Stack hidden behind the builder.', after: 'Stack above the builder (deposit and login still on top).' },
      { before: 'Old receipt stayed after adding picks.', after: 'Receipt clears once handed to the stack or a new pick lands.' },
    ],
    userCases: ['As a bettor, I want the follow-ups after every bet, so that the flow is the same everywhere.'],
    links: [{ label: 'Open the builder', href: '/sports?v=5&combo=1' }],
    files: ['components/lumen/soccer-betslip.tsx', 'components/lumen/v5/combo-builder.tsx', 'app/globals.css'],
    commits: ['49440ce', 'a072d50'],
    related: ['DS-0005'],
  },
  {
    id: 'DS-0017',
    title: 'All leagues dropdown and tap feedback',
    date: '2026-11-26',
    version: 'v5',
    area: 'Navigation',
    status: 'review',
    summary: '“All leagues” is a dropdown with search and a close button; league chips light up with a spinner on tap; league pages load ahead.',
    why: 'On phones the leagues sheet got stuck and couldn’t be closed; taps seemed not to register.',
    delta: [
      { before: 'Bottom sheet that got stuck.', after: 'Dropdown under the button, scrolls on its own, clears the bottom bar.' },
      { before: 'No feedback until the page loaded.', after: 'Chip lights up with a spinner; pages prefetched.' },
    ],
    userCases: ['As a phone user, I want menus I can always close, so that I never get stuck.'],
    links: [{ label: 'Soccer', href: '/sports/soccer?v=5' }],
    files: ['components/lumen/v5/v5-league-menu.tsx', 'components/site/sports-subnav.tsx'],
    commits: ['a072d50'],
  },
  {
    id: 'DS-0018',
    title: 'Combos in the navigation, Mega Combos',
    date: '2026-11-26',
    version: 'v5',
    area: 'Combos',
    status: 'review',
    summary: 'A Combos tile after My Bets in the sports sub-nav, Combo Builder in place of Mega Parlay in the side nav, and a “Mega Combos · 5+ legs” section in the builder.',
    why: 'The builder was hard to find; big combos had no home.',
    delta: [
      { before: 'Mega Parlay in the side nav.', after: 'Combo Builder (opens over the page, or lands on Sports and opens).' },
      { before: 'No mega section.', after: 'Mega Combos (5+ legs) under Popular Combos.' },
    ],
    userCases: ['As a combo bettor, I want the builder one tap away anywhere in sports, so that I can start a combo any time.'],
    links: [{ label: 'Sports home', href: '/sports?v=5' }],
    files: ['components/site/sports-subnav.tsx', 'components/site/shell-nav.ts', 'components/lumen/v5/combo-builder.tsx'],
    commits: ['a072d50'],
  },
  {
    id: 'DS-0019',
    title: 'Edge fades on carousels and banners',
    date: '2026-11-26',
    version: 'v5',
    area: 'Navigation',
    status: 'review',
    summary: 'The side of a carousel with more to scroll fades out instead of cutting a card in half — sports shelves, casino rails, banner rows, Live Wins.',
    why: 'Chris liked the fade on the sports shelves and wanted it across the site.',
    delta: [{ before: 'Hard clip at the edge.', after: '56px fade at the start, 88px at the end, only while there is more to scroll.' }],
    userCases: ['As a user, I want to see there is more to scroll, so that I don’t miss content.'],
    links: [{ label: 'Casino lobby', href: '/casino?v=5' }],
    files: ['components/ui/edge-fade.ts', 'components/ui/carousel.tsx', 'components/lumen/casino-live-wins-carousel.tsx'],
    commits: ['a072d50'],
  },
  {
    id: 'DS-0020',
    title: 'Homepage on V5 sports parts',
    date: '2026-11-26',
    version: 'v5',
    area: 'Homepage',
    status: 'review',
    summary: 'Popular, Popular leagues and Trending sports replace the static sports shelves; Activity has a Casino / Sports switch; Providers sit under Jackpots.',
    why: 'The homepage showed static Top Markets and Trending Sports tiles that went nowhere useful.',
    delta: [
      { before: 'Static Top Markets / Trending Sports.', after: 'Live Popular carousel, Popular leagues, Trending sports with chance charts.' },
      { before: 'Casino activity table only.', after: 'Activity with Casino / Sports switch, both in the same row shape; rows open the game.' },
      { before: 'No betslip on home.', after: 'Slip appears once there are picks (no combo builder entry on home).' },
    ],
    userCases: ['As a returning user, I want live sports on the homepage, so that I can jump straight to a game.'],
    links: [{ label: 'Homepage', href: '/?v=5' }],
    files: ['components/lumen/homepage-lobby-page.tsx', 'components/lumen/v5/v5-home.tsx', 'components/lumen/v5/v5-casino-activity.tsx'],
    commits: ['a072d50'],
    related: ['DS-0007'],
  },
  {
    id: 'DS-0021',
    title: 'Casino games open without forcing a deposit',
    date: '2026-11-26',
    version: 'v5',
    area: 'Casino',
    status: 'review',
    summary: 'A logged-in player with a $0 balance can open a game; the cashier is no longer forced first.',
    why: 'Forcing the deposit before seeing the game blocked people from trying it.',
    delta: [{ before: '$0 balance opened the cashier.', after: 'The game opens; deposit stays available.' }],
    userCases: ['As a new player, I want to open a game before depositing, so that I can see if I like it.'],
    states: ['Closing a game on $0 still shows the “Balance running low” toast (not changed).'],
    links: [{ label: 'Homepage Activity', href: '/?v=5' }],
    files: ['components/site/shell-context.tsx', 'lib/lumen/site-versions.ts'],
    commits: ['a072d50'],
  },
  {
    id: 'DS-0022',
    title: 'Game page for logged-out players',
    date: '2026-12-01',
    version: 'all',
    area: 'Casino',
    status: 'review',
    summary: 'Logged out, opening a game shows its own long-form page (Stake-style) with Play for Real and Demo Play, instead of the login pop-up.',
    why: 'Logged-out players hit a login wall; a content-rich game page lets them try the game and helps SEO.',
    delta: [
      { before: 'Login pop-up.', after: '/casino/games/<slug>: blurred-cover header, description, how to play, paytable, RTP, game info table.' },
      { before: 'No way to try a game.', after: 'Demo Play opens the launcher with fun money; Play for Real starts onboarding.' },
    ],
    userCases: [
      'As a visitor, I want to try a game with fun money, so that I can decide before signing up.',
      'As a visitor from search, I want to read about a game, so that I know how it plays and pays.',
    ],
    states: ['Sticky “Games for you” rail on desktop; below the article on phones.', 'Logged in, games open straight in the launcher.'],
    links: [{ label: 'Plinko', href: '/casino/games/plinko' }],
    files: ['app/casino/games/[slug]/page.tsx', 'components/lumen/casino-game-info-page.tsx', 'lib/lumen/casino-game-info.ts'],
    commits: ['3236c73'],
  },
  {
    id: 'DS-0023',
    title: 'Casino search guardrails',
    date: '2026-12-01',
    version: 'all',
    area: 'Search',
    status: 'review',
    summary: 'Search shows 24 results with Load more, waits for a pause in typing, cancels stale requests, caches queries and remembers recent searches.',
    why: 'Search must never load the whole catalogue (thousands of games) or fire on every keystroke.',
    delta: [{ before: 'Every match, every keystroke.', after: 'Pages of 24, 250ms debounce, cancel, 5-minute cache, recents.' }],
    userCases: ['As a player, I want fast results from one letter, so that I find a game quickly.'],
    states: ['Last results stay dimmed while the next query loads.', 'Result count read out to screen readers.'],
    links: [{ label: 'Casino (open search)', href: '/casino' }],
    files: ['components/lumen/casino-search-overlay.tsx', 'lib/lumen/casino-search.ts'],
    commits: ['3236c73'],
  },
  {
    id: 'DS-0024',
    title: 'iPhone status bar and quick-link taps',
    date: '2026-12-01',
    version: 'v5',
    area: 'Mobile',
    status: 'review',
    summary: 'On phones the app sits below the status bar and quick links fill the row height; the mobile bottom-bar space moved below the footer.',
    why: 'On a real iPhone the top quick links needed about five taps; there was a gap between the page and the footer.',
    delta: [
      { before: 'Quick links under the status bar.', after: 'App padded by the safe-area inset; full-height tap targets.' },
      { before: 'Bottom-bar space between page and footer.', after: 'Space at the very end of the scroll.' },
    ],
    userCases: ['As an iPhone user, I want the top links to work on the first tap, so that navigation isn’t frustrating.'],
    states: ['No change where the browser doesn’t draw under the status bar.'],
    links: [{ label: 'Homepage (phone)', href: '/?v=5' }],
    files: ['app/globals.css', 'components/site/shell-frame.tsx'],
    commits: ['3236c73'],
  },
  {
    id: 'DS-0025',
    title: 'Changelog with isolated components',
    date: '2026-12-02',
    version: 'all',
    area: 'Tooling',
    status: 'review',
    summary: 'A /changelog with an id for every demo change. Each entry has why, before/after, user cases, edge cases, links into the demo, and the changed components rendered live on their own, in their key states.',
    why: 'Ideas were added to the demo with no tracking, so front end could not tell what changed, where, or which component to build.',
    delta: [
      { before: 'No record; changes only visible by hunting through the demo.', after: 'DS-#### ids, a searchable list filtered by area and status, one page per change.' },
      { before: 'A delta described in words only.', after: 'A Components section showing each new or changed component live, side by side in its states (e.g. meter at 2/4/6/12 legs, stake field empty/stake/error).' },
    ],
    userCases: [
      'As a front-end engineer, I want to see the exact component that changed and its states, so that I build the right thing without guessing.',
      'As a designer, I want to send one link per change, so that reviews and tickets point at the same thing.',
    ],
    states: [
      'Behaviour-only changes say so and point to the demo instead of showing a component.',
      'Unknown ids show “No change called …” with a way back.',
      'Previews use the same components and sample data as the demo, so they never drift.',
    ],
    links: [
      { label: 'Changelog', href: '/changelog' },
      { label: 'Example: boost meter states', href: '/changelog/DS-0010' },
    ],
    files: [
      'app/changelog/page.tsx',
      'app/changelog/[id]/page.tsx',
      'components/lumen/changelog/changelog-pages.tsx',
      'components/lumen/changelog/change-components.tsx',
      'lib/changelog/entries.ts',
    ],
    related: ['DS-0026'],
  },
  {
    id: 'DS-0026',
    title: 'Demo library: versions, elements and scenarios',
    date: '2026-12-02',
    version: 'all',
    area: 'Tooling',
    status: 'review',
    summary:
      'The changelog becomes a demo library. Each site version (V1 live, V2, V3, V5 ideas) has Elements — every component isolated, 108 for V1 — and Changes as a list or a board. Components run scenarios (API OK, slow, failing, offline; adding more; replaying animations) that check themselves, and the demo runs inside the entry.',
    why:
      'Seeing a component meant opening a new page; the log looked basic and wouldn’t scale to a year of changes; V1 (the live site) needed breaking into elements — modals, cashier, the game-close coins into VIP, claim confetti, loaders, sub navs, docks — kept apart from V5 ideas; and states need testing, not just showing.',
    delta: [
      {
        before: 'A flat list; every change on its own page.',
        after: 'One page: sidebar (versions, sections, status, area), the index, and the open item. Board view by status. Group by week, area or status; search; j / k to move.',
      },
      {
        before: 'Only V5 components, from the changes.',
        after: 'V1 broken into 108 elements (overlays open for real, motion plays from a button, loaders and navigation on the canvas). V5 elements come from the changes that touched them, with their history.',
      },
      { before: 'States only.', after: 'States, Scenarios and Code per component. 34 scenarios across 7 components, each Passed or Failed with the reason.' },
      { before: '“Open it in the demo” opened a new tab.', after: 'The demo runs inside the entry in a phone or desktop frame.' },
      {
        before: 'The combo slip placed instantly; no API states.',
        after: 'Placing spinner, failure note (nothing taken), offline note and “Try again” — behind a sandbox prop the demo never passes.',
      },
    ],
    userCases: [
      'As a front-end engineer, I want every component on its own with its loading and failure paths, so that I build all of them, not just the happy one.',
      'As a designer, I want V1 and V5 kept apart, so that the live site and future ideas are never confused.',
      'As a reviewer, I want to run a scenario and see Passed or Failed, so that I know a state works before I sign it off.',
    ],
    states: [
      'Overlays (cashier, join, VIP Hub, Daily Spin, notifications, profile gate) open over the library; Escape closes them.',
      'Scenarios marked Spec describe behaviour engineering builds against the real API.',
      'The live frame loads only when scrolled near; V1 frames open on ?v=1; a library page never frames itself.',
      'V2 and V3 show an empty state until their elements are catalogued.',
      'Phones get the list first, then the item full screen with a back button.',
    ],
    links: [
      { label: 'V1 · Cashier', href: '/changelog/v1-cashier' },
      { label: 'Combo slip scenarios', href: '/changelog/v5-soccerbetslip' },
    ],
    files: [
      'app/changelog/layout.tsx',
      'components/lumen/changelog/changelog-pages.tsx',
      'components/lumen/changelog/component-block.tsx',
      'components/lumen/changelog/change-scenarios.tsx',
      'components/lumen/changelog/change-components.tsx',
      'components/lumen/changelog/library-v1.tsx',
      'components/lumen/changelog/library.ts',
      'components/lumen/changelog/demo-frame.tsx',
      'components/lumen/soccer-betslip.tsx',
      'components/lumen/v5/v5-league-menu.tsx',
    ],
    related: ['DS-0025', 'DS-0027'],
  },
  {
    id: 'DS-0027',
    title: 'Intercom: Design library links',
    date: '2026-12-02',
    version: 'all',
    area: 'Navigation',
    status: 'review',
    summary: 'Intercom’s Home tab gets a Design library section — Changelog and Journey maps — each launched over the page, so you never leave the demo.',
    why: 'Chris: “in intercom chat give me links to change log and journey maps” and “instead of redirect can you launch on the page”.',
    delta: [
      { before: 'Intercom Home: site versions only.', after: 'Intercom Home adds “Design library”: Changelog and Journey maps.' },
      { before: 'A link would leave the demo.', after: 'Opens full screen over the page with New tab and Close; Escape closes; you’re back where you were.' },
    ],
    userCases: ['As anyone using the demo, I want the changelog and the journey maps one tap away, so that I can check something without losing my place.'],
    states: ['On phones the layer covers the dock; closing it brings the site back as it was.', 'The messenger closes as the layer opens.'],
    links: [{ label: 'Intercom · Home', href: '/?v=1' }],
    files: ['components/site/intercom-fab.tsx'],
    related: ['DS-0026'],
  },
  {
    id: 'DS-0028',
    title: 'Shareable URLs for the changelog, journeys and the Intercom layer',
    date: '2026-12-02',
    version: 'all',
    area: 'Tooling',
    status: 'review',
    summary: 'Every view has its own URL — version, section, item, journey and step — and a Copy link button, so any view can be shared.',
    why: 'Chris: “why do we not have url for journeys and changelog? how can i share to people … also do this when selecting versions, add the slug in url”.',
    delta: [
      { before: 'Changelog version and section lived in the browser; links only named an item.', after: '/changelog/v5/changes/DS-0026, /changelog/v1/elements/v1-cashier, /changelog/v5/board — older links are rewritten to these.' },
      { before: 'Journeys: version and view were not in the URL; the step you were on wasn’t either.', after: '/journeys/v5, /journeys/v1/lifecycle, /journeys/welcome-bonus/3 — the step follows your scroll.' },
      { before: 'The Intercom layer hid the URL; New tab opened where it started.', after: 'Copy link and New tab use the page you’re on inside the layer.' },
    ],
    userCases: ['As Chris, I want to copy the link to exactly what I’m looking at, so that I can share it with the team.'],
    states: ['Opening /changelog or an older item link lands on the full URL with its version and section.', 'Copy link turns to “Copied” for 1.5s.'],
    links: [{ label: 'Changelog', href: '/changelog' }, { label: 'Journey maps', href: '/journeys' }],
    files: ['components/lumen/changelog/changelog-pages.tsx', 'components/lumen/journeys/journeys-app.tsx', 'components/site/intercom-fab.tsx', 'app/changelog/[id]/[section]/…', 'app/journeys/[id]/[step]/page.tsx'],
    related: ['DS-0026', 'DS-0027'],
  },
]

export function changeById(id: string): ChangeEntry | undefined {
  const key = id.toUpperCase()
  return CHANGES.find((c) => c.id === key)
}

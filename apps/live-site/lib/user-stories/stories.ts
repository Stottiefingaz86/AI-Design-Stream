/**
 * User stories — what a player needs from every section of the site, written from what the demo
 * actually does (its code and the journey maps), not from memory. Each story has an id (US-####),
 * a section and page, the story itself, acceptance criteria and a status:
 *
 *   live  — the demo does this today (V1, the live site); the criteria describe what it does.
 *   gap   — the player needs it but today it's broken or missing; `today` says what happens now.
 *   idea  — proposed in a later site version (V2–V5); links carry ?v=.
 *
 * Adding one: append with the next id, newest last; never reuse an id. When BRDs flow, a story can
 * carry the BRD's id in `brd`. Journeys are referenced by id and step (1-based); changes by DS id.
 */

export type StorySection =
  | 'homepage'
  | 'join'
  | 'cashier'
  | 'casino'
  | 'sports'
  | 'rewards'
  | 'promotions'
  | 'poker'
  | 'account'
  | 'messages'
  | 'navigation'

export const SECTIONS: { id: StorySection; label: string; blurb: string; href: string }[] = [
  { id: 'homepage', label: 'Homepage', blurb: 'First visit, offers, browsing, coming back', href: '/?v=1' },
  { id: 'join', label: 'Join & log in', blurb: 'Sign up, verify, social sign-up, log in', href: '/?v=1' },
  { id: 'cashier', label: 'Cashier', blurb: 'Deposits, the welcome offer, reloads, low balance', href: '/?v=1' },
  { id: 'casino', label: 'Casino', blurb: 'Lobby, categories, tiles, live casino, game pages, the launcher, jackpots, trends, search', href: '/casino?v=1' },
  { id: 'sports', label: 'Sports', blurb: 'Home, sport and league pages, events, the betslip, My Bets, V3 Markets, V5 Combos', href: '/sports?v=1' },
  { id: 'rewards', label: 'Rewards & VIP', blurb: 'VIP progress, VIP Hub, rakeback, level up, Daily Spin', href: '/casino?v=1' },
  { id: 'promotions', label: 'Promotions', blurb: 'Promotions, Daily Race, My Bonus, Refer-A-Friend', href: '/promotions?v=1' },
  { id: 'poker', label: 'Poker', blurb: 'Getting started and features', href: '/poker?v=1' },
  { id: 'account', label: 'My account', blurb: 'Overview, bet history, transactions, payments, security, settings', href: '/account?v=1' },
  { id: 'messages', label: 'Messages & support', blurb: 'Intercom, notifications, comms', href: '/?v=1' },
  { id: 'navigation', label: 'Navigation', blurb: 'Header, products, phone navigation', href: '/?v=1' },
]

export type StoryStatus = 'live' | 'gap' | 'idea'
export const STORY_STATUS_LABEL: Record<StoryStatus, string> = { live: 'Live today', gap: 'Gap', idea: 'Idea' }

export type UserStory = {
  id: string
  section: StorySection
  /** The page or surface inside the section (e.g. "Casino lobby", "VIP Hub"). */
  page: string
  title: string
  /** As a … */
  as: string
  /** I want … */
  want: string
  /** so that … */
  soThat: string
  /** Acceptance criteria: for live stories what the site does; for gaps and ideas what it should do. */
  criteria: string[]
  status: StoryStatus
  /** Site version the story is shown in (ideas: the version that proposes it). */
  version: 'v1' | 'v2' | 'v3' | 'v5'
  /** Gaps: what happens today. */
  today?: string
  /** Where to see it in the demo. */
  href: string
  journeys?: { id: string; step?: number }[]
  changes?: string[]
  brd?: string
}

export const STORIES: UserStory[] = [
  // ─── Homepage ────────────────────────────────────────────────
  {
    id: 'US-0001', section: 'homepage', page: 'Homepage (logged out)', status: 'live', version: 'v1', href: '/?v=1',
    title: 'See what the site offers before I join',
    as: 'first-time visitor', want: 'to see what the site offers before I sign up', soThat: 'I know why to join',
    criteria: [
      'Logged out, the hero reads “Built for winners. Your next great moment starts here.” with Register and Log in.',
      'Offer cards: 100 Welcome Free Spins, Instant VIP Match, Casino Rakeback, $25k Daily Race, Cash Boosts.',
      'A “why us” row: crypto deposits, VIP rewards, high limits, fast payouts, safe & secure.',
    ],
    journeys: [{ id: 'first-visit', step: 2 }],
  },
  {
    id: 'US-0002', section: 'homepage', page: 'Homepage (logged out)', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Browse games and sports without an account',
    as: 'first-time visitor', want: 'to browse games and sports without an account', soThat: 'I can see if there is something I want to play',
    criteria: [
      'Rows: Live Wins, Top Markets, Originals, Trending Sports, Top 10 Games this week, Providers, Jackpots, Live Casino.',
      'Tapping a game tile while logged out opens that game’s own page, not the login pop-up.',
      'Join in the header or Register in the hero opens the join form over the page.',
    ],
    journeys: [{ id: 'first-visit', step: 3 }, { id: 'first-visit', step: 4 }],
  },
  {
    id: 'US-0003', section: 'homepage', page: 'Site loader', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Get the page as soon as it’s ready',
    as: 'first-time visitor', want: 'the homepage to show as soon as it has loaded', soThat: 'I don’t leave before it appears',
    today: 'Every first visit waits at least 4.8s behind the logo (two loops), even when the page is already ready.',
    criteria: ['The logo shows only while the page is still loading.', 'A ready page appears without waiting for the animation to finish.'],
    journeys: [{ id: 'first-visit', step: 1 }],
  },
  {
    id: 'US-0004', section: 'homepage', page: 'Homepage → welcome', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'One welcome offer, everywhere',
    as: 'new player', want: 'the welcome offer I joined for to be the one I get', soThat: 'I trust the site from day one',
    today: 'The homepage offers 100 Free Spins; the welcome screen after joining also promises $250 in Free Sports Bets, which the demo never gives.',
    criteria: ['The homepage, the welcome screen and the wallet card name the same offer.', 'Everything the offer promises is credited.'],
    journeys: [{ id: 'first-visit', step: 2 }, { id: 'welcome-bonus', step: 1 }],
  },
  {
    id: 'US-0005', section: 'homepage', page: 'Continue Playing', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Pick up where I left off',
    as: 'returning player', want: 'my last game first in Continue Playing', soThat: 'one tap gets me back into it',
    criteria: [
      'Shown only when logged in.',
      'The last game I launched comes first, then up to nine more, with a Play Random tile.',
      'Logged in but never played: no game yet; nothing fake launches.',
    ],
  },

  // ─── Join & log in ───────────────────────────────────────────
  {
    id: 'US-0006', section: 'join', page: 'Join form', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Join with an email in one short form',
    as: 'new player', want: 'to sign up with just an email and a password', soThat: 'I can start quickly',
    criteria: [
      'The email is checked as I type: spinner, then a tick, or “Email is already registered”.',
      'The password rules still missing show while I type: 8+ characters, upper case, lower case, a number, a special character.',
      '18+ and the terms must be ticked (“Confirm you are 18+ and agree to the terms”).',
      'A referral code is optional and collapsed by default.',
    ],
    journeys: [{ id: 'sign-up', step: 1 }],
  },
  {
    id: 'US-0007', section: 'join', page: 'Verify your account', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Verify my account and pick a nickname',
    as: 'new player', want: 'to verify my account and choose how I’m shown', soThat: 'my account is ready to use',
    criteria: [
      'A 5-digit code (“Enter the 5-digit code”), with Resend code.',
      'Nickname: 3–20 characters, letters, numbers and underscore, no spaces; checked as I type.',
      'Mobile number is optional (7+ digits with a country code) to get the code by SMS.',
    ],
    journeys: [{ id: 'sign-up', step: 2 }],
  },
  {
    id: 'US-0008', section: 'join', page: 'Welcome', status: 'live', version: 'v1', href: '/?v=1',
    title: 'A welcome that leads straight to a deposit',
    as: 'new player', want: 'to be welcomed and shown how to fund my account', soThat: 'I can claim the welcome offer',
    criteria: [
      'Confetti and “Welcome, {nickname}! Your account is ready.” with the welcome offer.',
      'Then the wallet opens on Deposit: Crypto, Credit Card or Others.',
      'The new account starts at $0, VIP Bronze at 0%; no Daily Spin on the first visit.',
    ],
    journeys: [{ id: 'sign-up', step: 3 }, { id: 'sign-up', step: 4 }],
  },
  {
    id: 'US-0009', section: 'join', page: 'Other sign up options', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Join with Google, Telegram or Kick',
    as: 'new player', want: 'to sign up with an account I already have', soThat: 'I don’t type an email and password',
    criteria: [
      'Other sign up options offers Google, Telegram and Kick; no email, password or terms to fill in.',
      'The code goes to the provider’s email; the nickname is filled in from the provider.',
      'From the welcome on, it’s the same as an email sign-up.',
    ],
    journeys: [{ id: 'sign-up-social' }],
  },
  {
    id: 'US-0010', section: 'join', page: 'Other sign up options', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Never get stuck on a pre-filled nickname',
    as: 'new player signing up with a social account', want: 'to be told if my nickname needs changing', soThat: 'I can finish signing up',
    today: 'The pre-filled nickname has a space (“Google Player”), so Complete stays disabled with no message.',
    criteria: ['The pre-filled nickname is valid, or the field says what to change.', 'Complete is never disabled without a reason on screen.'],
    journeys: [{ id: 'sign-up-social', step: 2 }],
  },
  {
    id: 'US-0011', section: 'join', page: 'Login form', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Log in and get my daily spin',
    as: 'returning player', want: 'to log in with my email or Customer ID', soThat: 'I’m back in my account',
    criteria: [
      'Email or Customer ID plus password (6+ characters); Log in turns on once both are filled.',
      'The Daily Spin opens straight after login; a returning player never gets the welcome or the wallet.',
    ],
    journeys: [{ id: 'log-in' }],
  },

  // ─── Cashier ─────────────────────────────────────────────────
  {
    id: 'US-0012', section: 'cashier', page: 'Wallet · Deposit', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Choose how to deposit',
    as: 'player', want: 'to choose how I pay in', soThat: 'I can use the method I have',
    criteria: [
      'Deposit offers Crypto, Credit Card or Others.',
      'Crypto lists the coins: Bitcoin, Ethereum, Litecoin, USD Coin, Tether and more.',
      'A new player sees the welcome offer card at the bottom (it can be dismissed).',
    ],
    journeys: [{ id: 'first-deposit', step: 1 }],
  },
  {
    id: 'US-0013', section: 'cashier', page: 'Wallet · Crypto', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Deposit with crypto and follow it',
    as: 'player', want: 'to send crypto and see where my deposit is', soThat: 'I know when I can play',
    criteria: [
      'A QR code, the address with a copy button, the network and a USD converter.',
      'The tracker steps through waiting → detected → confirming 0/2 → 1/2 → confirmed 2/2.',
      'I can close the wallet; a toast by the balance keeps showing the progress.',
    ],
    journeys: [{ id: 'first-deposit', step: 2 }, { id: 'first-deposit', step: 3 }],
  },
  {
    id: 'US-0014', section: 'cashier', page: 'Deposit credited', status: 'live', version: 'v1', href: '/?v=1',
    title: 'See my deposit land',
    as: 'player', want: 'a clear moment when my money arrives', soThat: 'I know I can play',
    criteria: [
      'A deposit toast; the header balance rolls up by the amount; the VIP crown pulses.',
      'A first deposit adds 100 Free Spins on Chicken to VIP rewards, and the welcome card goes.',
    ],
    journeys: [{ id: 'first-deposit', step: 4 }, { id: 'welcome-bonus', step: 3 }],
  },
  {
    id: 'US-0015', section: 'cashier', page: 'Wallet · Credit Card', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Deposit by card',
    as: 'player without crypto', want: 'to deposit with a card', soThat: 'I can fund my account the usual way',
    criteria: [
      'Credit Card asks for billing details first: first name, last name, address, city, state, zip, mobile.',
      'Card deposits are $25 to $500.',
    ],
    journeys: [{ id: 'first-deposit' }],
  },
  {
    id: 'US-0016', section: 'cashier', page: 'Wallet · second deposit', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Make a second deposit',
    as: 'player who has spent my first deposit', want: 'to deposit again', soThat: 'I can keep playing',
    today: 'The wallet reopens on the first deposit’s “Deposit confirmed · $50.00” and any coin shows that screen again, so a second crypto deposit can’t start (unless I tapped Use Free Spins or Discover the first time).',
    criteria: ['Opening the wallet after a deposit starts a new deposit.', 'An armed offer (50 Free Spins) is named on the deposit screen.'],
    journeys: [{ id: 'second-deposit', step: 3 }],
  },
  {
    id: 'US-0017', section: 'cashier', page: 'Low balance toast', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'A nudge when my balance is low',
    as: 'player running low', want: 'a reason to top up before I hit zero', soThat: 'I can keep playing',
    criteria: [
      'After any cash session that ends under $10: “Balance running low · 50 Free Spins on your next deposit”.',
      'Depositing then adds 50 reload Free Spins (not the welcome 100) and resets the loss streak.',
    ],
    journeys: [{ id: 'low-balance', step: 1 }, { id: 'low-balance', step: 3 }],
  },
  {
    id: 'US-0018', section: 'cashier', page: 'Low balance toast', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'The reload offer reaches a $50 depositor',
    as: 'player who deposited $50', want: 'to see the reload offer when I run out', soThat: 'my second deposit comes with Free Spins',
    today: 'Session 4 ends on exactly $10 (not under), session 5’s level-up takes the slot, and at $0 a game opens a plain wallet with no offer.',
    criteria: ['A player who runs out sees the reload offer at least once.', 'At $0 the wallet opens with the offer armed.'],
    journeys: [{ id: 'second-deposit', step: 6 }, { id: 'low-balance', step: 1 }],
  },
  {
    id: 'US-0019', section: 'cashier', page: 'Intercom · Laura', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Come back to a deposit I abandoned',
    as: 'new player who closed the wallet', want: 'an easy way back to the deposit', soThat: 'I still get the welcome offer',
    criteria: [
      'Closing the wallet with $0 after joining arms Laura’s welcome in Intercom, using my nickname.',
      'Deposit now reopens the wallet; the message is cancelled once a deposit lands.',
    ],
    journeys: [{ id: 'welcome-bonus', step: 2 }],
  },

  // ─── Casino ──────────────────────────────────────────────────
  // Written from the casino code (casino-lobby-page, casino-game-tile, casino-game-info-page, game-launcher,
  // casino-search-overlay, casino-live-wins-carousel, casino-trends-*, casino-wallpaper, live-casino-history,
  // favorite, lib/lumen/casino-*.ts) — V1 unless marked.

  // Casino lobby
  {
    id: 'US-0020', section: 'casino', page: 'Casino lobby', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Browse the casino lobby',
    as: 'player', want: 'to browse the casino by what’s popular and by type', soThat: 'I find a game quickly',
    criteria: [
      'In order: banners, Continue Playing, Live Wins, Originals, Top 10 Games, New Games, Jackpots, Live Casino, Providers, Popular, a theme banner, Exclusives, Halloween Games, Slots.',
      'Each row has a title, See More where there’s a full page, and arrows on desktop; phones swipe.',
    ],
    journeys: [{ id: 'launch-game', step: 1 }],
  },
  {
    id: 'US-0124', section: 'casino', page: 'Casino lobby', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See what’s on at the top of the lobby',
    as: 'player', want: 'the current promos and my progress at the top', soThat: 'I don’t miss what’s on',
    criteria: [
      'A banner row: Game of the Week (Chicken Fire, Play Now), a seasonal promo (Halloween Games), Casino Rakeback and 100 Welcome Free Spins; arrows for previous and next banners.',
      'Logged in, a VIP Progress card (Open VIP Hub) and the $25k Daily Race card (countdown, Position, Wagered, Current Prize) sit beside it.',
    ],
  },
  {
    id: 'US-0125', section: 'casino', page: 'Casino lobby', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See the lobby shape while it loads',
    as: 'player on a slow connection', want: 'the lobby layout straight away', soThat: 'I know it’s coming',
    criteria: ['A skeleton of banners and rows while the lobby loads; category pages and Trends have their own skeletons.'],
  },
  {
    id: 'US-0126', section: 'casino', page: 'Casino lobby', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See this week’s Top 10',
    as: 'player', want: 'the most played games ranked', soThat: 'I can try what others love',
    criteria: ['Top 10 Games with a large rank numeral behind each tile (two-digit ranks get a wider slot); arrows only, no See More.'],
  },
  {
    id: 'US-0127', section: 'casino', page: 'Casino lobby', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Browse by provider',
    as: 'player', want: 'to browse by game studio', soThat: 'I find games from studios I like',
    criteria: ['A Providers row with previous and next arrows; each provider opens its own page of games.'],
  },
  {
    id: 'US-0128', section: 'casino', page: 'Casino lobby', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Seasonal games',
    as: 'player', want: 'themed collections for the season', soThat: 'the casino feels fresh',
    criteria: ['Theme banners in the lobby (Halloween, Christmas) and their game rows; See More opens the theme’s page.', 'Bright art gets dark text and controls so they stay readable.'],
  },

  // Sub-nav and category pages
  {
    id: 'US-0129', section: 'casino', page: 'Categories', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Jump to a type of game',
    as: 'player', want: 'tabs for each kind of game', soThat: 'I go straight to what I like',
    criteria: ['A casino bar with search, favourites and tabs: Lobby, Slots, Live, Bonus Buy, Originals, Blackjack, Jackpots, Scratch Cards, Staff Picks, Exclusive, New.'],
  },
  {
    id: 'US-0130', section: 'casino', page: 'Categories', status: 'live', version: 'v1', href: '/casino/slots?v=1',
    title: 'See a whole category',
    as: 'player', want: 'every game in a category on one page', soThat: 'I can scan them all',
    criteria: [
      'Category pages for Megaways, Staff Picks, Exclusive, New, Originals, Popular, Halloween Games, Christmas Games, Continue Playing, Bonus Buy, Jackpots, Scratch Cards, Blackjack and more, as a grid of tiles.',
      'Slots lists its vendors under the page title.',
    ],
  },
  {
    id: 'US-0131', section: 'casino', page: 'Categories', status: 'live', version: 'v1', href: '/casino/slots?v=1',
    title: 'Sort a category',
    as: 'player', want: 'to sort the games in a category', soThat: 'I see the newest or most popular first',
    criteria: ['Sort: Newest, Oldest, A–Z, Popular.'],
  },
  {
    id: 'US-0132', section: 'casino', page: 'Categories', status: 'live', version: 'v1', href: '/casino/category/staff-picks?v=1',
    title: 'Staff picks with a Top 10',
    as: 'player', want: 'the team’s picks, best first', soThat: 'I trust the recommendation',
    criteria: ['Staff Picks shows a Top 10 row above the grid.'],
  },
  {
    id: 'US-0133', section: 'casino', page: 'Categories', status: 'live', version: 'v1', href: '/casino/provider/betsoft?v=1',
    title: 'All games from one provider',
    as: 'player', want: 'every game from a studio', soThat: 'I can play more of what I like',
    criteria: ['A provider page lists that studio’s games in the same grid, with the same sort.'],
  },
  {
    id: 'US-0134', section: 'casino', page: 'Categories', status: 'live', version: 'v1', href: '/casino/table-games?v=1',
    title: 'Table games in sections',
    as: 'table games player', want: 'table games grouped by type', soThat: 'I find blackjack or roulette fast',
    criteria: ['Table Games uses the same sectioned layout as Live Casino.', 'Video Poker, Specialty and Virtual Sports have their own pages.'],
  },

  // Favourites
  {
    id: 'US-0026', section: 'casino', page: 'Favourites', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Keep my favourite games',
    as: 'player', want: 'to save games I like', soThat: 'I can find them again',
    criteria: ['Each tile has a heart to add or remove the game from favourites (desktop).', 'Favourites sit next to search in the casino bar.'],
  },
  {
    id: 'US-0135', section: 'casino', page: 'Favourites', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Know my favourite was saved',
    as: 'player', want: 'confirmation when I save or remove a favourite', soThat: 'I know it worked',
    criteria: ['A toast: “Saved to favorites” or “Removed from favorites”.', 'The heart is also in the game launcher’s header (not in demo play).'],
  },
  {
    id: 'US-0136', section: 'casino', page: 'Favourites', status: 'live', version: 'v1', href: '/casino/category/favourites?v=1',
    title: 'A favourites page that explains itself',
    as: 'player', want: 'to know how favourites work when I have none', soThat: 'I can start saving games',
    criteria: ['No favourites yet: “Heart a game to save it here.”', 'Logged out: “Login or Join to save games.” with the buttons.'],
  },

  // Game tiles
  {
    id: 'US-0137', section: 'casino', page: 'Game tiles', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Know a tile is playable',
    as: 'player with a mouse', want: 'a tile to react when I point at it', soThat: 'I know I can play it',
    criteria: ['On hover a tile lifts, dims and shows a play button in the centre; on phones a press shrinks it slightly instead.'],
  },
  {
    id: 'US-0138', section: 'casino', page: 'Game tiles', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See the game is opening',
    as: 'player', want: 'feedback right after I tap a game', soThat: 'I don’t tap twice',
    criteria: ['After a tap, a spinner fills the play spot for about 1 second, then the launcher opens.', 'Logged out there’s no wait: the game page opens at once.'],
  },
  {
    id: 'US-0139', section: 'casino', page: 'Game tiles', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Tell games apart at a glance',
    as: 'player', want: 'labels on special games', soThat: 'I know what kind of game it is',
    criteria: ['Tiles carry a tag: Original, Live or Tournament.', 'Non-original tiles fade to dark at the bottom so the title reads.'],
  },
  {
    id: 'US-0140', section: 'casino', page: 'Game tiles', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Can’t choose? Play random',
    as: 'undecided player', want: 'the site to pick a game for me', soThat: 'I start playing straight away',
    criteria: ['A Play Random tile at the end of Continue Playing opens a random game.'],
  },
  {
    id: 'US-0168', section: 'casino', page: 'Game tiles', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Play with the keyboard',
    as: 'player using a keyboard', want: 'to reach and open games without a mouse', soThat: 'the casino works for me',
    criteria: ['Tiles take focus and are named “Play {game}”; Enter or Space plays; focus shows the same dim and play as hover.'],
  },
  {
    id: 'US-0169', section: 'casino', page: 'Game tiles', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'One tap is enough in a swiping row',
    as: 'player on a phone', want: 'a tap on a tile in a row to always open it', soThat: 'I never tap twice',
    criteria: ['On touch, a tile fires on release if the finger moved less than a small threshold, so swiping rows don’t swallow the tap.'],
  },
  {
    id: 'US-0024', section: 'casino', page: 'Game tiles', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Go to the wallet when I’m out of money',
    as: 'player with $0', want: 'a game tap to take me to the wallet', soThat: 'I can top up instead of hitting a dead end',
    criteria: ['Balance at $0: tapping a game opens the wallet, not the game (V1–V3; V5 opens the game).', 'Free-spins Play still launches.'],
    journeys: [{ id: 'launch-game', step: 4 }],
  },

  // Live casino
  {
    id: 'US-0027', section: 'casino', page: 'Live casino', status: 'live', version: 'v1', href: '/casino/live?v=1',
    title: 'Pick a live table at a glance',
    as: 'live casino player', want: 'to see a table’s state before I join', soThat: 'I pick the right table',
    criteria: ['Live tiles show the table name, recent results (roulette, baccarat) or seats taken (blackjack, poker), and the bet range.'],
  },
  {
    id: 'US-0141', section: 'casino', page: 'Live casino', status: 'live', version: 'v1', href: '/casino/live?v=1',
    title: 'Live casino by table type',
    as: 'live casino player', want: 'live tables grouped by game', soThat: 'I find my table fast',
    criteria: ['Live Casino sections: VIP Tables, Live Blackjack, Baccarat, Roulette, Casino Poker and Other Games.'],
  },
  {
    id: 'US-0142', section: 'casino', page: 'Live casino', status: 'live', version: 'v1', href: '/casino/live?v=1',
    title: 'Watch results come in',
    as: 'live casino player', want: 'recent results that update live', soThat: 'I can follow a table before I sit',
    criteria: ['Roulette: the newest number enters on the left and the oldest drops off.', 'Baccarat: B, P and T chips update live.'],
  },

  // Game page (logged out)
  {
    id: 'US-0021', section: 'casino', page: 'Game page', status: 'live', version: 'v1', href: '/casino/games/plinko?v=1',
    title: 'Read about a game before I join',
    as: 'visitor', want: 'to read about a game before I sign up', soThat: 'I know if I’ll like it',
    criteria: [
      'Logged out, a tile opens the game’s own page: art, how to play, RTP and the key facts.',
      'Actions: Play for Real (opens onboarding) and Demo Play.',
    ],
    journeys: [{ id: 'launch-game', step: 2 }],
  },
  {
    id: 'US-0143', section: 'casino', page: 'Game page', status: 'live', version: 'v1', href: '/casino/games/plinko?v=1',
    title: 'The key facts about a game',
    as: 'visitor', want: 'the facts that matter for this game', soThat: 'I can compare games',
    criteria: [
      'Originals: type, RTP, volatility, max win, bet range ($0.10–$1,000) and its special feature; provably fair and autobet shown as yes or no.',
      'Live tables: type, RTP, table limits, seats, side bets and studio; live dealer, Daily Races, rakeback and jackpot opt-in as yes or no.',
    ],
  },
  {
    id: 'US-0167', section: 'casino', page: 'Game page', status: 'live', version: 'v1', href: '/casino/games/plinko?v=1',
    title: 'Learn how to play',
    as: 'visitor', want: 'to learn the game before I play', soThat: 'I don’t lose money learning',
    criteria: [
      'A short description of how it plays and what sets it apart.',
      'How to play in three outlined, numbered blocks (a row on desktop, stacked on phones).',
      'Logged out the page reads as a full article (how to play, features, RTP and bet range, deposits, related games, a game information table).',
    ],
  },
  {
    id: 'US-0144', section: 'casino', page: 'Game page', status: 'live', version: 'v1', href: '/casino/games/plinko?v=1',
    title: 'See how a game is doing today',
    as: 'visitor', want: 'to see the game is popular and paying', soThat: 'I feel confident trying it',
    criteria: ['Game statistics: playing now, rounds today, biggest win today, top payout.', 'A table of recent bets: player (some hidden), when, bet, multiplier, payout.'],
  },
  {
    id: 'US-0145', section: 'casino', page: 'Game page', status: 'live', version: 'v1', href: '/casino/games/plinko?v=1',
    title: 'Find similar games from the game page',
    as: 'visitor', want: 'other games to try', soThat: 'I keep exploring',
    criteria: ['A rail of Games for you, Top games or New releases: sticky beside the article on desktop, below it on phones.'],
  },
  {
    id: 'US-0146', section: 'casino', page: 'Game page', status: 'live', version: 'v1', href: '/casino/games/unknown-game?v=1',
    title: 'A game that isn’t there',
    as: 'visitor with an old link', want: 'to be told the game isn’t found', soThat: 'I can find it elsewhere',
    criteria: ['“Game not found. It may have moved. Find it in the casino lobby.” with Go to Casino.'],
  },
  {
    id: 'US-0147', section: 'casino', page: 'Game page', status: 'live', version: 'v1', href: '/casino/games/plinko?v=1',
    title: 'Play from the game page when logged in',
    as: 'logged-in player', want: 'to start the game from its page', soThat: 'I don’t go back to the lobby',
    criteria: ['Logged in, the page’s action is Play now, which opens the launcher.'],
  },

  // Game launcher
  {
    id: 'US-0023', section: 'casino', page: 'Game launcher', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Play a game',
    as: 'player with a balance', want: 'to open a game full screen', soThat: 'I can play',
    criteria: [
      'A spinner on the tile for 1s, then the full-screen launcher (always dark).',
      'Header: title, jackpot opt-in and Jackpot Info, full screen, favourite, close.',
      'The game is saved as last played (Continue Playing).',
    ],
    journeys: [{ id: 'launch-game', step: 5 }],
  },
  {
    id: 'US-0022', section: 'casino', page: 'Game launcher', status: 'live', version: 'v1', href: '/casino/games/plinko?v=1',
    title: 'Try a game with fun money',
    as: 'visitor', want: 'to try a game without an account', soThat: 'I can play before I commit',
    criteria: ['Demo Play opens the launcher with fun money and a Demo pill.', 'No jackpot opt-in and no favourite; nothing settles on close.'],
    journeys: [{ id: 'launch-game', step: 3 }],
  },
  {
    id: 'US-0148', section: 'casino', page: 'Game launcher', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Play full screen',
    as: 'player', want: 'the game to fill my screen', soThat: 'nothing distracts me',
    criteria: ['Enter fullscreen and Exit fullscreen in the header.', 'Escape closes the launcher.'],
  },
  {
    id: 'US-0149', section: 'casino', page: 'Game launcher', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Opt in to the jackpots',
    as: 'player', want: 'to choose whether my play enters the jackpots', soThat: 'I decide if I chase them',
    criteria: ['A Jackpot opt-in switch in the header and in the Jackpot Info panel.', 'Not shown in demo play.'],
  },
  {
    id: 'US-0150', section: 'casino', page: 'Game launcher', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See the jackpots while I play',
    as: 'player', want: 'the live jackpot amounts as I play', soThat: 'I feel what’s at stake',
    criteria: [
      'A jackpot ticker under the header: Must Drop (time), Mini, Minor, Major, Mega, with amounts that tick up live.',
      'Desktop: Must Drop stays pinned and the rest scroll if they don’t fit; phones show one tier at a time, rolling through them.',
      'Jackpot Ticker switch: “Hide the live amounts below the header”.',
    ],
  },
  {
    id: 'US-0166', section: 'casino', page: 'Game launcher', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Read how the jackpots work',
    as: 'player', want: 'the jackpot tiers explained in the game', soThat: 'I know what I could win',
    criteria: ['Jackpot Info opens a panel: the opt-in and ticker switches, then Live Jackpots with each tier’s amount and a note on how it drops (e.g. Must Drop by time).'],
  },
  {
    id: 'US-0151', section: 'casino', page: 'Game launcher', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Close a game and see what it earned',
    as: 'player', want: 'leaving a game to show what my session earned', soThat: 'my play feels rewarded',
    criteria: ['Close: the launcher closes at once; coins fly from the tile I played into the VIP crown; rakeback and VIP progress go up; the balance settles.'],
    journeys: [{ id: 'play-session', step: 2 }],
  },

  // Jackpots
  {
    id: 'US-0152', section: 'casino', page: 'Jackpots', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See the jackpots in the lobby',
    as: 'player', want: 'the jackpot pots and their games together', soThat: 'I can chase a jackpot',
    criteria: ['A jackpot block: a tier bar (Must Drop, Mini, Minor, Major, Mega) with live amounts, above a row of jackpot games; phones roll through the tiers one at a time.'],
  },
  {
    id: 'US-0153', section: 'casino', page: 'Jackpots', status: 'live', version: 'v1', href: '/casino/category/jackpots?v=1',
    title: 'A page for every jackpot family',
    as: 'jackpot player', want: 'each jackpot family with its games', soThat: 'I pick the pot I want',
    criteria: ['The Jackpots page shows three blocks (Hot Jackpots, Halloween Jackpots, BGaming Jackpots), each with its tier bar and games; some families have no Must Drop tier.'],
  },

  // Trends
  {
    id: 'US-0154', section: 'casino', page: 'Trends', status: 'live', version: 'v1', href: '/casino/trends?v=1',
    title: 'See what’s trending',
    as: 'player', want: 'the games everyone is playing right now', soThat: 'I join in on what’s hot',
    criteria: ['Overall: a Top 10 row with plays and trend under each game.', 'Periods: Today, This week, This month.'],
  },
  {
    id: 'US-0155', section: 'casino', page: 'Trends', status: 'live', version: 'v1', href: '/casino/trends?v=1',
    title: 'Watch the leaders move',
    as: 'player', want: 'a live chart of the top games', soThat: 'I see momentum, not just a list',
    criteria: ['A live step chart of the top five Overall games with volume, over the last 1h, 3h or 6h.'],
  },
  {
    id: 'US-0156', section: 'casino', page: 'Trends', status: 'live', version: 'v1', href: '/casino/trends?v=1',
    title: 'My own trends',
    as: 'logged-in player', want: 'my own stats by game', soThat: 'I know where I do best',
    criteria: ['My Trends (logged in): shelves such as games I win most, lose most and play most, each with its stat under the tile.'],
  },

  // Search
  {
    id: 'US-0025', section: 'casino', page: 'Casino search', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Find a game by name',
    as: 'player', want: 'to search for a game by name', soThat: 'I get to it without scrolling',
    criteria: [
      'Search answers from one letter, 24 results at a time with Load more (“Showing 24 of 31”).',
      'It waits for a pause in typing, cancels requests it no longer needs and remembers recent queries.',
      'Ranking: titles starting with the query, then a word starting with it, then anywhere; apostrophes don’t count.',
    ],
    changes: ['DS-0023', 'DS-0029'],
  },
  {
    id: 'US-0157', section: 'casino', page: 'Casino search', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Something to pick before I type',
    as: 'player', want: 'suggestions as soon as search opens', soThat: 'I may not need to type',
    criteria: ['With nothing typed: Recommended games.', 'Search opens full screen with the cursor in the box; Close or Escape closes it.'],
  },
  {
    id: 'US-0158', section: 'casino', page: 'Casino search', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Search that never flashes',
    as: 'player typing fast', want: 'results that don’t blink as I type', soThat: 'it feels quick',
    criteria: ['Skeleton tiles only on the first search; after that the last results stay on screen, dimmed, until the next arrive.', 'A count (“31 games”) is read out to screen readers.'],
  },
  {
    id: 'US-0159', section: 'casino', page: 'Casino search', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Help when nothing matches',
    as: 'player', want: 'a way forward when my search finds nothing', soThat: 'I still find a game',
    criteria: ['“No games found”, then “Did you mean …?” for a typo (otherwise a spelling hint), popular searches as pills and a row of popular games.'],
    changes: ['DS-0029'],
  },
  {
    id: 'US-0160', section: 'casino', page: 'Casino search', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Know when search is down',
    as: 'player', want: 'to be told when search isn’t working', soThat: 'I can retry instead of thinking nothing exists',
    criteria: ['“Search isn’t available right now.” with Try again.'],
  },
  {
    id: 'US-0161', section: 'casino', page: 'Casino search', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Filter my search',
    as: 'player', want: 'to filter results by type, provider or feature', soThat: 'I narrow a big catalogue',
    today: 'An Advanced Search button and “No filters applied” are shown, but the button doesn’t open anything.',
    criteria: ['Advanced Search opens filters (e.g. category, provider, features); the line under it names the filters applied.'],
  },

  // Social proof
  {
    id: 'US-0162', section: 'casino', page: 'Live Wins & activity', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See people winning',
    as: 'player', want: 'to see real wins as they happen', soThat: 'the casino feels alive',
    criteria: [
      'Live Wins: new win cards stream in (game, player, amount).',
      'It pauses while its title is in the middle of the screen or under the mouse, so I can read it; tapping the title pauses or plays.',
    ],
  },
  {
    id: 'US-0163', section: 'casino', page: 'Live Wins & activity', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Follow the live bets',
    as: 'player', want: 'a live table of bets across the casino', soThat: 'I see what’s being played and won',
    criteria: ['An activity table (User, Game, Bet Amount, Multiplier, Payout); new rows slide in at the top.', 'Pause live feed / Resume live feed; tapping a row’s game plays it.'],
  },

  // Every bet matters
  {
    id: 'US-0028', section: 'casino', page: 'After a game', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Every bet pays something back',
    as: 'casino player', want: 'to see that every session earns me something', soThat: 'I feel my play is rewarded',
    criteria: [
      'Closing a cash session: the balance rolls down by the stake ($10 in the demo).',
      'Coins fly from the tile into the VIP crown; +$1.72 Casino Rakeback; the crown pulses.',
      'VIP progress goes up 20% with “Just now” under the bar.',
    ],
    journeys: [{ id: 'play-session', step: 2 }, { id: 'play-session', step: 3 }],
  },
  {
    id: 'US-0029', section: 'casino', page: 'After a game', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Know what I just earned',
    as: 'casino player', want: 'to see the amount my session earned', soThat: 'the reward registers',
    today: 'There’s no toast or amount: the coins and the crown are the only sign the bet earned something.',
    criteria: ['A short, quiet confirmation names the rakeback and the VIP progress earned.'],
    journeys: [{ id: 'play-session', step: 2 }, { id: 'rakeback', step: 1 }],
  },

  // V5
  {
    id: 'US-0030', section: 'casino', page: 'Mini players · V5', status: 'idea', version: 'v5', href: '/casino?v=5',
    title: 'Play several games at once',
    as: 'casino player', want: 'to pull games out into small players', soThat: 'I can play a few side by side and keep browsing',
    criteria: [
      'Hovering a tile shows a pull-out button (bottom right); no play button.',
      'It opens the game in a mini player that flies out of the tile; up to 4 at once on desktop, 1 on phones.',
      'The same game again comes to the front; closing one keeps the others in place.',
    ],
    changes: ['DS-0030'],
  },
  {
    id: 'US-0164', section: 'casino', page: 'Mini players · V5', status: 'idea', version: 'v5', href: '/casino?v=5',
    title: 'Arrange my mini players',
    as: 'player with several games open', want: 'to move and focus each mini player', soThat: 'my screen works the way I want',
    criteria: [
      'Drag a player by its header; the last one touched comes to the front.',
      'Theatre view for one at a time (Escape or the backdrop returns it); Full screen hands it to the launcher.',
      'A fifth game shows “4 games are open. Close one to open another.”',
    ],
    changes: ['DS-0030'],
  },
  {
    id: 'US-0165', section: 'casino', page: 'Mini players · V5', status: 'idea', version: 'v5', href: '/casino?v=5',
    title: 'Open a game at $0',
    as: 'player with an empty balance', want: 'to see a game before I deposit', soThat: 'I can decide it’s worth topping up for',
    criteria: ['In V5 a game opens on an empty wallet too; the wallet isn’t forced.'],
    journeys: [{ id: 'launch-game', step: 4 }],
  },

  // ─── Sports ──────────────────────────────────────────────────
  // Written from the sports code (sports-home-page, soccer-sport-page, nfl-sport-page, sports-event-view,
  // soccer-betslip, my-bets-page, lib/lumen/sports-*.ts, soccer-*.ts) — V1 unless marked.

  // Sports home
  {
    id: 'US-0031', section: 'sports', page: 'Sports home', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'See what’s on now',
    as: 'sports bettor', want: 'to see live games with their score and odds as soon as I land', soThat: 'I can bet on what’s happening',
    criteria: [
      'Popular live games, filtered by All, Soccer or Football.',
      'Each card shows the league, the clock (e.g. 45+2’, Q3 8:42), the score and each outcome’s chance (home, draw, away).',
      'On desktop the rows scroll with arrows; on phones they swipe.',
    ],
  },
  {
    id: 'US-0067', section: 'sports', page: 'Sports home', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Jump straight to a sport',
    as: 'sports bettor', want: 'every sport one tap away', soThat: 'I get to my sport fast',
    criteria: ['A sports rail: My Bets, Soccer, Football, Basketball, Tennis, Baseball, Hockey, MMA.', 'My Bets shows how many bets are open (e.g. “My Bets 4”).'],
  },
  {
    id: 'US-0068', section: 'sports', page: 'Sports home', status: 'gap', version: 'v1', href: '/sports/basketball?v=1',
    title: 'Every sport has its own page',
    as: 'basketball, tennis, baseball, hockey or MMA bettor', want: 'a page for my sport', soThat: 'I can find its games and leagues',
    today: 'Only Soccer and Football have their own pages on V1; Basketball, Tennis, Baseball, Hockey and MMA fall back to Sports Home (V5 fills them).',
    criteria: ['Every sport in the rail opens its own lobby with its leagues, games and markets.'],
  },
  {
    id: 'US-0069', section: 'sports', page: 'Sports home', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Grab a boosted price',
    as: 'sports bettor', want: 'to see today’s boosted odds', soThat: 'I get better value',
    criteria: [
      'An Odds Boosts row: each boost shows the new price with the old one as “Was”.',
      'Tapping a boost adds that pick to the betslip.',
      'With none on: “No Odds Boosts right now.”',
    ],
  },
  {
    id: 'US-0070', section: 'sports', page: 'Sports home', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Add a mega parlay in one tap',
    as: 'sports bettor after a big payout', want: 'ready-made parlays across several games', soThat: 'I can back a big ticket without building it',
    criteria: [
      'Mega Parlays: 4+ legs from different games with big odds.',
      'Add puts every leg on the slip, where they form a parlay.',
      'With none on: “No Mega Parlays right now.”',
    ],
  },
  {
    id: 'US-0071', section: 'sports', page: 'Sports home', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Add a same game parlay pack',
    as: 'sports bettor', want: 'popular same-game combinations ready to add', soThat: 'I don’t build them leg by leg',
    criteria: [
      'Same Game Parlay packs per game, priced the way the betslip prices a same game parlay.',
      'Add puts every leg of the pack on the slip.',
      'With none on: “No Same Game Parlays right now.”',
    ],
  },
  {
    id: 'US-0072', section: 'sports', page: 'Sports home', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Bet the big boards from home',
    as: 'sports bettor', want: 'the top league’s games on the home page', soThat: 'I can bet without going deeper',
    criteria: ['Sports Home carries a Premier League board and an NFL board with their game lines.', 'Prices add to the slip; a game opens its event page.'],
  },
  {
    id: 'US-0073', section: 'sports', page: 'Sports home', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'See the page shape while it loads',
    as: 'sports bettor on a slow connection', want: 'the layout to appear straight away', soThat: 'I know it’s loading, not broken',
    criteria: ['Sports Home, sport pages, event pages and My Bets each show a skeleton of their layout while loading.'],
  },

  // Sport and league pages
  {
    id: 'US-0074', section: 'sports', page: 'Sport page', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Switch how I browse a sport',
    as: 'sports bettor', want: 'to switch between games, same game parlays, boosts, megas and outrights', soThat: 'I see the kind of bet I want',
    criteria: [
      'Soccer and Football: Games, SGP, Odds Boosts, Mega Parlays, Outrights, All Leagues.',
      'League pages: Games, SGP, Odds Boosts, Mega and All Leagues.',
    ],
  },
  {
    id: 'US-0075', section: 'sports', page: 'Sport page', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Get to my league fast',
    as: 'soccer bettor', want: 'shortcuts to the big leagues', soThat: 'I skip the scrolling',
    criteria: [
      'Quick links: All Soccer, Premier League, La Liga, Serie A, Bundesliga, Ligue 1 (plus Live Roulette and Blackjack into the casino).',
      'Filter by country and by league.',
      'A league with nothing on: “No games for this league right now.”',
    ],
  },
  {
    id: 'US-0076', section: 'sports', page: 'Sport page', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Bet from the list without opening the game',
    as: 'sports bettor', want: 'to pick a price straight from the list', soThat: 'I build a slip quickly',
    criteria: [
      'Each game row: teams, the score when live, and the prices (3-way for soccer; spread, total and moneyline for football).',
      'Tapping a price adds it to the slip; tapping the teams opens the event.',
      'Markets in a row scroll with arrows on desktop; See All opens the full list.',
    ],
  },
  {
    id: 'US-0077', section: 'sports', page: 'Sport page', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Pick an alternate line from the list',
    as: 'sports bettor', want: 'a different spread or total than the main line', soThat: 'I can take the risk I want',
    criteria: [
      'The main line sits on the card with an alternate-line picker beside it.',
      'Tapping an alternate puts that line on the card and the side I tapped on the slip.',
      'Lines are half or whole points only (no quarter lines), in American odds (never between −100 and +100).',
    ],
  },
  {
    id: 'US-0078', section: 'sports', page: 'Sport page', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Bet on who wins the league',
    as: 'sports bettor', want: 'season-long bets', soThat: 'I can back a winner early',
    criteria: ['Outrights list every selection with its price, with a search across all selections.', 'Outrights go on the slip as straight bets only, never in a parlay or same game parlay.'],
  },

  // Event page — pre-match and navigation
  {
    id: 'US-0079', section: 'sports', page: 'Event page · pre-match', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Size up a game before kick-off',
    as: 'sports bettor', want: 'form and context before I bet', soThat: 'I make an informed pick',
    criteria: ['Pre-match: who’s favoured (win probability), each team’s last five (W, D, L), head to head, and match info with the kick-off.'],
  },
  {
    id: 'US-0080', section: 'sports', page: 'Event page · pre-match', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Back takes me where I was',
    as: 'sports bettor', want: 'Back to return to the list I came from', soThat: 'I don’t lose my place',
    criteria: ['Back on an event returns to the last sports list I was on (Sports Home, Soccer, Football or My Bets), not always the sport lobby.'],
  },

  // Event page — markets
  {
    id: 'US-0081', section: 'sports', page: 'Event page · markets', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Find a market by type',
    as: 'soccer bettor', want: 'markets grouped by type', soThat: 'I find the bet I’m after',
    criteria: ['Tabs: Popular, Goals, Halves, Corners, Cards, Players.', 'The first markets open on arrival; the rest are collapsed so the list scans.'],
  },
  {
    id: 'US-0082', section: 'sports', page: 'Event page · markets', status: 'live', version: 'v1', href: '/sports/football?v=1',
    title: 'Bet the game lines',
    as: 'football bettor', want: 'spread, total and moneyline side by side', soThat: 'I compare the main bets at a glance',
    criteria: ['US game lines: one row per team, one column each for Spread, Total and Moneyline.'],
  },
  {
    id: 'US-0083', section: 'sports', page: 'Event page · markets', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Every outcome as a button',
    as: 'sports bettor', want: 'each outcome as one clear price', soThat: 'one tap adds it',
    criteria: ['2-way, 3-way, Yes/No and exact-count markets show one button per outcome.', 'Correct score, half-time/full-time and winning margin show outcomes in team columns.'],
  },
  {
    id: 'US-0084', section: 'sports', page: 'Event page · markets', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Take an alternate line on the event',
    as: 'sports bettor', want: 'every line of a market', soThat: 'I can pick the exact one',
    criteria: [
      'Line markets: the main pair on the card, alternates in the picker beside it.',
      'Some markets show every line at once in a two-column grid, with no picker.',
      'A suspended line shows a lock and can’t be picked.',
    ],
  },
  {
    id: 'US-0085', section: 'sports', page: 'Event page · markets', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Bet on a correct score quickly',
    as: 'sports bettor', want: 'to set a score without scanning a big grid', soThat: 'I can back the result I expect',
    criteria: ['A − score + stepper per team with the live price; the full correct-score grid is one tap away.'],
  },
  {
    id: 'US-0086', section: 'sports', page: 'Event page · markets', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Bet on players',
    as: 'sports bettor', want: 'player bets', soThat: 'I can back the players I follow',
    criteria: [
      'Scorer markets: a player × outcome table (first, anytime, 2+).',
      'Player over/unders: each player row has its own alternate-line picker; five rows, then Show more (and Show fewer).',
    ],
  },
  {
    id: 'US-0087', section: 'sports', page: 'Event page · markets', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'One pick per market',
    as: 'sports bettor', want: 'a new pick in the same market to replace the old one', soThat: 'my slip never holds contradictory bets',
    criteria: ['One selection per market per event: a newer pick in that market replaces the leg in place (e.g. Spread −1 → −2) with a toast “Replaced … with …”.'],
  },

  // Event page — live
  {
    id: 'US-0032', section: 'sports', page: 'Event page · live', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Follow a match and its markets',
    as: 'sports bettor', want: 'one page with the match and all its markets', soThat: 'I can watch and bet in one place',
    criteria: [
      'Markets on the left; on desktop a sticky rail with the live stream or match tracker and stats.',
      'On phones the media sits above the market tabs (only one video plays).',
      'Spread and total markets open an alternate-line picker.',
    ],
  },
  {
    id: 'US-0088', section: 'sports', page: 'Event page · live', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Live prices that move',
    as: 'live bettor', want: 'prices that follow the game', soThat: 'I bet on the real state of play',
    criteria: ['In play, a few prices on the event change every few seconds (legs shared with the board stay put).'],
  },
  {
    id: 'US-0089', section: 'sports', page: 'Event page · live', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Know when a market is locked',
    as: 'live bettor', want: 'to see when I can’t bet on a market', soThat: 'I don’t try to bet on a frozen price',
    criteria: ['Volatile in-play markets lock for about 4 seconds in every 14; locked lines show a lock (“Line suspended”) and can’t be added.'],
  },
  {
    id: 'US-0090', section: 'sports', page: 'Event page · live', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Watch the game',
    as: 'live bettor', want: 'to watch the match while I bet', soThat: 'I can react to what I see',
    criteria: ['A Live Stream tab with mute/unmute and full screen (“Watch fullscreen”).'],
  },
  {
    id: 'US-0091', section: 'sports', page: 'Event page · live', status: 'live', version: 'v1', href: '/sports/football?v=1',
    title: 'Follow play without a stream',
    as: 'live bettor', want: 'a tracker of what’s happening', soThat: 'I can follow without video',
    criteria: ['Soccer: a Match Tracker on a pitch.', 'Football: a Game Tracker on the field showing the ball spot and which team has the ball.'],
  },
  {
    id: 'US-0092', section: 'sports', page: 'Event page · live', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'See the stats and what happened',
    as: 'live bettor', want: 'live stats and the key moments', soThat: 'I understand the game so far',
    criteria: [
      'Stats while live (game stats for football).',
      'Soccer timeline: goals, yellow and red cards and subs, each with the minute and the player.',
      'Football scoring: touchdowns, field goals and safeties.',
    ],
  },

  // Betslip — building
  {
    id: 'US-0033', section: 'sports', page: 'Betslip · building', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Build a bet in one slip',
    as: 'sports bettor', want: 'my picks to go into one slip', soThat: 'I can place a straight, a parlay or a same-game parlay without extra steps',
    criteria: [
      'Picks go into one slip; it becomes a parlay or a same-game parlay by itself.',
      'Removing the last pick closes the slip.',
      'Open bets show a neutral Pending label.',
    ],
  },
  {
    id: 'US-0093', section: 'sports', page: 'Betslip · building', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Choose singles, a combo or a same game combo',
    as: 'sports bettor', want: 'to choose how my picks are bet', soThat: 'I take the risk I want',
    criteria: [
      'Bet type: Singles (“N separate bets”), Combo (“N legs · odds”) and Same game combo (“N games”), shown when they apply.',
      'Every pick can be a straight; 2+ legs on one game form a same game parlay; 2+ games form a parlay.',
    ],
  },
  {
    id: 'US-0094', section: 'sports', page: 'Betslip · building', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Fair odds on a same game parlay',
    as: 'sports bettor', want: 'same-game legs priced honestly', soThat: 'the odds reflect that the legs are linked',
    criteria: ['Same game parlay odds pay part of the straight product (correlated legs); the same pricing is used for SGP packs.', 'A parlay that includes same game parlays says so (“Includes N SGPs”).'],
  },
  {
    id: 'US-0095', section: 'sports', page: 'Betslip · building', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Stake each bet and see what it pays',
    as: 'sports bettor', want: 'a stake per bet and the payout', soThat: 'I know what I could win',
    criteria: ['A stake field per pick, per same game parlay and for the parlay.', 'To win under each, with “If it wins” or “If all N legs win”.', 'The button reads “Place $total”.'],
  },
  {
    id: 'US-0096', section: 'sports', page: 'Betslip · building', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Tidy my slip',
    as: 'sports bettor', want: 'to remove one pick or all of them', soThat: 'my slip has only what I want',
    criteria: ['Each pick has a remove button; Remove all clears the slip.', 'The slip keeps my picks when I move around the site and when I reload.'],
  },
  {
    id: 'US-0097', section: 'sports', page: 'Betslip · building', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Keep the slip out of the way',
    as: 'sports bettor', want: 'to minimise the slip while I keep browsing', soThat: 'it doesn’t cover the page',
    criteria: [
      'Minimize betslip; on desktop a Selection bar appears only after I minimise (never on my first bet).',
      'On phones the slip is a drawer I can drag down to close; Escape closes it on desktop.',
    ],
  },

  // Betslip — placing
  {
    id: 'US-0098', section: 'sports', page: 'Betslip · placing', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Get asked to log in, not blocked',
    as: 'visitor with a slip', want: 'to be taken to log in when I try to bet', soThat: 'I can place it straight after',
    criteria: ['Logged out, the button reads “Login to bet” and opens the login form.'],
  },
  {
    id: 'US-0099', section: 'sports', page: 'Betslip · placing', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Top up when my stake is over my balance',
    as: 'sports bettor', want: 'a way to fund the bet', soThat: 'I don’t lose my slip',
    criteria: ['Stake over the balance: the button reads “Deposit to place bet” and opens the wallet; the slip stays as it is.'],
  },
  {
    id: 'US-0100', section: 'sports', page: 'Betslip · placing', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Complete my profile for my first sports bet',
    as: 'new sports bettor', want: 'to know what’s needed before my first bet', soThat: 'I can finish it in one go',
    criteria: [
      '“Name required to bet”: first name, last name and date of birth (“Enter First Name, Last Name”, “Add your date of birth”).',
      'Or “Sports needs Level 2”: phone, full name and date of birth unlock sportsbook bets, then Confirm Level 2.',
    ],
  },
  {
    id: 'US-0101', section: 'sports', page: 'Betslip · placing', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Know my limits',
    as: 'sports bettor', want: 'clear minimum and maximum stakes', soThat: 'I don’t get a surprise rejection',
    criteria: [
      'Minimum risk is $1.00; maximum $5,000 on a straight and $1,000 on a parlay or same game parlay.',
      'A bet outside the limits stays in the slip with the reason (“Minimum risk is $1.00.”, “Max risk on this bet is $1,000.00.”); the rest place.',
    ],
  },
  {
    id: 'US-0102', section: 'sports', page: 'Betslip · placing', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Accept a price that moved',
    as: 'live bettor', want: 'to see when a live price changed before I bet', soThat: 'I never bet at a price I didn’t agree to',
    criteria: ['If a live leg re-prices before placing: “Odds changed on N selection(s).” and the button becomes “Accept odds & place”.'],
  },
  {
    id: 'US-0103', section: 'sports', page: 'Betslip · placing', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Know when a bet didn’t go through',
    as: 'sports bettor', want: 'a clear message if my bet fails', soThat: 'I know my money is safe and what to do',
    criteria: [
      'Offline: “You’re offline, so your bet wasn’t placed. Reconnect and try again.”',
      'Any other failure: “We couldn’t place your bet. Nothing was taken from your balance.” with Try again.',
      '(Simulated in the changelog scenarios; the demo itself always places.)',
    ],
  },

  // Betslip — receipt
  {
    id: 'US-0104', section: 'sports', page: 'Betslip · receipt', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'See my bet confirmed',
    as: 'sports bettor', want: 'a clear receipt', soThat: 'I know my bet is on',
    criteria: ['“Bet placed” or “Bets placed”, each ticket with its legs, stake and to win, and a link to My Bets.'],
  },
  {
    id: 'US-0105', section: 'sports', page: 'Betslip · receipt', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Bet the same picks again',
    as: 'sports bettor', want: 'to reuse my selection', soThat: 'I can re-bet without rebuilding it',
    criteria: ['Reuse selection puts the same picks back in the slip; if some bets were rejected, Back to slip returns to them.'],
  },
  {
    id: 'US-0106', section: 'sports', page: 'Betslip · receipt', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Share my bet',
    as: 'sports bettor', want: 'to share the bet I just placed', soThat: 'my friends can see it',
    criteria: ['Share opens the phone’s share sheet with “I just backed … — $stake to win $amount.” and a link.'],
  },
  {
    id: 'US-0107', section: 'sports', page: 'Betslip · receipt', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Something to play while I wait',
    as: 'sports bettor', want: 'a quick game while my bet runs', soThat: 'I stay entertained',
    criteria: ['After placing, a row of casino Originals with Play, scrolled with Previous and Next.'],
  },

  // My Bets
  {
    id: 'US-0034', section: 'sports', page: 'My Bets', status: 'live', version: 'v1', href: '/sports/my-bets?v=1',
    title: 'Track my bets',
    as: 'sports bettor', want: 'to see my open and settled bets', soThat: 'I know where I stand',
    criteria: [
      'All, Pending and Settled; totals for Bets, Staked, Potential return and Net P&L.',
      'Filters: All bets, Straights, Parlays, SGPs, and by sport.',
      'A bet opens to its legs with odds, the live score and Watch live, plus Bet ID, accepted and graded dates, risk, to win and status.',
    ],
  },
  {
    id: 'US-0108', section: 'sports', page: 'My Bets', status: 'live', version: 'v1', href: '/sports/my-bets?v=1',
    title: 'Understand how each bet ended',
    as: 'sports bettor', want: 'a clear status on every bet', soThat: 'I know what I won, lost or got back',
    criteria: ['Pending, Won (with the amount), Lost, Push, Void and Cancelled.', 'Push and void show the amount refunded; a win shows the payout.'],
  },
  {
    id: 'US-0109', section: 'sports', page: 'My Bets', status: 'live', version: 'v1', href: '/sports/my-bets?v=1',
    title: 'Jump from a bet to its game',
    as: 'sports bettor', want: 'to open the game a leg is on', soThat: 'I can watch it or check it',
    criteria: ['Live legs show Watch live; others View event.', 'A leg whose event can’t be opened says “No longer available”.'],
  },
  {
    id: 'US-0110', section: 'sports', page: 'My Bets', status: 'live', version: 'v1', href: '/sports/my-bets?v=1',
    title: 'Sensible empty and logged-out states',
    as: 'sports bettor', want: 'to be told why the list is empty', soThat: 'I know what to do',
    criteria: ['Logged out: “Login to see your bets”.', 'Nothing open: “No open bets right now.”', 'Filters too narrow: “No bets match the selected filters.”'],
  },

  // After a bet
  {
    id: 'US-0035', section: 'sports', page: 'After a bet', status: 'gap', version: 'v1', href: '/sports?v=1',
    title: 'Sports bets count towards VIP',
    as: 'sports bettor', want: 'my bets to earn rakeback and VIP progress', soThat: 'every bet matters, not just casino ones',
    today: 'A sports bet takes the stake but adds no rakeback and no VIP progress; “every bet matters” is casino-only in the demo.',
    criteria: ['A settled sports bet adds rakeback and VIP progress, with the same coins-into-the-crown moment as casino.'],
    journeys: [{ id: 'play-session' }],
  },

  // V3 · Markets
  {
    id: 'US-0111', section: 'sports', page: 'Markets · V3', status: 'idea', version: 'v3', href: '/sports?v=3',
    title: 'Browse games as prediction markets',
    as: 'bettor who thinks in chances', want: 'each outcome as a chance and a price', soThat: 'betting reads like trading',
    criteria: [
      'A Markets shelf with topic filters (Football, Soccer, Entertainment, Politics).',
      'A featured “Who wins?” card and a side list; chance is the no-margin probability, price is what a $1 share costs (in ¢).',
      'Traditional sports stay; markets are added, never a replacement.',
    ],
  },
  {
    id: 'US-0112', section: 'sports', page: 'Markets · V3', status: 'idea', version: 'v3', href: '/sports?v=3',
    title: 'See a game’s chances move',
    as: 'bettor', want: 'a chance chart and yes/no questions on the event', soThat: 'I see how the market has moved',
    criteria: ['The event page adds a chance chart and Yes/No questions above the traditional markets.'],
  },
  {
    id: 'US-0113', section: 'sports', page: 'Markets · V3', status: 'idea', version: 'v3', href: '/sports?v=3',
    title: 'Buy yes or no',
    as: 'bettor', want: 'to buy Yes or No shares', soThat: 'I back an outcome like a trade',
    criteria: ['A trade ticket (side sheet on desktop, bottom sheet on phones); a buy becomes a normal sports bet at the matching American price.'],
  },
  {
    id: 'US-0114', section: 'sports', page: 'Markets · V3', status: 'idea', version: 'v3', href: '/sports/my-bets?v=3',
    title: 'See my bets as a portfolio',
    as: 'bettor', want: 'my account value over time', soThat: 'I see how I’m doing overall',
    criteria: ['My Bets becomes Portfolio: account value over time above the usual bet list.'],
  },

  // V5 · Combos
  {
    id: 'US-0036', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'Build and place a combo',
    as: 'sports bettor', want: 'to build a combo from ready-made picks', soThat: 'I get a bigger payout with less effort',
    criteria: [
      'The combo slip lights up at 2+ legs; until then it says “Pick 1 more market to make a combo” or “Add a pick from another game to make a combo”.',
      'Under the minimum: “Minimum risk is $1.00.”; a stake over the balance: “Deposit to place bet” opens the wallet.',
    ],
    journeys: [{ id: 'combo' }],
    changes: ['DS-0001', 'DS-0002'],
  },
  {
    id: 'US-0115', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports/soccer?v=5',
    title: 'Every market type one tap away',
    as: 'sports bettor', want: 'every kind of market on a sport page', soThat: 'I go straight to the bets I like',
    criteria: [
      'Sport pages: title and sort, league tabs, and a market bar: Games, Live, Spreads, Totals, Game props, Player props, Win totals, Futures, Combos, Odds Boosts.',
      'League navigation scales to hundreds of leagues: All and the popular few as tabs, the rest in a menu.',
    ],
  },
  {
    id: 'US-0116', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'Build my own combo with a live payout',
    as: 'sports bettor', want: 'a builder that shows what my combo pays as I add legs', soThat: 'I know when to stop adding',
    criteria: [
      'A full-screen builder from the Selections bar or a Build-your-own card.',
      'A meter: how many legs, what $10 pays now and what one more leg would pay; on phones a payout bar opens the slip.',
    ],
  },
  {
    id: 'US-0117', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'Earn a combo boost',
    as: 'sports bettor', want: 'a reward for bigger combos', soThat: 'adding legs feels worth it',
    criteria: ['Legs priced at −200 or longer earn a multiplier on winnings: ×1.05, ×1.15, ×1.25, ×1.5, shown on a 12-step meter.'],
  },
  {
    id: 'US-0118', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'Get a ticket I want to keep',
    as: 'sports bettor', want: 'a receipt that looks like a ticket', soThat: 'my bet feels real',
    criteria: ['The receipt is a perforated ticket: the bet and its legs, stake and to win, and a ticket number.'],
  },
  {
    id: 'US-0119', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'Be offered my next bet',
    as: 'sports bettor who just placed a bet', want: 'related bets I might like', soThat: 'I don’t have to go looking',
    criteria: ['Closing the slip on a receipt shows a small deck of follow-ups (bigger combos and one casino card); each stays up 20s; once per bet.'],
  },
  {
    id: 'US-0120', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'See what others are betting',
    as: 'sports bettor', want: 'a live feed of bets on the page I’m on', soThat: 'I get ideas and feel the buzz',
    criteria: ['A Sports Activity feed for the page (home, sport or league): open bets I can add to my slip, graded wins to look at; it ticks about once a second, pauses on hover, with play and pause.'],
  },
  {
    id: 'US-0121', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'A tracker for every sport',
    as: 'live bettor', want: 'a tracker whatever the sport', soThat: 'I can follow any live game',
    criteria: ['A sport-specific surface (court, rink, net, table, diamond, cage, ring, pitch or pool) with the side in possession lit; phones get a Stats tab on it.'],
  },
  {
    id: 'US-0122', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'See what’s moving',
    as: 'sports bettor', want: 'the biggest movers and forecasts beside the games', soThat: 'I spot value fast',
    criteria: ['A sticky right rail: promos, top movers (biggest 24h moves) and season forecasts (team futures, with a week of movement).', 'Popular is grouped by league (“NFL · 3 of 8”); live cards show the score, the rest show chances.'],
  },
  {
    id: 'US-0037', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'Play casino while I watch sports',
    as: 'sports bettor', want: 'to open a casino game without leaving the match', soThat: 'I can play between moments',
    criteria: ['Casino games in the sports rail open in a mini player I can drag, put in theatre view or send full screen.'],
    changes: ['DS-0030'],
  },

  // ─── Rewards & VIP ───────────────────────────────────────────
  {
    id: 'US-0038', section: 'rewards', page: 'VIP progress card', status: 'live', version: 'v1', href: '/promotions?v=1',
    title: 'See my VIP progress everywhere',
    as: 'player', want: 'to see how close I am to the next VIP level', soThat: 'I know what my play is building to',
    criteria: ['A VIP Progress card (“Bronze to Silver”, a percentage, Open VIP Hub) on the homepage, casino, sports and promotions.'],
  },
  {
    id: 'US-0039', section: 'rewards', page: 'VIP Hub', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Claim my rewards in one place',
    as: 'player', want: 'all my rewards in one list', soThat: 'I never miss one',
    criteria: [
      'Ready: Daily Spin, Birthday, Rakeback once earned, Free Spins after a deposit. Not yet: Refer a Friend, Monthly Reloads. Locked until Silver: Weekly Boost, Post-Monthly Reload.',
      'Claim: confetti and sound from the button, a toast, then the balance rolls up.',
      'Reloads cool down (“3 of 3 claimed”, 10 days).',
    ],
    journeys: [{ id: 'rewards' }],
  },
  {
    id: 'US-0040', section: 'rewards', page: 'VIP Hub · Casino Rakeback', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Claim my rakeback',
    as: 'casino player', want: 'to claim the rakeback I’ve built up', soThat: 'it turns into cash',
    criteria: ['The Casino Rakeback row grows with every session.', 'Claim: the row shows “landing”, confetti and sound, a toast, then the balance rolls up after 3s.'],
    journeys: [{ id: 'rakeback' }],
  },
  {
    id: 'US-0041', section: 'rewards', page: 'Level up', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Level up to Silver',
    as: 'player', want: 'to feel it when I reach a new VIP level', soThat: 'I want to reach the next one',
    criteria: [
      'Five cash sessions take Bronze to 100%: the crown pulses and turns Silver; progress restarts at “Silver to Gold · 0%”.',
      'Weekly Boost and Post-Monthly Reload unlock; a $25 Level Up Bonus sits at the top of the VIP Hub, claimable once.',
      '0.8s later Intercom opens by itself: “Congrats, {nickname}! You just leveled up to Silver”, with the new perks and Open VIP Hub.',
    ],
    journeys: [{ id: 'vip-level-up' }],
  },
  {
    id: 'US-0042', section: 'rewards', page: 'Level up', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'A proper level-up moment',
    as: 'player who just levelled up', want: 'a celebration on screen, not only a chat message', soThat: 'the moment feels big',
    today: 'A “Congratulations” level-up modal exists in the code, but nothing opens it; Laura’s message is the only celebration.',
    criteria: ['Reaching a level opens the level-up celebration, then the VIP Hub perks.'],
    journeys: [{ id: 'vip-level-up', step: 3 }],
  },
  {
    id: 'US-0043', section: 'rewards', page: 'Daily Spin', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Spin the wheel every day',
    as: 'returning player', want: 'a daily chance to win something', soThat: 'I have a reason to come back',
    criteria: [
      'Opens after every login: “Your daily spin is ready”.',
      'Four outcomes: Mini $5, Minor (a miss), Major 10 Free Spins, Mega $100.',
      'Cash: a celebration, then the balance; Free Spins: a row with Play; a miss: “Nothing this time”.',
      'Afterwards the VIP Hub row says “Come back tomorrow”.',
    ],
    journeys: [{ id: 'daily-spin' }],
  },
  {
    id: 'US-0044', section: 'rewards', page: 'Free spins', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Don’t lose my welcome spins',
    as: 'new player with unused welcome spins', want: 'Daily Spin free spins to add to the ones I have', soThat: 'I don’t lose what I was given',
    today: 'Free Spins from the wheel replace the Free Spins row, so unused welcome spins are lost.',
    criteria: ['Spins from any source add to the spins left.'],
    journeys: [{ id: 'daily-spin' }, { id: 'free-spins' }],
  },
  {
    id: 'US-0045', section: 'rewards', page: 'VIP Hub · Free Spins', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Play my free spins',
    as: 'player with free spins', want: 'to play my spins in one tap', soThat: 'I use what I was given',
    criteria: [
      'A Free Spins row on Chicken shows the spins left; Play opens Chicken in free-spins mode (no stake, no balance check).',
      '10 spins are used per session; the row disappears at 0.',
      'Started outside the casino: closing the game lands on /casino.',
    ],
    journeys: [{ id: 'free-spins' }],
  },
  {
    id: 'US-0046', section: 'rewards', page: 'Tough run?', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'A way back after a bad run',
    as: 'player on a losing run', want: 'another game to try or a reason to deposit', soThat: 'I don’t give up',
    criteria: [
      'After 3 losses in a row: “Tough run? Try one of these next, or deposit and get 50 Free Spins.” with a grid of Originals, Deposit & Get 50 Free Spins and Maybe later.',
      'Shown once more at 20 sessions in total, then not again that login; skipped when a level-up is due.',
    ],
    journeys: [{ id: 'churn-rescue' }],
  },

  // ─── Promotions ──────────────────────────────────────────────
  {
    id: 'US-0047', section: 'promotions', page: 'Promotions', status: 'live', version: 'v1', href: '/promotions?v=1',
    title: 'See every promotion',
    as: 'player', want: 'all promotions in one place, by type', soThat: 'I find the ones for me',
    criteria: [
      'Banners: 100 Welcome Free Spins (Deposit), Instant VIP Match, Casino Rakeback, $25k Daily Race (Join Race), Cash Boosts (Claim Now).',
      'All Promotions, filtered by All, VIP Rewards, Deposit, Sports, Casino, Poker, Racebook, Esports.',
    ],
  },
  {
    id: 'US-0048', section: 'promotions', page: '$25k Daily Race', status: 'live', version: 'v1', href: '/promotions?v=1',
    title: 'Follow the Daily Race',
    as: 'player in the Daily Race', want: 'to see my place and the prize', soThat: 'I know if more play is worth it',
    criteria: ['The race card shows the countdown, my Position, Wagered and Current Prize.'],
  },
  {
    id: 'US-0049', section: 'promotions', page: 'My Bonus', status: 'live', version: 'v1', href: '/promotions/my-bonus?v=1',
    title: 'Track my bonuses',
    as: 'player with bonuses', want: 'to see each bonus and how far I am through its rollover', soThat: 'I know what I can use',
    criteria: [
      'Casino and Sports tabs; a table with Name, Code, Bonus Fund, Expiry Date, Rollover, Free Spins and an action (Pick a game or Play Now).',
      'A row opens to initial amount, remaining amount, redeemed on and notes.',
    ],
  },
  {
    id: 'US-0050', section: 'promotions', page: 'Refer-A-Friend', status: 'live', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Refer a friend and get paid',
    as: 'player', want: 'to share my link and see what it earns', soThat: 'I get commission from friends who join',
    criteria: [
      'Share to Link with Copy (turns to “Copied”), Share on X, and email (first name and email).',
      'Totals: Referrals Sent, Joined, Lifetime Commission, with Claim.',
      'A table of referrals (registered, VIP, deposited, wagered, rate, claimed, commission) with filter, sort and pages.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0051', section: 'promotions', page: 'Refer-A-Friend', status: 'gap', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'See my own referral numbers',
    as: 'new player', want: 'my own referral numbers, even when they’re zero', soThat: 'I trust what the page says',
    today: 'A brand-new player sees sample numbers (79 referrals, 10 joined, $20,000 commission); commission comes from sharing alone, before any friend joins.',
    criteria: ['A new player sees zeros and an empty state.', 'Commission comes only from friends who join and play.'],
    journeys: [{ id: 'refer-a-friend', step: 1 }],
  },
  {
    id: 'US-0052', section: 'promotions', page: 'Challenges, Raffles, Races · V2', status: 'idea', version: 'v2', href: '/promotions/challenges?v=2',
    title: 'Compete in challenges, raffles and races',
    as: 'player', want: 'more ways to compete for prizes', soThat: 'playing has goals',
    criteria: [
      'The Promotions menu adds Challenges, Raffles and Races after My Bonus.',
      'Races: Daily and Weekly tabs, a status card (Position, Wagered, Current Prize), then the leaderboard.',
      'Each promo page opens with the same hero: title, short line, countdown and the call to action.',
    ],
  },

  // ─── Poker ───────────────────────────────────────────────────
  {
    id: 'US-0053', section: 'poker', page: 'Poker', status: 'live', version: 'v1', href: '/poker?v=1',
    title: 'Start playing poker',
    as: 'poker player', want: 'to play in the browser or get the app', soThat: 'I play where I like',
    criteria: ['Play Online, or Download for iOS, Windows and Android.', 'Getting Started: five quick steps from sign-up to the first hand.'],
  },
  {
    id: 'US-0054', section: 'poker', page: 'Poker · features', status: 'live', version: 'v1', href: '/poker?v=1',
    title: 'See what makes our poker different',
    as: 'poker player', want: 'to see the table features', soThat: 'I choose to play here',
    criteria: ['Top features: All-In Cashout, Straddle, Bomb Pot discard, Heads-Up Display, Triple Threat Tournaments.'],
  },
  {
    id: 'US-0055', section: 'poker', page: 'Poker · features', status: 'gap', version: 'v1', href: '/poker?v=1',
    title: 'Real copy for every feature',
    as: 'poker player', want: 'every feature explained', soThat: 'the page looks finished',
    today: 'The Throwables feature shows placeholder (lorem ipsum) text.',
    criteria: ['Every feature has a one-line description.'],
  },

  // ─── My account ──────────────────────────────────────────────
  {
    id: 'US-0056', section: 'account', page: 'My Account', status: 'live', version: 'v1', href: '/account?v=1',
    title: 'See my account at a glance',
    as: 'player', want: 'my balance, VIP level and how I’m doing in one place', soThat: 'I understand my play',
    criteria: [
      'Withdraw and Deposit; Available Balance, Free Bet and VIP Level.',
      'Performance for a period: Net P&L, win rate, volume, sessions, with a chart and my rank against the top 10.',
      'My Trends: games I win most, lose most and play most; Biggest wins.',
    ],
  },
  {
    id: 'US-0057', section: 'account', page: 'Bet History', status: 'live', version: 'v1', href: '/account/bet-history?v=1',
    title: 'Check my bet history',
    as: 'player', want: 'to see my results day by day and bet by bet', soThat: 'I can check what happened',
    criteria: [
      'This Week / Last Week daily figures with a Total Result (sports, live betting, racebook, esports and casino).',
      'Filters (Last 30 days); a table of Date, Description, Type, Risk, To Win and Status.',
      'A bet opens to its comment, Bet ID, accepted and graded dates, with Print.',
    ],
  },
  {
    id: 'US-0058', section: 'account', page: 'Transactions', status: 'live', version: 'v1', href: '/account/transactions?v=1',
    title: 'See every transaction',
    as: 'player', want: 'every wager debit and credit listed', soThat: 'I can reconcile my balance',
    criteria: ['ID, Date, Type, Product (Casino, SportsBook), Description and Amount; a row opens to its dates, with Print.'],
  },
  {
    id: 'US-0123', section: 'account', page: 'Bet History', status: 'live', version: 'v1', href: '/account/bet-history?v=1',
    title: 'Filter my bet history',
    as: 'player', want: 'to narrow my history to what I’m looking for', soThat: 'I find a bet quickly',
    criteria: ['Sort & Filters: a status, a date range (presets or Custom from and to) and the wager type.', 'Desktop opens it from the right, phones from the bottom.', 'Rows per page.'],
  },
  {
    id: 'US-0059', section: 'account', page: 'Payments', status: 'live', version: 'v1', href: '/account/payments?v=1',
    title: 'Track my deposits and withdrawals',
    as: 'player', want: 'every deposit and withdrawal with its status', soThat: 'I know my money arrived',
    criteria: ['Trace ID, Date, Type, Method (crypto or card), Descriptor and Total; a row opens to currency, amount, fee and status.'],
  },
  {
    id: 'US-0060', section: 'account', page: 'Security Central', status: 'live', version: 'v1', href: '/account/security?v=1',
    title: 'Keep my account secure',
    as: 'player', want: 'the security settings in one place', soThat: 'my account and money are safe',
    criteria: ['Security Recommendations, Trusted Devices, Change Password, and 2-Factor Authentication with Enable 2FA.'],
  },
  {
    id: 'US-0061', section: 'account', page: 'Profile Settings', status: 'live', version: 'v1', href: '/account/settings?v=1',
    title: 'See my personal details',
    as: 'player', want: 'to check the details on my account', soThat: 'I know they’re right',
    criteria: ['Personal details: name, email and mobile (masked), country, state, address, city and zip; view only.'],
  },

  // ─── Messages & support ──────────────────────────────────────
  {
    id: 'US-0062', section: 'messages', page: 'Intercom', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Hear from Laura at the right moments',
    as: 'player', want: 'messages in chat when something matters', soThat: 'I know what to do next',
    criteria: [
      'After joining without depositing: Laura’s welcome with Deposit now.',
      'After a level-up: Intercom opens by itself with the congratulations and the new perks.',
      'Intercom never opens on its own just because I landed.',
    ],
    journeys: [{ id: 'welcome-bonus', step: 2 }, { id: 'vip-level-up', step: 3 }],
  },
  {
    id: 'US-0063', section: 'messages', page: 'Notifications', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Be told my daily spin is ready',
    as: 'returning player', want: 'a notification when my daily spin is ready', soThat: 'I don’t miss it',
    criteria: ['“Daily Spin available!” in notifications; marked read once I’ve spun.'],
    journeys: [{ id: 'first-week', step: 5 }, { id: 'daily-spin', step: 4 }],
  },
  {
    id: 'US-0064', section: 'messages', page: 'Email, SMS, push', status: 'gap', version: 'v1', href: '/journeys/first-week',
    title: 'Hear from us when I’m away',
    as: 'player who hasn’t come back', want: 'a reason to return', soThat: 'I don’t drift away in my first week',
    today: 'No email, push or SMS; no day-3 or day-7 offer; nothing fires on a timer. Every retention touch needs the player to come back first.',
    criteria: ['The first 7 days have a schedule of messages by channel, with their copy (see the comms on each journey step).'],
    journeys: [{ id: 'first-week', step: 6 }],
  },

  // ─── Navigation ──────────────────────────────────────────────
  {
    id: 'US-0065', section: 'navigation', page: 'Header', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Move between products',
    as: 'player', want: 'to switch between casino, sports, poker and promotions', soThat: 'I can play what I feel like',
    criteria: ['Header: Casino, Sports, Poker, Promotions and Other; my balance with the wallet; the VIP crown; my account.'],
  },
  {
    id: 'US-0066', section: 'navigation', page: 'Phone', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Get around easily on my phone',
    as: 'player on a phone', want: 'navigation made for touch', soThat: 'the site is easy one-handed',
    criteria: ['A bottom dock on phones.', 'Rows of games and cards swipe; no edge arrows on touch.'],
  },
]

export const storyById = (id: string) => STORIES.find((s) => s.id.toLowerCase() === id.toLowerCase())
export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id)
export const storiesIn = (section: StorySection | 'all') => (section === 'all' ? STORIES : STORIES.filter((s) => s.section === section))

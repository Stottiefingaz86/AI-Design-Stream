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
  { id: 'casino', label: 'Casino', blurb: 'Lobby, game pages, demo play, the launcher, search', href: '/casino?v=1' },
  { id: 'sports', label: 'Sports', blurb: 'Sports home, events, the betslip, My Bets', href: '/sports?v=1' },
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
  {
    id: 'US-0020', section: 'casino', page: 'Casino lobby', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Browse the casino lobby',
    as: 'player', want: 'to browse the casino by what’s popular and by type', soThat: 'I find a game quickly',
    criteria: [
      'Game of the Week at the top, then Live Wins, Originals and the game rows.',
      'Tabs: Lobby, Slots, Live, Bonus Buy, Originals and more, plus search and favourites.',
      'Category pages: Slots, Live, Table Games, Video Poker, Specialty, Virtual Sports; and a page per provider.',
    ],
    journeys: [{ id: 'launch-game', step: 1 }],
  },
  {
    id: 'US-0021', section: 'casino', page: 'Game page (logged out)', status: 'live', version: 'v1', href: '/casino/games/plinko?v=1',
    title: 'Read about a game before I join',
    as: 'visitor', want: 'to read about a game before I sign up', soThat: 'I know if I’ll like it',
    criteria: [
      'Logged out, a tile opens the game’s own page: art, how to play, RTP and the key facts.',
      'Actions: Play for Real (opens onboarding) and Demo Play.',
    ],
    journeys: [{ id: 'launch-game', step: 2 }],
  },
  {
    id: 'US-0022', section: 'casino', page: 'Game launcher · demo', status: 'live', version: 'v1', href: '/casino/games/plinko?v=1',
    title: 'Try a game with fun money',
    as: 'visitor', want: 'to try a game without an account', soThat: 'I can play before I commit',
    criteria: ['Demo Play opens the launcher with fun money and a Demo pill.', 'No jackpot opt-in and no favourite; nothing settles on close.'],
    journeys: [{ id: 'launch-game', step: 3 }],
  },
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
    id: 'US-0024', section: 'casino', page: 'Game tile at $0', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Go to the wallet when I’m out of money',
    as: 'player with $0', want: 'a game tap to take me to the wallet', soThat: 'I can top up instead of hitting a dead end',
    criteria: ['Balance at $0: tapping a game opens the wallet, not the game (V1–V3; V5 opens the game).', 'Free-spins Play still launches.'],
    journeys: [{ id: 'launch-game', step: 4 }],
  },
  {
    id: 'US-0025', section: 'casino', page: 'Casino search', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Find a game by name',
    as: 'player', want: 'to search for a game by name', soThat: 'I get to it without scrolling',
    criteria: [
      'Search answers from one letter, 24 results at a time with Load more.',
      'It waits for a pause in typing, cancels requests it no longer needs and remembers recent queries.',
      'No match: “No games found”, “Did you mean …?” for a typo, popular searches and popular games.',
    ],
    changes: ['DS-0023', 'DS-0029'],
  },
  {
    id: 'US-0026', section: 'casino', page: 'Game tiles', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Keep my favourite games',
    as: 'player', want: 'to save games I like', soThat: 'I can find them again',
    criteria: ['Each tile has a heart to add or remove the game from favourites (desktop).', 'Favourites sit next to search in the casino bar.'],
  },
  {
    id: 'US-0027', section: 'casino', page: 'Live casino tiles', status: 'live', version: 'v1', href: '/casino/live?v=1',
    title: 'Pick a live table at a glance',
    as: 'live casino player', want: 'to see a table’s state before I join', soThat: 'I pick the right table',
    criteria: ['Live tiles show the table name, recent results (roulette, baccarat) or seats taken (blackjack, poker), and the bet range.'],
  },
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
  {
    id: 'US-0030', section: 'casino', page: 'Casino tiles · V5', status: 'idea', version: 'v5', href: '/casino?v=5',
    title: 'Play several games at once',
    as: 'casino player', want: 'to pull games out into small players', soThat: 'I can play a few side by side and keep browsing',
    criteria: [
      'Hovering a tile shows a pull-out button (bottom right); no play button.',
      'It opens the game in a mini player that flies out of the tile; up to 4 at once on desktop, 1 on phones.',
      'The same game again comes to the front; closing one keeps the others in place.',
    ],
    changes: ['DS-0030'],
  },

  // ─── Sports ──────────────────────────────────────────────────
  {
    id: 'US-0031', section: 'sports', page: 'Sports home', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'See what’s on now',
    as: 'sports bettor', want: 'to see live and upcoming games with their odds', soThat: 'I can bet on what’s happening',
    criteria: [
      'Sport tabs: Soccer, Football, Basketball, Tennis, Baseball, Hockey, MMA.',
      'Popular: live and upcoming games with the score, the clock and each outcome’s chance (e.g. home, draw, away).',
    ],
  },
  {
    id: 'US-0032', section: 'sports', page: 'Event page', status: 'live', version: 'v1', href: '/sports/soccer?v=1',
    title: 'Follow a match and its markets',
    as: 'sports bettor', want: 'one page with the match and all its markets', soThat: 'I can watch and bet in one place',
    criteria: [
      'Markets on the left; on desktop a sticky rail with the live stream or match tracker and stats.',
      'On phones the media sits above the market tabs.',
      'Spread and total markets open an alternate-line picker.',
    ],
  },
  {
    id: 'US-0033', section: 'sports', page: 'Betslip', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Build a bet in one slip',
    as: 'sports bettor', want: 'my picks to go into one slip', soThat: 'I can place a straight, a parlay or a same-game parlay without extra steps',
    criteria: [
      'Picks go into one slip; it becomes a parlay or a same-game parlay by itself.',
      'Removing the last pick closes the slip.',
      'Open bets show a neutral Pending label.',
    ],
  },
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
    id: 'US-0035', section: 'sports', page: 'After a bet', status: 'gap', version: 'v1', href: '/sports?v=1',
    title: 'Sports bets count towards VIP',
    as: 'sports bettor', want: 'my bets to earn rakeback and VIP progress', soThat: 'every bet matters, not just casino ones',
    today: 'A sports bet takes the stake but adds no rakeback and no VIP progress; “every bet matters” is casino-only in the demo.',
    criteria: ['A settled sports bet adds rakeback and VIP progress, with the same coins-into-the-crown moment as casino.'],
    journeys: [{ id: 'play-session' }],
  },
  {
    id: 'US-0036', section: 'sports', page: 'Combos · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
    title: 'Build and place a combo',
    as: 'sports bettor', want: 'to build a combo from ready-made picks', soThat: 'I get a bigger payout with less effort',
    criteria: [
      'The combo slip lights up at 2+ legs.',
      'Under the minimum: “Minimum risk is $1.00.”; a stake over the balance: “Deposit to place bet” opens the wallet.',
    ],
    journeys: [{ id: 'combo' }],
    changes: ['DS-0001', 'DS-0002'],
  },
  {
    id: 'US-0037', section: 'sports', page: 'Sports rail · V5', status: 'idea', version: 'v5', href: '/sports?v=5',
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

import type { SiteVersionId } from '@/lib/lumen/site-versions-list'

/**
 * Journey maps (/journeys) — the demo's flows step by step, read from the code (not invented): what the player sees,
 * what they do, the fields and their rules, what the system does, the elements on screen and what can go
 * wrong. Each step links to its elements in the library; each journey plays in the demo frame.
 *
 * Adding or changing a flow? Update its journey here in the same change (and its DS entry).
 * Element ids point at the demo library (/changelog/<element id>).
 */

export type JourneyField = { name: string; rule: string; required: boolean }

export type JourneyStep = {
  title: string
  /** Where it happens on screen. */
  screen: string
  /** What the player does. */
  user: string[]
  /** What the site does. */
  system: string[]
  fields?: JourneyField[]
  /** Library element ids on screen at this step. */
  elements?: string[]
  /** Edge cases, errors and drop-off risks. */
  watch?: string[]
  /** How long the step takes in the demo, when it's timed. */
  timing?: string
}

/** Where a journey sits in a player's life — the columns of the lifecycle map. */
export type JourneyStage = 'Arrive' | 'Join' | 'Fund' | 'Play' | 'Keep'
export const STAGES: { id: JourneyStage; hint: string }[] = [
  { id: 'Arrive', hint: 'First visit, no account' },
  { id: 'Join', hint: 'Get an account, get back in' },
  { id: 'Fund', hint: 'Put money in' },
  { id: 'Play', hint: 'Play and bet' },
  { id: 'Keep', hint: 'Rewards and rescue' },
]

/**
 * Live steps — the journey page drives the real demo (in a phone-size frame) to each step: tap a button by
 * its text or label, fill an input by its label, tick the checkbox, tap a game tile, wait for text.
 * `{rand}` in a value becomes a fresh token (new email each run).
 */
export type LiveAction =
  | { tap: string }
  | { fill: string; value: string }
  | { check: true }
  /** Tap a game tile — the first on screen, or the last (e.g. inside a modal). */
  | { tile: true | 'last' }
  /** Scroll a section into view by its data-name or aria-label. */
  | { show: string }
  /** Hide the phone behind a cover with this text (e.g. a sign-up the step isn't about); false lifts it. */
  | { cover: string | false }
  /**
   * The moment of the step: the hidden phone gets everything before this ready, and plays the rest when you
   * scroll to the step — so the animation happens in front of you, not off-screen.
   */
  | { moment: true }
  | { wait: number }
  | { until: string; timeout?: number }
  | { open: string }

export type JourneyLive = {
  /** Demo page the run starts on. */
  start: string
  /** Start logged out (default) or keep whatever the demo has. */
  loggedOut?: boolean
  /**
   * A shared starting player (see LIVE_BASES) — the journeys platform prepares these in the background as soon
   * as it opens, so a journey that uses one starts at once.
   */
  base?: LiveBase
  /**
   * Getting this journey's player ready after the base (open a game, play a session…) — runs behind the
   * phone's cover, so the phone opens straight on the journey.
   */
  setup?: { text: string; actions: LiveAction[] }
  /** Actions that reach each step from the one before; null = no live view for that step yet. */
  steps: (LiveAction[] | null)[]
}

export type Journey = {
  /** sign-up … — also its URL: /journeys/sign-up */
  id: string
  version: SiteVersionId
  stage: JourneyStage
  title: string
  goal: string
  /** Ways in. */
  entry: string[]
  steps: JourneyStep[]
  outcome: string
  /** Demo page to play it from. */
  start: string
  /** Journeys that usually follow. */
  next?: string[]
  /** Files this map was read from. */
  source: string[]
  /** Drives the real demo to each step. */
  live?: JourneyLive
}

// ─── Live action sequences (the real demo's labels) ─────────────

const JOIN_OPEN: LiveAction[] = [{ tap: '^Join$' }, { until: 'Referral Code' }]
const JOIN_FILL: LiveAction[] = [
  { fill: 'Email', value: 'journey.{rand}@example.com' },
  { fill: 'Password', value: 'Journey#2026' },
  { check: true },
  { wait: 1400 },
  { tap: '^Next$' },
  { until: 'Verify your account' },
]
const VERIFY_FILL: LiveAction[] = [
  { fill: 'Nickname', value: 'journey{rand}' },
  { fill: 'Digit 1', value: '1' },
  { fill: 'Digit 2', value: '2' },
  { fill: 'Digit 3', value: '3' },
  { fill: 'Digit 4', value: '4' },
  { fill: 'Digit 5', value: '5' },
  { wait: 900 },
  { tap: '^Complete$' },
  { until: 'Your account is ready' },
]
/** The wallet slides in — let it settle, or a Close tapped too early is ignored. */
const TO_WALLET: LiveAction[] = [{ tap: "^Let's Go$" }, { until: 'Crypto' }, { wait: 800 }]
const SIGN_UP_TO_WALLET: LiveAction[] = [...JOIN_OPEN, ...JOIN_FILL, ...VERIFY_FILL, ...TO_WALLET]
const PICK_BTC: LiveAction[] = [{ tap: '^Bitcoin \\(BTC\\)$' }, { until: 'Copy' }]
const SEND_BTC: LiveAction[] = [{ tap: 'Copy deposit address' }, { until: 'confirm' }]
const CREDITED: LiveAction[] = [{ until: 'Deposit confirmed', timeout: 15000 }]
const LOG_IN: LiveAction[] = [
  { tap: '^Login$' },
  { fill: 'Email or Customer ID', value: 'journey.demo@example.com' },
  { fill: 'Password', value: 'Journey#2026' },
  { wait: 400 },
]
const LOG_IN_SUBMIT: LiveAction[] = [{ tap: '^(Log in|Login)$' }, { until: 'Spin now', timeout: 10000 }]
/** One cash session: open a tile, play a beat, close. */
const PLAY_ONCE: LiveAction[] = [{ tile: true }, { until: 'Close game', timeout: 6000 }, { wait: 900 }, { tap: 'Close game' }, { wait: 1900 }]
/** Open a game and leave it open. */
const OPEN_GAME: LiveAction[] = [{ tile: true }, { until: 'Close game', timeout: 6000 }]
const READY_FUNDED = 'Getting a player with $50 ready…'
const READY_LOGGED_IN = 'Logging a player in…'
/** Sign up and make the $50 first deposit, back on the page with the wallet closed. */
const FUNDED: LiveAction[] = [
  { cover: 'Signing a player up…' },
  ...SIGN_UP_TO_WALLET,
  { cover: 'Depositing $50 — the demo’s crypto takes 8s to confirm…' },
  ...PICK_BTC,
  ...SEND_BTC,
  ...CREDITED,
  { tap: '^Close cashier$' },
  { wait: 700 },
]

/**
 * The first 7 days — the core focus: journeys in the order a new player meets them, from the first visit to
 * coming back. `gap` names what the demo doesn't do at that point.
 */
/** Shared starting players. Preparing one is the slow part (sign up + the demo's 8s crypto deposit). */
export type LiveBase = 'funded' | 'logged-in'
export const LIVE_BASES: Record<LiveBase, { start: string; text: string; actions: LiveAction[] }> = {
  funded: { start: '/?v=1', text: READY_FUNDED, actions: FUNDED },
  'logged-in': { start: '/?v=1', text: READY_LOGGED_IN, actions: [...LOG_IN, ...LOG_IN_SUBMIT] },
}

export const FIRST_WEEK: { id: string; title: string; hint: string; journeys: string[]; gap?: { text: string; journey: string } }[] = [
  { id: 'arrive', title: 'Day 0 · Arrive', hint: 'First visit, logged out', journeys: ['first-visit'] },
  { id: 'join', title: 'Day 0 · Join', hint: 'An account, and the offer', journeys: ['sign-up', 'sign-up-social', 'welcome-bonus'] },
  { id: 'ftd', title: 'Day 0 · First deposit', hint: '$50 in, 100 Free Spins', journeys: ['first-deposit', 'free-spins'] },
  { id: 'play', title: 'First sessions', hint: 'Games, rakeback, Silver', journeys: ['launch-game', 'play-session', 'rakeback', 'vip-level-up'] },
  { id: 'badly', title: 'When it goes badly', hint: 'Rescue and the second deposit', journeys: ['churn-rescue', 'low-balance', 'second-deposit'] },
  {
    id: 'back',
    title: 'Days 1–7 · Coming back',
    hint: 'Back in, rewards, friends',
    journeys: ['log-in', 'daily-spin', 'rewards', 'refer-a-friend'],
    gap: { text: 'Away on days 2–7: nothing reaches the player — no email, push or SMS, no day-3 or day-7 offer.', journey: 'first-week' },
  },
]

export const JOURNEYS: Journey[] = [
  // ─── V1 · Arrive ──────────────────────────────────────────────
  {
    id: 'first-visit',
    version: 'v1',
    stage: 'Arrive',
    title: 'First visit: the homepage',
    goal: 'A first-time visitor lands logged out — everything they see before they join.',
    entry: ['Typing the address or a search result', 'Any link to the homepage'],
    steps: [
      {
        title: 'Arrives',
        screen: 'Logo loader → Home',
        user: ['Opens the site'],
        system: ['The BetOnline logo plays at least two loops before the page shows', 'Hero: “Built for winners. Your next great moment starts here.” with Register and Log in'],
        timing: 'At least 4.8s of logo',
        watch: ['Every first visit waits at least 4.8s behind the logo, even when the page is already ready'],
      },
      {
        title: 'Reads the offers',
        screen: 'Home · offer cards',
        user: ['Swipes the offer cards'],
        system: [
          'Why us: crypto deposits, VIP rewards, high limits, fast payouts, safe & secure',
          'Cards: 100 Welcome Free Spins · Instant VIP Match · Casino Rakeback · $25k Daily Race · Cash Boosts',
        ],
        watch: ['The homepage offers 100 Free Spins; the welcome screen after joining also promises $250 in Free Sports Bets'],
      },
      {
        title: 'Browses games and sports',
        screen: 'Home · Live Wins, Originals, Top 10',
        user: ['Scrolls', 'Can open a game page without an account'],
        system: ['Live Wins, Top Markets, Originals, Trending Sports, Top 10 Games this week, Providers, Jackpots, Live Casino'],
        elements: ['v1-mol-game-tile'],
      },
      {
        title: 'Taps Join',
        screen: 'Join form',
        user: ['Taps Join in the header or Register in the hero'],
        system: ['The join form opens over the page'],
        elements: ['v1-auth'],
      },
    ],
    outcome: 'On the join form — or gone.',
    start: '/?v=1',
    next: ['sign-up', 'sign-up-social', 'launch-game'],
    source: ['app/layout.tsx (#site-boot-loader)', 'components/site/site-arrival-loader.tsx', 'components/lumen/homepage-lobby-page.tsx'],
    live: {
      start: '/?v=1',
      steps: [[], [{ show: 'banner-row' }, { wait: 300 }], [{ show: 'live-wins' }, { wait: 300 }], [{ show: 'homepage_content' }, ...JOIN_OPEN]],
    },
  },

  // ─── V1 · Join ────────────────────────────────────────────────
  {
    id: 'sign-up',
    version: 'v1',
    stage: 'Join',
    title: 'Sign up',
    goal: 'A new player creates an account and lands in the wallet ready to deposit.',
    entry: ['Join in the header', 'Join on a logged-out game page'],
    steps: [
      {
        title: 'Join form',
        screen: 'Auth modal · Join tab',
        user: ['Types an email', 'Sets a password', 'Ticks 18+ and the terms', 'Optionally opens Referral Code'],
        system: [
          'Checks the email live as it’s typed (spinner → tick or cross)',
          'Shows the password rules still missing while the field is focused',
          'Create account shows a spinner while the account is made',
        ],
        fields: [
          { name: 'Email', rule: 'Valid format, not already registered (checked live)', required: true },
          { name: 'Password', rule: '8+ characters, upper, lower, number, special character', required: true },
          { name: '18+ and terms', rule: 'Must be ticked', required: true },
          { name: 'Referral code', rule: 'Collapsed by default', required: false },
        ],
        elements: ['v1-auth'],
        watch: ['“Email is already registered”', '“Password does not meet all requirements”', '“Confirm you are 18+ and agree to the terms”'],
      },
      {
        title: 'Verify',
        screen: 'Auth modal · Verify your account',
        user: ['Enters the 5-digit code', 'Picks a nickname', 'Optionally adds a mobile number for the code by SMS'],
        system: ['Checks the nickname live', 'SMS send shows a spinner, then the code hint', 'Resend code is available'],
        fields: [
          { name: 'Code', rule: '5 digits (demo: 12345 or any 5 digits)', required: true },
          { name: 'Nickname', rule: '3–20 characters; letters, numbers, underscore; no spaces', required: true },
          { name: 'Mobile number', rule: '7+ digits, with country code', required: false },
        ],
        elements: ['v1-auth'],
        watch: ['Closing here doesn’t create the account', '“Enter the 5-digit code”', '“Enter a valid mobile number”'],
      },
      {
        title: 'You’re in',
        screen: 'Auth modal · welcome',
        user: ['Reads the welcome and the offer', 'Taps the button or X to carry on'],
        system: [
          'Confetti burst',
          '“Built for Winners. Welcome, {nickname}! Your account is ready.”',
          'Welcome offer: “$250 in Free Sports Bets + 100 Free Spins”',
          'Activation link sent to the email',
        ],
        elements: ['v1-auth', 'v1-claim-confetti'],
      },
      {
        title: 'Wallet opens',
        screen: 'Cashier · Deposit',
        user: ['Chooses Crypto, Credit Card or Others', 'Or closes the wallet'],
        system: [
          'Account created: balance $0, VIP Bronze at 0%, rewards reset',
          'Welcome offer card in the wallet (dismissable)',
          'No Daily Spin — that’s for returning players',
        ],
        elements: ['v1-cashier'],
        watch: ['Closing the wallet with $0 arms Laura’s welcome in Intercom (“Deposit now”)'],
      },
    ],
    outcome: 'Logged in with an empty wallet and the welcome offer in view.',
    start: '/?v=1',
    next: ['welcome-bonus', 'first-deposit'],
    source: ['components/site/auth-modal.tsx', 'components/site/shell-context.tsx (completeJoin)', 'lib/lumen/join-journeys.ts'],
    live: { start: '/?v=1', steps: [JOIN_OPEN, JOIN_FILL, VERIFY_FILL, TO_WALLET] },
  },
  {
    id: 'sign-up-social',
    version: 'v1',
    stage: 'Join',
    title: 'Sign up with socials',
    goal: 'A new player signs up with Google, Telegram or Kick instead of filling in the form.',
    entry: ['Join → Or sign up with → Other sign up options'],
    steps: [
      {
        title: 'Pick a provider',
        screen: 'Auth modal · Join tab · Other sign up options',
        user: ['Opens Other sign up options', 'Picks Google, Telegram or Kick'],
        system: ['No email, password or terms to fill in', 'A spinner while the provider answers (demo: always succeeds)'],
        elements: ['v1-auth'],
      },
      {
        title: 'Verify',
        screen: 'Auth modal · Verify your account',
        user: ['Enters the 5-digit code', 'Checks the nickname'],
        system: [
          'Code “sent” to the provider’s email (demo: player@gmail.com, tg.player@telegram.demo, player@kick.demo)',
          'Nickname filled in from the provider’s name, e.g. “Google Player”',
        ],
        fields: [
          { name: 'Code', rule: '5 digits', required: true },
          { name: 'Nickname', rule: 'Pre-filled; 3–20 characters, no spaces', required: true },
          { name: 'Mobile number', rule: '7+ digits, with country code', required: false },
        ],
        elements: ['v1-auth'],
        watch: ['The pre-filled nickname has a space (“Google Player”), so Complete stays disabled with no message — the player is stuck until they edit it'],
      },
      {
        title: 'You’re in',
        screen: 'Auth modal · welcome',
        user: ['Taps Let’s Go'],
        system: ['Confetti; the welcome offer; activation link sent to the provider’s email'],
        elements: ['v1-auth', 'v1-claim-confetti'],
      },
      {
        title: 'Wallet opens',
        screen: 'Cashier · Deposit',
        user: ['Chooses a deposit method, or closes the wallet'],
        system: ['Same as the email sign-up from here'],
        elements: ['v1-cashier'],
      },
    ],
    outcome: 'Logged in with an empty wallet — once the nickname is fixed.',
    start: '/?v=1',
    next: ['welcome-bonus', 'first-deposit'],
    source: ['components/site/auth-modal.tsx (SocialSignUpOptions, goToJoinVerify, validateNickname)'],
    live: {
      start: '/?v=1',
      steps: [
        [...JOIN_OPEN, { tap: 'Other sign up options' }, { until: 'Telegram' }],
        [
          { tap: '^Google$' },
          { until: 'Verify your account' },
          { fill: 'Digit 1', value: '1' },
          { fill: 'Digit 2', value: '2' },
          { fill: 'Digit 3', value: '3' },
          { fill: 'Digit 4', value: '4' },
          { fill: 'Digit 5', value: '5' },
          { wait: 600 },
        ],
        [{ fill: 'Nickname', value: 'google{rand}' }, { wait: 700 }, { tap: '^Complete$' }, { until: 'Your account is ready' }],
        TO_WALLET,
      ],
    },
  },
  {
    id: 'log-in',
    version: 'v1',
    stage: 'Join',
    title: 'Log in',
    goal: 'A returning player gets back in and is offered the Daily Spin.',
    entry: ['Login in the header', 'Favouriting a game while logged out'],
    steps: [
      {
        title: 'Login form',
        screen: 'Auth modal · Login tab',
        user: ['Enters email or Customer ID and password'],
        system: ['Log in enables once both are filled'],
        fields: [
          { name: 'Email or Customer ID', rule: 'Not empty', required: true },
          { name: 'Password', rule: '6+ characters', required: true },
        ],
        elements: ['v1-auth'],
      },
      {
        title: 'Daily Spin',
        screen: 'Daily Spin modal',
        user: ['Spins, or closes it'],
        system: ['Opens straight after login', 'Never the welcome or the wallet for a returning player'],
        elements: ['v1-daily-spin'],
      },
    ],
    outcome: 'Logged in, with today’s spin offered.',
    start: '/?v=1',
    next: ['daily-spin'],
    source: ['components/site/auth-modal.tsx', 'components/site/shell-context.tsx (completeLogin)'],
    live: { start: '/?v=1', steps: [LOG_IN, LOG_IN_SUBMIT] },
  },

  // ─── V1 · Fund ────────────────────────────────────────────────
  {
    id: 'welcome-bonus',
    version: 'v1',
    stage: 'Fund',
    title: 'Welcome bonus',
    goal: 'Turn a new, empty account into a first deposit with the welcome offer.',
    entry: ['The welcome screen after sign up', 'The wallet that opens next', 'Laura in Intercom'],
    steps: [
      {
        title: 'See the offer',
        screen: 'Welcome screen · wallet offer card',
        user: ['Reads the offer', 'Can dismiss the card in the wallet'],
        system: ['“$250 in Free Sports Bets + 100 Free Spins” on the welcome screen and as a card in the wallet'],
        elements: ['v1-auth', 'v1-cashier'],
        watch: ['The deposit credits the 100 Free Spins only — the $250 in free sports bets is never given in the demo'],
      },
      {
        title: 'Leaves without depositing',
        screen: 'Intercom · Laura',
        user: ['Closes the wallet with $0', 'Taps Deposit now on Laura’s card'],
        system: ['Laura’s welcome alert in Intercom, using the nickname', 'Deposit now reopens the wallet'],
        elements: ['v1-cashier'],
        watch: ['Not shown once a deposit is on its way or credited'],
      },
      {
        title: 'Bonus lands',
        screen: 'Toast · VIP Hub',
        user: ['Deposits'],
        system: ['On credit: 100 Free Spins on Chicken added to VIP rewards', 'The offer card goes; Laura’s pitch is cancelled'],
        elements: ['v1-claim-toast', 'v1-vip-hub'],
      },
    ],
    outcome: 'A funded account with 100 welcome Free Spins.',
    start: '/?v=1',
    next: ['first-deposit', 'free-spins'],
    source: ['components/site/auth-modal.tsx (JoinWelcomePanel)', 'components/site/cashier-sheet.tsx', 'components/site/intercom-fab.tsx', 'lib/lumen/vip-hub.ts (WELCOME_FREE_SPINS)'],
    live: {
      start: '/?v=1',
      steps: [
        [...JOIN_OPEN, ...JOIN_FILL, ...VERIFY_FILL],
        [...TO_WALLET, { moment: true }, { tap: '^Close cashier$' }, { until: 'Welcome message', timeout: 6000 }],
        [{ tap: '^Deposit now$' }, { until: 'Crypto' }, { wait: 600 }, ...PICK_BTC, ...SEND_BTC, ...CREDITED],
      ],
    },
  },
  {
    id: 'first-deposit',
    version: 'v1',
    stage: 'Fund',
    title: 'First deposit',
    goal: 'A new player funds the account.',
    entry: ['Wallet opens after sign up', 'Laura’s “Deposit now”', 'Balance in the header'],
    steps: [
      {
        title: 'Pick a method',
        screen: 'Cashier · Deposit',
        user: ['Chooses Crypto, Credit Card or Others'],
        system: ['Crypto lists the coins (Bitcoin, Ethereum, Litecoin, USD Coin, Tether…)', 'Welcome offer card at the bottom'],
        elements: ['v1-cashier'],
        watch: [
          'Credit Card asks for billing details first: first name, last name, address, city, state, zip, mobile',
          'Card deposits are $25 to $500',
        ],
      },
      {
        title: 'Crypto address',
        screen: 'Cashier · Bitcoin',
        user: ['Picks Bitcoin', 'Copies the address'],
        system: ['QR code, the address with a copy button, the network, and a USD converter'],
        elements: ['v1-cashier'],
      },
      {
        title: 'Send and wait',
        screen: 'Cashier · deposit tracker',
        user: ['Copies the address and sends (crypto) or taps Deposit (card)', 'Can close the wallet'],
        system: ['Waiting → detected → confirming 0/2 → 1/2 → confirmed 2/2', 'With the wallet closed, a balance toast mirrors the progress'],
        timing: '2s · 3.5s · 5.5s · 8s',
        elements: ['v1-cashier', 'v1-claim-toast'],
        watch: ['The progress toast can’t be dismissed until it lands'],
      },
      {
        title: 'Credited',
        screen: 'Toast · header balance · VIP',
        user: ['Sees the credit and the free spins'],
        system: ['Deposit toast with the free spins', 'Balance rolls up by the amount (crypto demo: $50)', 'VIP crown pulses'],
        elements: ['v1-claim-toast', 'v1-rewards-crown'],
      },
    ],
    outcome: 'Money in the account, ready to play.',
    start: '/?v=1',
    next: ['launch-game', 'free-spins'],
    source: ['components/site/cashier-sheet.tsx', 'components/site/shell-context.tsx (startDepositTracking, completeDepositCredit)'],
    live: { start: '/?v=1', steps: [SIGN_UP_TO_WALLET, PICK_BTC, SEND_BTC, CREDITED] },
  },

  {
    id: 'second-deposit',
    version: 'v1',
    stage: 'Fund',
    title: 'Second deposit + 50 Free Spins',
    goal: 'Bring a first depositor back to deposit again, with 50 Free Spins on the next deposit when the run goes badly.',
    entry: ['“Tough run?” after 3 losses in a row', 'The “Balance running low” toast (under $10)', 'A game tapped at $0 (no offer)'],
    steps: [
      {
        title: 'First deposit spent',
        screen: 'Lobby · header balance',
        user: ['Plays cash sessions'],
        system: ['The first deposit is $50 in the demo; every cash session takes $10', 'Free-spins sessions don’t touch the balance or count as losses'],
        elements: ['v1-mol-game-tile'],
      },
      {
        title: 'The offer: “Tough run?”',
        screen: 'Modal',
        user: ['Closes a 3rd session in a row'],
        system: ['“Tough run? Try one of these next, or deposit and get 50 Free Spins.” — a grid of Originals, Deposit & Get 50 Free Spins, Maybe later'],
        timing: '0.9s after the 3rd close',
        watch: ['For a $50 depositor this is the only second-deposit offer they’ll see — see the last step'],
      },
      {
        title: 'Takes it',
        screen: 'Wallet',
        user: ['Taps Deposit & Get 50 Free Spins', 'Taps Crypto to start a new deposit'],
        system: ['The wallet opens with the offer armed'],
        elements: ['v1-cashier'],
        watch: [
          'Blocker: the wallet reopens on the first deposit’s “Deposit confirmed · $50.00”, and picking any coin shows that same screen again — a second crypto deposit can’t start',
          'It only clears if the player tapped Use Free Spins or Discover after the first deposit; closing the wallet (the usual move) leaves it stuck',
          'Nothing on that screen mentions the 50 Free Spins',
        ],
      },
      {
        title: 'Deposits again',
        screen: 'Wallet · confirmed',
        user: ['Picks a coin and sends'],
        system: ['When it can start: the credit adds 50 reload Free Spins (not the welcome 100), on top of any spins left', 'The loss streak resets'],
        elements: ['v1-cashier', 'v1-claim-toast'],
        watch: ['Not reachable in the demo after the wallet was closed on the first deposit — see Takes it'],
      },
      {
        title: 'Spins ready',
        screen: 'VIP Hub · Free Spins',
        user: ['Opens VIP and plays the spins'],
        system: ['The Free Spins row on Chicken shows the spins left'],
        elements: ['v1-vip-hub'],
      },
      {
        title: 'Or: Maybe later — and no offer again',
        screen: 'Lobby → wallet',
        user: ['Taps Maybe later', 'Plays sessions 4 and 5', 'Taps a game at $0'],
        system: [
          'Session 4 ends on exactly $10 — not under $10, so no “Balance running low” toast',
          'Session 5 hits $0, but the Silver level-up takes that session’s prompt',
          'At $0 a game opens the wallet instead — a plain one, with no 50 Free Spins',
        ],
        watch: [
          'With $50 in, “Balance running low” never shows at all',
          'A second deposit made from the $0 wallet gets no Free Spins — only the toast and “Tough run?” arm the offer',
        ],
      },
    ],
    outcome: 'A second deposit with 50 Free Spins — if they take the first offer and the wallet lets them.',
    start: '/?v=1',
    next: ['free-spins', 'churn-rescue'],
    source: [
      'components/site/shell-context.tsx (closeGameLauncher, openDepositFromLowBalance, launchGame, DEPOSIT_DEMO_AMOUNT, LOW_BALANCE_THRESHOLD)',
      'components/site/churn-rescue-modal.tsx',
      'components/lumen/vip-claim-toast.tsx',
    ],
    live: {
      start: '/?v=1',
      base: 'funded',
      steps: [
        PLAY_ONCE,
        [...PLAY_ONCE, ...PLAY_ONCE, { until: 'Tough run', timeout: 5000 }],
        [{ tap: '^Deposit & Get 50 Free Spins$' }, { until: 'Deposit confirmed', timeout: 6000 }],
        null,
        null,
        null,
      ],
    },
  },
  {
    id: 'launch-game',
    version: 'v1',
    stage: 'Play',
    title: 'Launch a casino game',
    goal: 'From a tile to playing — logged out, with no money, and with money.',
    entry: ['Any game tile', 'Continue Playing', 'Search', 'A game’s own page'],
    steps: [
      {
        title: 'The casino lobby',
        screen: 'Casino · Lobby',
        user: ['Lands on Casino', 'Browses the rows or the Lobby · Slots · Live · Bonus Buy · Originals tabs'],
        system: ['Game of the Week up top, then Live Wins, Originals and the game rows'],
        elements: ['v1-mol-game-tile'],
      },
      {
        title: 'Logged out: the game page',
        screen: 'Game page',
        user: ['Taps a tile'],
        system: ['Opens the game’s own page: art, how to play, RTP, Play for Real and Demo Play'],
        elements: ['v1-mol-game-tile'],
      },
      {
        title: 'Demo Play',
        screen: 'Game launcher · demo',
        user: ['Taps Demo Play'],
        system: ['Opens with fun money: a Demo pill, no jackpot opt-in, no favourite'],
      },
      {
        title: 'Logged in, $0',
        screen: 'Cashier',
        user: ['Taps a tile with an empty balance'],
        system: ['V1–V3: the wallet opens instead of the game', 'V5 opens the game on an empty wallet'],
        elements: ['v1-cashier'],
        watch: ['A player with $0 never sees the game on V1 — only the wallet'],
      },
      {
        title: 'With money: the launcher',
        screen: 'Full-screen launcher (always dark)',
        user: ['Taps a tile', 'Plays'],
        system: ['A spinner on the tile for 1s, then the launcher', 'Header: title, jackpot opt-in and Jackpot Info, full screen, favourite, close', 'Saved as last played (Continue Playing)'],
        timing: '1s on the tile',
        elements: ['v1-mol-game-tile'],
      },
    ],
    outcome: 'In the game — or in the wallet if there’s no money.',
    start: '/casino?v=1',
    next: ['play-session'],
    source: ['components/lumen/casino-game-tile.tsx', 'components/site/shell-context.tsx (launchGame)', 'components/lumen/game-launcher.tsx'],
    live: {
      start: '/casino?v=1',
      steps: [
        [],
        [{ tile: true }, { until: 'Demo Play', timeout: 9000 }],
        [{ tap: '^Demo Play$' }, { until: 'Close game', timeout: 8000 }],
        [{ cover: 'Signing a new player up…' }, { open: '/?v=1' }, ...SIGN_UP_TO_WALLET, { tap: '^Close cashier$' }, { wait: 600 }, { cover: false }, { tile: true }, { until: 'Crypto', timeout: 6000 }],
        [{ cover: 'Depositing $50…' }, ...PICK_BTC, ...SEND_BTC, ...CREDITED, { tap: '^Close cashier$' }, { wait: 700 }, { cover: false }, { tile: true }, { until: 'Close game', timeout: 6000 }],
      ],
    },
  },
  {
    id: 'play-session',
    version: 'v1',
    stage: 'Play',
    title: 'Every bet matters: after a game',
    goal: 'Every casino session pays the player back: leave a game and rakeback lands, VIP progress goes up, and it’s all in VIP to claim.',
    entry: ['Closing any casino game'],
    steps: [
      {
        title: 'Plays',
        screen: 'Game launcher',
        user: ['Plays a casino game'],
        system: ['$10 a session in the demo, taken when they leave'],
      },
      {
        title: 'Leaves — and it pays back',
        screen: 'Lobby · header',
        user: ['Taps ✕', 'Watches the header'],
        system: [
          'The balance rolls down $10',
          'Coins fly from the tile they played into the VIP crown; on impact +$1.72 Casino Rakeback and the crown pulses',
          'Free-spins sessions burn 10 spins instead and leave the balance alone',
        ],
        elements: ['v1-rakeback-coins', 'v1-rewards-crown'],
        timing: 'Coins 0.1s after close',
        watch: ['No toast or amount — the coins and the crown are the only sign the bet earned something'],
      },
      {
        title: 'VIP progress goes up',
        screen: 'Progress card · home, casino and VIP',
        user: ['Sees the bar move'],
        system: ['+20% toward Silver on the same impact, “Just now” under the bar', 'Five sessions = Silver'],
        elements: ['v1-rewards-tier-progress'],
        watch: ['Sports bets don’t count: a bet takes the stake but adds no rakeback and no VIP progress — “every bet matters” is casino-only in the demo'],
      },
      {
        title: 'It’s all in VIP',
        screen: 'VIP Hub',
        user: ['Taps the crown (“3 rewards ready to claim”)'],
        system: ['Casino Rakeback: Claim $1.72 — it grows with every session', 'The Bronze to Silver bar at 20%'],
        elements: ['v1-vip-hub', 'v1-rewards-tier-progress'],
      },
      {
        title: 'Every 5th session: Silver',
        screen: 'Header crown · Intercom',
        user: ['Keeps playing'],
        system: [
          'Progress hits 100% → Silver; the crown pulses and progress restarts toward Gold',
          'Weekly Boost and Post-Monthly Reload unlock; $25 Level Up Bonus added',
          'Intercom opens by itself: Laura congratulates, with Open VIP Hub',
        ],
        elements: ['v1-vip-hub'],
        watch: ['The level-up takes that session’s low-balance or “Tough run?” prompt'],
      },
    ],
    outcome: 'Every session leaves rakeback to claim and VIP closer.',
    start: '/casino?v=1',
    next: ['rakeback', 'vip-level-up'],
    source: ['components/site/shell-context.tsx (closeGameLauncher, SESSION_RAKEBACK_AMOUNT, SESSION_VIP_PROGRESS_BUMP, spendBalance)', 'lib/lumen/vip-celebrate.ts'],
    live: {
      start: '/?v=1',
      base: 'funded',
      setup: { text: 'Opening a game…', actions: [...OPEN_GAME, { wait: 400 }] },
      steps: [
        [],
        [{ moment: true }, { tap: 'Close game' }, { wait: 1600 }],
        [{ show: 'VIP tier progress' }, { wait: 300 }],
        [{ tap: '^VIP Hub' }, { until: 'Casino Rakeback', timeout: 6000 }],
        [
          { tap: '^Close VIP Hub$' },
          { wait: 500 },
          ...PLAY_ONCE,
          ...PLAY_ONCE,
          { until: 'Tough run', timeout: 5000 },
          { tap: '^Maybe later$' },
          { wait: 500 },
          ...PLAY_ONCE,
          ...OPEN_GAME,
          { moment: true },
          { tap: 'Close game' },
          { until: 'leveled up to Silver', timeout: 7000 },
        ],
      ],
    },
  },

  // ─── V1 · Keep ────────────────────────────────────────────────
  {
    id: 'first-week',
    version: 'v1',
    stage: 'Keep',
    title: 'The first 7 days',
    goal: 'Everything the demo does to keep a new player in week one — and where it goes quiet.',
    entry: ['Signing up'],
    steps: [
      {
        title: 'Day 0 · Join',
        screen: 'Welcome · wallet · Intercom',
        user: ['Signs up', 'Deposits — or leaves'],
        system: ['Welcome offer on screen and in the wallet', 'Leaves empty: Laura’s “Deposit now” in Intercom'],
        elements: ['v1-auth', 'v1-cashier'],
      },
      {
        title: 'Day 0 · First deposit',
        screen: 'Toast · VIP Hub',
        user: ['Deposits'],
        system: ['100 Free Spins on Chicken'],
        elements: ['v1-claim-toast', 'v1-vip-hub'],
      },
      {
        title: 'First sessions',
        screen: 'Lobby · VIP crown',
        user: ['Plays'],
        system: ['Rakeback after every session; +20% VIP progress each', '5th session: Silver, $25 Level Up Bonus, two rewards unlock, Laura congratulates'],
        elements: ['v1-rakeback-coins', 'v1-rewards-tier-progress'],
      },
      {
        title: 'When it goes badly',
        screen: 'Toast · “Tough run?”',
        user: ['Loses'],
        system: ['Under $10 after a session: 50 Free Spins on the next deposit', '3 losses in a row: other games or a deposit with 50 Free Spins (again at 20 losses)'],
        elements: ['v1-claim-toast'],
      },
      {
        title: 'Coming back',
        screen: 'Daily Spin · notifications',
        user: ['Logs in on another day'],
        system: ['Daily Spin opens after every login', '“Daily Spin available!” in notifications'],
        elements: ['v1-daily-spin', 'v1-notifications'],
      },
      {
        title: 'Days 2–7 away',
        screen: 'Nothing reaches the player',
        user: ['Doesn’t come back'],
        system: ['Not in the demo: no email, push or SMS; no day-3 or day-7 offer; nothing fires on a timer'],
        watch: ['Every retention touch needs the player to come back first — the gap behind 7-day churn'],
      },
    ],
    outcome: 'Strong while the player is on the site; silent once they leave.',
    start: '/?v=1',
    next: ['churn-rescue', 'second-deposit', 'daily-spin'],
    source: ['components/site/shell-context.tsx', 'components/site/intercom-fab.tsx', 'components/site/churn-rescue-modal.tsx', 'lib/lumen/daily-spin.ts'],
  },
  {
    id: 'daily-spin',
    version: 'v1',
    stage: 'Keep',
    title: 'Daily Spin',
    goal: 'A free spin a day: a reason to come back.',
    entry: ['Opens after login', 'VIP Hub: “Available now”', 'Notification: “Daily Spin available!”'],
    steps: [
      {
        title: 'Spin offered',
        screen: 'Daily Spin modal',
        user: ['Taps Spin now', 'Or closes it'],
        system: ['“Your daily spin is ready”'],
        elements: ['v1-daily-spin'],
      },
      {
        title: 'Wheel lands',
        screen: 'Daily Spin modal · wheel',
        user: ['Watches the wheel'],
        system: ['Four outcomes: Mini $5 · Minor miss · Major 10 Free Spins · Mega $100'],
        elements: ['v1-daily-spin'],
      },
      {
        title: 'Prize',
        screen: 'Modal · toast · VIP Hub',
        user: ['Taps Done'],
        system: ['Cash: celebration, then the balance rolls up', '10 Free Spins: a Free Spins row with Play', 'Miss: “Nothing this time”, no toast'],
        timing: 'Balance after 3s',
        elements: ['v1-claim-confetti', 'v1-claim-toast'],
        watch: ['Free Spins from the wheel replace the Free Spins row — welcome spins still unused are lost'],
      },
      {
        title: 'Come back tomorrow',
        screen: 'VIP Hub · Daily Spin row',
        user: ['—'],
        system: ['Row: “Come back tomorrow”', 'The notification is marked read'],
        elements: ['v1-vip-hub'],
      },
    ],
    outcome: 'Prize credited; the next spin is tomorrow.',
    start: '/?v=1',
    next: ['free-spins'],
    source: ['components/lumen/daily-spin-modal.tsx', 'lib/lumen/daily-spin.ts', 'components/site/shell-context.tsx (resolveDailySpin)'],
    live: {
      start: '/?v=1',
      steps: [
        [...LOG_IN, ...LOG_IN_SUBMIT],
        [{ tap: '^Spin now$' }, { wait: 2500 }],
        [{ until: 'Done', timeout: 12000 }],
        [{ tap: '^Done$' }, { wait: 600 }, { tap: '^VIP Hub$' }, { until: 'Come back tomorrow', timeout: 6000 }],
      ],
    },
  },
  {
    id: 'rakeback',
    version: 'v1',
    stage: 'Keep',
    title: 'Rakeback',
    goal: 'Cash back on play: earned every session, claimed in VIP.',
    entry: ['Closing any game', 'VIP Hub'],
    steps: [
      {
        title: 'Earn',
        screen: 'Lobby · VIP crown',
        user: ['Closes a game'],
        system: ['Coins fly from the tile to the crown; the crown shakes', '+$1.72 to Casino Rakeback; the row turns claimable'],
        elements: ['v1-rakeback-coins'],
        watch: ['No toast when it lands — the coins and the shake are the only signal'],
      },
      {
        title: 'See it',
        screen: 'VIP Hub · Casino Rakeback',
        user: ['Opens VIP'],
        system: ['The amount grows with every session'],
        elements: ['v1-vip-hub'],
      },
      {
        title: 'Claim',
        screen: 'VIP Hub · reward row',
        user: ['Taps Claim'],
        system: ['Row goes to “landing”; confetti and sound from the button', 'Toast, then the balance rolls up'],
        timing: 'Balance after 3s',
        elements: ['v1-claim-confetti', 'v1-claim-toast'],
      },
    ],
    outcome: 'Rakeback moved into the balance.',
    start: '/casino?v=1',
    next: ['rewards'],
    source: ['components/site/shell-context.tsx (closeGameLauncher, claimVipReward)', 'lib/lumen/vip-celebrate.ts'],
    live: {
      start: '/?v=1',
      base: 'funded',
      setup: { text: 'Opening a game…', actions: [...OPEN_GAME, { wait: 400 }] },
      steps: [
        [{ moment: true }, { tap: 'Close game' }, { wait: 1800 }],
        [{ tap: '^VIP Hub$' }, { until: 'Casino Rakeback', timeout: 6000 }],
        [{ moment: true }, { tap: '^Claim \\$1\\.72$' }, { wait: 1800 }],
      ],
    },
  },
  {
    id: 'free-spins',
    version: 'v1',
    stage: 'Keep',
    title: 'Free spins',
    goal: 'Where free spins come from, how they’re played, and when they run out.',
    entry: ['First deposit: 100', 'Low-balance reload: 50', 'Daily Spin: 10'],
    steps: [
      {
        title: 'Granted',
        screen: 'Toast · VIP Hub',
        user: ['Sees the toast'],
        system: ['A Free Spins row on Chicken with the spins left'],
        elements: ['v1-claim-toast', 'v1-vip-hub'],
        watch: ['A reload adds to the spins left; a Daily Spin win replaces them'],
      },
      {
        title: 'Play',
        screen: 'VIP Hub · Free Spins',
        user: ['Taps Play'],
        system: ['Opens Chicken in free-spins mode — no stake, no balance check'],
        elements: ['v1-vip-hub'],
      },
      {
        title: 'Burn',
        screen: 'Lobby',
        user: ['Closes the game'],
        system: ['10 spins used per session; the balance doesn’t move', 'Started outside the casino: lands on /casino after closing'],
      },
      {
        title: 'Run out',
        screen: 'VIP Hub',
        user: ['—'],
        system: ['The row disappears at 0'],
      },
    ],
    outcome: 'Spins played; the row clears at zero.',
    start: '/casino?v=1',
    next: ['play-session'],
    source: ['components/site/shell-context.tsx (grantWelcomeFreeSpins, insertFreeSpinsRow, resolveDailySpin, claimVipReward)', 'lib/lumen/vip-hub.ts'],
  },
  {
    id: 'low-balance',
    version: 'v1',
    stage: 'Keep',
    title: 'Low balance and losing runs',
    goal: 'Keep a player who is running out of money: free spins on a reload, or another game.',
    entry: ['Closing a cash session'],
    steps: [
      {
        title: 'Balance under $10',
        screen: 'Toast by the header balance',
        user: ['Taps Deposit now, or lets it go'],
        system: ['After every cash session that ends under $10 (including $0): “Balance running low · 50 Free Spins on your next deposit”'],
        timing: '0.9s after close · stays 8s, hover pauses',
        elements: ['v1-claim-toast'],
        watch: ['With the demo’s $50 first deposit it never shows: session 4 ends on $10, session 5’s level-up wins, and at $0 games open the wallet'],
      },
      {
        title: 'Three losses in a row',
        screen: 'Modal · “Tough run?”',
        user: ['Picks another Original, or deposits'],
        system: ['First time after 3 losses in a row; again at 20 losses in total', 'Grid of Originals; a deposit gets 50 Free Spins'],
        watch: ['Replaces the low-balance toast that time', 'Skipped when a level-up is due'],
      },
      {
        title: 'Reload',
        screen: 'Cashier',
        user: ['Deposits'],
        system: ['Low-balance offer armed: the credit adds 50 reload Free Spins (not the welcome 100)', 'Loss streak resets'],
        elements: ['v1-cashier', 'v1-claim-toast'],
      },
    ],
    outcome: 'Back in the game with reload free spins — or on a different game.',
    start: '/casino?v=1',
    next: ['second-deposit', 'churn-rescue'],
    source: ['components/site/shell-context.tsx (closeGameLauncher, openDepositFromLowBalance)', 'components/lumen/vip-claim-toast.tsx', 'components/site/churn-rescue-modal.tsx'],
  },
  {
    id: 'rewards',
    version: 'v1',
    stage: 'Keep',
    title: 'VIP rewards',
    goal: 'What’s in VIP, what’s ready, and what unlocks later.',
    entry: ['VIP crown in the header', 'Laura’s Open VIP Hub after a level-up'],
    steps: [
      {
        title: 'Open VIP',
        screen: 'VIP Hub',
        user: ['Scans the rewards'],
        system: [
          'Ready: Daily Spin, Birthday, Rakeback once earned, Free Spins after a deposit',
          'Not yet: Refer a Friend, Monthly Reloads',
          'Locked until Silver: Weekly Boost, Post-Monthly Reload; Monthly and Post-Monthly Boost locked',
        ],
        elements: ['v1-vip-hub', 'v1-rewards-tier-progress'],
      },
      {
        title: 'Claim',
        screen: 'VIP Hub · reward row',
        user: ['Taps Claim'],
        system: ['Confetti and sound from the button; toast; balance rolls up', 'Reloads cool down (“3 of 3 claimed”, 10 days)'],
        elements: ['v1-claim-confetti', 'v1-claim-toast'],
      },
    ],
    outcome: 'Rewards claimed; balance and free spins updated.',
    start: '/casino?v=1',
    next: ['daily-spin', 'free-spins'],
    source: ['lib/lumen/vip-hub.ts', 'components/site/shell-context.tsx (claimVipReward)', 'components/site/vip-hub-sheet.tsx'],
    live: {
      start: '/?v=1',
      base: 'funded',
      setup: { text: 'Playing one session…', actions: PLAY_ONCE },
      steps: [
        [{ tap: '^VIP Hub$' }, { until: 'Daily Spin', timeout: 6000 }],
        [{ tap: '^Claim \\$1\\.72$' }, { wait: 1800 }],
      ],
    },
  },

  {
    id: 'vip-level-up',
    version: 'v1',
    stage: 'Keep',
    title: 'VIP level up: Bronze → Silver',
    goal: 'Five cash sessions take a new player from Bronze to Silver — the first big moment after the first deposit.',
    entry: ['Closing a cash game'],
    steps: [
      {
        title: 'Progress every session',
        screen: 'Header VIP crown · progress bars',
        user: ['Plays and closes a game'],
        system: ['+20% VIP progress per cash session; coins fly into the crown and it shakes', '+$1.72 Casino Rakeback each time'],
        elements: ['v1-rakeback-coins', 'v1-rewards-crown', 'v1-rewards-tier-progress'],
      },
      {
        title: 'Hits 100%: Silver',
        screen: 'Header crown · progress',
        user: ['Closes the 5th cash session'],
        system: [
          'Progress lands on 100%; the crown pulses and turns Silver, then progress restarts: “Silver to Gold · 0%”',
          'Post-Monthly Reload and Weekly Boost unlock; a $25 Level Up Bonus is added to VIP',
        ],
        elements: ['v1-rewards-crown', 'v1-rewards-tier-progress'],
        watch: [
          'The level-up replaces the low-balance and “Tough run?” prompts that session — even at $0',
          'A “Congratulations” level-up modal exists in the code, but nothing opens it — Laura’s message is the only celebration',
        ],
      },
      {
        title: 'Laura congratulates',
        screen: 'Intercom, opened by itself',
        user: ['Reads it', 'Taps Open VIP Hub'],
        system: [
          '0.8s after the level-up, Intercom opens with a pop: “Congrats, <nickname>! You just leveled up to Silver”',
          'Lists Post-Monthly Reload, Weekly Boost and Level Up Bonus · $25.00; “Claim your level-up bonus in VIP Hub whenever you’re ready.”',
        ],
      },
      {
        title: 'Claim the $25',
        screen: 'VIP Hub',
        user: ['Taps Claim $25.00'],
        system: ['Level Up Bonus sits at the top; below it Weekly Boost (Claim $15.00) and Post-Monthly Reload (Claim $1.00) are open', 'Claimed once — it doesn’t come back when the hub reopens'],
        elements: ['v1-vip-hub', 'v1-claim-confetti'],
      },
    ],
    outcome: 'Silver, with $25 and two new rewards.',
    start: '/?v=1',
    next: ['rewards', 'rakeback'],
    source: ['components/site/shell-context.tsx (closeGameLauncher, promoteToSilver, SESSION_VIP_PROGRESS_BUMP)', 'components/site/vip-level-up-modal.tsx', 'lib/lumen/vip-hub.ts (VIP_SILVER_UNLOCKED_LABELS)'],
    live: {
      start: '/?v=1',
      base: 'funded',
      steps: [
        PLAY_ONCE,
        [...PLAY_ONCE, ...PLAY_ONCE, { until: 'Tough run', timeout: 5000 }, { tap: '^Maybe later$' }, { wait: 500 }, ...PLAY_ONCE, { tile: true }, { until: 'Close game', timeout: 6000 }, { wait: 600 }, { tap: 'Close game' }, { until: 'Silver to Gold', timeout: 6000 }],
        [{ until: 'leveled up to Silver', timeout: 6000 }],
        [{ tap: '^Open VIP Hub$' }, { until: 'Level Up Bonus', timeout: 6000 }, { wait: 400 }, { tap: '^Claim \\$25' }, { wait: 1500 }],
      ],
    },
  },
  {
    id: 'churn-rescue',
    version: 'v1',
    stage: 'Keep',
    title: 'Tough run: churn rescue',
    goal: 'Catch a new player on a losing run before they leave: another game, or a deposit with 50 Free Spins.',
    entry: ['Closing a 3rd cash session in a row', '20 sessions in total'],
    steps: [
      {
        title: 'Third loss in a row',
        screen: 'Game launcher',
        user: ['Closes a 3rd cash session in a row'],
        system: ['Every cash session counts as a loss in the demo; free-spins sessions don’t count'],
        watch: ['No session is ever a win in the demo, so every 3rd close counts as a losing run'],
      },
      {
        title: '“Tough run?”',
        screen: 'Modal',
        user: ['Reads it'],
        system: ['“Keep playing · Tough run? Try one of these next, or deposit and get 50 Free Spins.”', 'A grid of Originals; Deposit & Get 50 Free Spins; Maybe later'],
        timing: '0.9s after close',
        watch: ['Skipped when a level-up is due that session'],
      },
      {
        title: 'Picks another game',
        screen: 'Game launcher',
        user: ['Taps an Original in the grid'],
        system: ['The modal closes and that game opens'],
        elements: ['v1-mol-game-tile'],
      },
      {
        title: 'Or deposits',
        screen: 'Wallet',
        user: ['Taps Deposit & Get 50 Free Spins'],
        system: ['The wallet opens with the 50 Free Spins offer armed — see Second deposit'],
        elements: ['v1-cashier'],
      },
      {
        title: 'Once more at 20',
        screen: 'Modal',
        user: ['Keeps playing'],
        system: ['Shown once more at 20 sessions in total, then not again that login'],
        watch: ['Between those two, only the low-balance toast speaks — and only under $10'],
      },
    ],
    outcome: 'Still playing — on another game, or with 50 Free Spins.',
    start: '/?v=1',
    next: ['second-deposit', 'low-balance'],
    source: ['components/site/shell-context.tsx (LOSS_STREAK_FOR_CHURN, LOSS_TOTAL_FOR_SECOND_CHURN)', 'components/site/churn-rescue-modal.tsx'],
    live: {
      start: '/?v=1',
      base: 'funded',
      setup: { text: 'Playing two sessions…', actions: [...PLAY_ONCE, ...PLAY_ONCE] },
      steps: [
        OPEN_GAME,
        [{ wait: 600 }, { tap: 'Close game' }, { until: 'Tough run', timeout: 5000 }],
        [{ tile: 'last' }, { until: 'Close game', timeout: 6000 }],
        null,
        null,
      ],
    },
  },
  {
    id: 'refer-a-friend',
    version: 'v1',
    stage: 'Keep',
    title: 'Refer a friend',
    goal: 'Share a link and earn commission when friends play.',
    entry: ['Promotions → Refer a Friend', 'Account menu → Refer a Friend', 'Footer → Refer a Friend', 'VIP Hub → Refer a Friend row'],
    steps: [
      {
        title: 'Open Refer-A-Friend',
        screen: 'Promotions · Refer-A-Friend',
        user: ['Opens it from Promotions, the account menu or the footer'],
        system: ['The referral link, a Claim button, and totals: Referrals Sent, Joined, Lifetime Commission', 'A table of referrals: registered, VIP, deposited, wagered, rate (10%), claimed, commission'],
        watch: ['A brand-new player sees sample numbers that aren’t theirs: 79 referrals, 10 joined, $20,000 commission'],
      },
      {
        title: 'Share the link',
        screen: 'Share to Link · X · email',
        user: ['Copies the link, posts on X, or emails a friend (first name and email)'],
        system: ['Copy turns to “Copied”'],
      },
      {
        title: 'Commission ready',
        screen: 'VIP Hub · Refer a Friend',
        user: ['Opens VIP'],
        system: ['The first share makes $40 commission claimable: “Commission ready”; the crown pulses'],
        elements: ['v1-vip-hub', 'v1-rewards-crown'],
        watch: ['In the demo the commission comes from sharing — before any friend joins or bets'],
      },
      {
        title: 'Claim',
        screen: 'VIP Hub',
        user: ['Taps Claim'],
        system: ['Confetti and sound; the balance rolls up'],
        elements: ['v1-claim-confetti', 'v1-claim-toast'],
      },
    ],
    outcome: 'Link shared, commission claimed.',
    start: '/promotions/refer-a-friend?v=1',
    next: ['rewards'],
    source: ['components/lumen/refer-a-friend-page.tsx', 'lib/lumen/refer-a-friend.ts', 'components/site/shell-context.tsx (earnReferShare)', 'lib/lumen/vip-hub.ts (RAF_SHARE_COMMISSION)'],
    live: {
      start: '/?v=1',
      base: 'logged-in',
      setup: { text: 'Opening Refer-A-Friend…', actions: [{ open: '/promotions/refer-a-friend?v=1' }] },
      steps: [
        [{ until: 'Share to Link', timeout: 9000 }],
        [{ tap: '^Copy$' }, { until: 'Copied' }],
        [{ tap: '^VIP Hub$' }, { until: 'Commission ready', timeout: 6000 }],
        [{ tap: '^Claim \\$40' }, { wait: 1800 }],
      ],
    },
  },

  // ─── V5 ───────────────────────────────────────────────────────
  {
    id: 'combo',
    version: 'v5',
    stage: 'Play',
    title: 'Build and place a combo',
    goal: 'A player builds a multi-leg combo, sees the boost grow and places it.',
    entry: ['Combos in the sports sub nav', 'Combo Builder in the side nav', 'Build your own card', 'A ready-made combo card'],
    steps: [
      {
        title: 'Pick legs',
        screen: 'Combo builder · market cards',
        user: ['Taps Yes or No on markets', 'Or adds a ready-made combo in one tap'],
        system: ['The pick flies to the slip', 'Legs number in order; the multiplier in the title grows'],
        elements: ['v5-kmarketcard', 'v5-combopackcard', 'v5-buildowncard'],
      },
      {
        title: 'Watch the boost',
        screen: 'Builder · boost meter',
        user: ['Adds legs to reach a tier'],
        system: ['Legs at 1.50x+ count: x1.05 at 4, x1.15 at 6, x1.25 at 8, x1.5 at 12', 'Short prices don’t move the meter'],
        elements: ['v5-comboboostmeter'],
      },
      {
        title: 'Stake',
        screen: 'Builder slip (a sheet on phones)',
        user: ['Types a stake or taps $5 / $10 / $25 / $50'],
        system: ['Empty field animates until there’s a stake', 'To win updates as they type'],
        fields: [{ name: 'Stake', rule: 'Minimum $1; maximum depends on the bet type', required: true }],
        elements: ['v5-soccerbetslip', 'v5-v5stakebox'],
        watch: ['Under the minimum: red edge and “Minimum risk is $1.00.”', 'Stake over the balance: “Deposit to place bet” opens the wallet'],
      },
      {
        title: 'Place',
        screen: 'Builder slip',
        user: ['Taps Place combo'],
        system: ['A live leg that moved: amber “Odds changed”, then “Accept odds & place”', 'Spec for the real API: “Placing…”, failure and offline notes, “Try again”'],
        elements: ['v5-soccerbetslip'],
      },
      {
        title: 'Ticket and bet stack',
        screen: 'Slip · ticket',
        user: ['Taps More picks, or closes the slip'],
        system: ['Notched ticket with legs, stake and to-win; confetti', 'Hands over to the bet stack once; the next pick clears the ticket'],
        elements: ['v5-ticketreceipt'],
      },
    ],
    outcome: 'A placed combo on the bet stack, ready for the next pick.',
    start: '/sports?v=5&combo=1',
    source: ['components/lumen/v5/combo-builder.tsx', 'components/lumen/soccer-betslip.tsx', 'components/lumen/v5/v5-combo-boost.tsx'],
    live: { start: '/sports?v=5&combo=1', loggedOut: false, steps: [[{ wait: 1500 }], null, null, null, null] },
  },
]

export function journeyById(id: string): Journey | undefined {
  const key = id.toLowerCase()
  return JOURNEYS.find((j) => j.id === key)
}

export function journeysFor(version: SiteVersionId): Journey[] {
  return JOURNEYS.filter((j) => j.version === version)
}

/** Journeys an element appears in. */
export function journeysWithElement(elementId: string): Journey[] {
  return JOURNEYS.filter((j) => j.steps.some((s) => s.elements?.includes(elementId)))
}

/** Every step's counts — for the overview and the effort read. */
export function journeyStats(j: Journey) {
  const fields = j.steps.flatMap((s) => s.fields ?? [])
  return {
    steps: j.steps.length,
    required: fields.filter((f) => f.required).length,
    optional: fields.filter((f) => !f.required).length,
    actions: j.steps.reduce((n, s) => n + s.user.length, 0),
    elements: new Set(j.steps.flatMap((s) => s.elements ?? [])).size,
    watch: j.steps.reduce((n, s) => n + (s.watch?.length ?? 0), 0),
  }
}

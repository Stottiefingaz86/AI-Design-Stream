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

  {
    id: 'US-0202', section: 'homepage', page: 'Homepage hero', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Pick Casino or Sports from the hero',
    as: 'visitor', want: 'two big doors into Casino and Sports', soThat: 'I start where I want in one tap',
    criteria: [
      'Casino card shows featured Originals; Sports card shows NFL, NBA, NHL, EPL, MLS, La Liga.',
      'A spinner sits on the card until the page lands.',
      'Cards work with Enter or Space as well as a click.',
    ],
    journeys: [{ id: 'first-visit' }],
  },
  {
    id: 'US-0203', section: 'homepage', page: 'Homepage hero', status: 'live', version: 'v1', href: '/?v=1',
    title: 'See my VIP progress when I’m logged in',
    as: 'logged-in player', want: 'the hero to show my VIP progress instead of Register', soThat: 'I see how close my next tier is',
    criteria: [
      'Logged in, the hero’s buttons are replaced by my VIP tier progress card.',
      'Tapping it opens the VIP Hub.',
    ],
  },
  {
    id: 'US-0204', section: 'homepage', page: 'Homepage', status: 'live', version: 'v1', href: '/?v=1',
    title: 'A homepage that changes once I’m in',
    as: 'logged-in player', want: 'the homepage to focus on playing once I’m logged in', soThat: 'I don’t see sign-up offers I already have',
    criteria: [
      'Offer banners show only when logged out.',
      'Logged in, Continue Playing appears under Live Wins.',
    ],
  },
  {
    id: 'US-0205', section: 'homepage', page: 'Homepage', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Casino and sports on one page',
    as: 'visitor', want: 'the homepage to mix my favourite parts of both', soThat: 'I see what’s hot in each',
    criteria: [
      'Order: hero, offers (logged out), Live Wins, Continue Playing, Top Markets, Originals, Trending Sports, Top 10 Games this week, Providers, Activity, Jackpots, Live Casino, VIP rewards.',
      'Jackpot and game tiles open the game (or its page when logged out).',
    ],
  },
  {
    id: 'US-0206', section: 'homepage', page: 'Top Markets', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Top Markets open that market',
    as: 'visitor', want: 'a Top Markets tile to open that market', soThat: 'I land on what I tapped',
    today: 'Five of the six Top Markets tiles (all but La Liga) open Sports Home.',
    criteria: [
      'UFC, Wimbledon, Australian Open, PGA Tour and WBA each open their own markets.',
      'La Liga opens Soccer (it already does).',
    ],
  },
  {
    id: 'US-0207', section: 'homepage', page: 'Trending Sports', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Trending Sports open the right sport',
    as: 'visitor', want: 'a Trending Sports tile to open that sport', soThat: 'I land on the sport I picked',
    today: 'Football, Hockey, Basketball, Baseball, Golf, Tennis and MMA all open the soccer board, though Football, Basketball and others have pages of their own.',
    criteria: [
      'Football opens the football board, Basketball the basketball board, and so on.',
    ],
  },
  {
    id: 'US-0208', section: 'homepage', page: 'Homepage', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Browse shelves with arrows on desktop',
    as: 'visitor on desktop', want: 'arrows on each shelf', soThat: 'I can see more without a trackpad',
    criteria: [
      'Each shelf has Previous and Next arrows on desktop and swipes on touch.',
      'See more opens the full list.',
    ],
  },
  {
    id: 'US-0209', section: 'homepage', page: 'Homepage', status: 'live', version: 'v1', href: '/?v=1',
    title: 'See the VIP rewards I can earn',
    as: 'visitor', want: 'a look at VIP rewards from the homepage', soThat: 'I want to keep playing here',
    criteria: [
      'A VIP rewards carousel near the bottom; its cards flip to show what each reward is.',
      'Explore opens the VIP Hub.',
    ],
  },
  {
    id: 'US-0210', section: 'homepage', page: 'Homepage', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Trust the site from the first screen',
    as: 'visitor', want: 'signs that the site is real and safe', soThat: 'I’m comfortable signing up',
    criteria: [
      'The hero shows official partners.',
      'A row under it: Deposit with Crypto, VIP Rewards, Bet Big, Fastest Payouts, Safe & Secure.',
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

  {
    id: 'US-0211', section: 'join', page: 'Join / Login', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Open Join or Log in from anywhere',
    as: 'visitor', want: 'to reach Join and Log in from wherever I am', soThat: 'signing up is never more than one tap away',
    criteria: [
      'Join and Login sit in the header; Register and Log in in the homepage hero.',
      'The pop-up has Login | Join tabs, plus “New here? Join now” and a log-in link to switch.',
      'Pressing Join or Login again closes it; so do × and Esc.',
    ],
    journeys: [{ id: 'sign-up' }],
  },
  {
    id: 'US-0212', section: 'join', page: 'Join form', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Know straight away if my email is taken',
    as: 'visitor', want: 'to hear while I type whether my email is free', soThat: 'I don’t fill in the whole form for nothing',
    criteria: [
      'The email is checked as I type: a spinner, then a tick or “Email is already registered”.',
    ],
  },
  {
    id: 'US-0213', section: 'join', page: 'Join form', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Plain help when I mistype my email',
    as: 'visitor', want: 'friendly email errors', soThat: 'I can fix it without guessing',
    criteria: [
      '“Include an @ in the email address”, “Enter a name before the @”, “Domain needs a dot (e.g. name@email.com)”, “Enter a valid domain”.',
    ],
  },
  {
    id: 'US-0214', section: 'join', page: 'Join form', status: 'live', version: 'v1', href: '/?v=1',
    title: 'See the password rules as I type',
    as: 'visitor', want: 'the password rules beside the field', soThat: 'my first password is accepted',
    criteria: [
      'A tip lists: at least 8 characters, an uppercase letter, a lowercase letter, a number, a special character.',
      'Each rule ticks off as it’s met; the tip goes once all pass or the field is empty.',
    ],
  },
  {
    id: 'US-0215', section: 'join', page: 'Join form', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Show or hide my password',
    as: 'visitor', want: 'to see what I typed', soThat: 'I don’t mistype it',
    criteria: [
      'An eye button shows or hides the password (Join and Login).',
    ],
  },
  {
    id: 'US-0216', section: 'join', page: 'Join form', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Confirm I’m over 18 and accept the terms',
    as: 'visitor', want: 'one clear box to confirm my age and the terms', soThat: 'I know what I’m agreeing to',
    criteria: [
      'Join needs the box ticked: “I acknowledge that I am over the age of 18 and agree to the Terms and Conditions”.',
      'Join stays disabled until the email is free, the password passes and the box is ticked.',
    ],
  },
  {
    id: 'US-0217', section: 'join', page: 'Join form', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Read the terms before I agree',
    as: 'visitor', want: 'to open the Terms and Conditions from the join form', soThat: 'I can read what I’m agreeing to',
    today: '“Terms and Conditions” in the join form doesn’t open anything.',
    criteria: [
      'The link opens the terms without losing what I typed.',
    ],
  },
  {
    id: 'US-0218', section: 'join', page: 'Join form', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Join with a friend’s referral code',
    as: 'invited friend', want: 'my friend’s code to be on my account', soThat: 'they get their reward and I get mine',
    today: 'There’s a Referral code field, but the code isn’t used and a friend’s ?RAF= link doesn’t fill it in.',
    criteria: [
      'Opening a friend’s link (…/?RAF=code) fills in the referral code.',
      'I can also type it under Referral code; a wrong code says so.',
      'The account is linked to my friend when it’s created.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0219', section: 'join', page: 'Verify your account', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Get my code by email or SMS',
    as: 'visitor', want: 'to choose how my code reaches me', soThat: 'I verify in the way that suits me',
    criteria: [
      'After Join, the code goes to my email.',
      'I can switch to SMS: country picker with dial codes, then my mobile number (optional).',
    ],
  },
  {
    id: 'US-0220', section: 'join', page: 'Verify your account', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Type or paste my 5-digit code',
    as: 'visitor', want: 'a code box that’s easy to fill', soThat: 'verifying takes seconds',
    criteria: [
      'Five boxes; pasting fills them all; Backspace goes back a box; arrow keys move.',
      '“Enter the 5-digit code” until it’s complete. The demo shows its code (12345).',
    ],
  },
  {
    id: 'US-0221', section: 'join', page: 'Verify your account', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Get a new code',
    as: 'visitor', want: 'to ask for another code', soThat: 'I’m not stuck if it didn’t arrive',
    criteria: [
      '“Resend code” under the code boxes.',
    ],
  },
  {
    id: 'US-0222', section: 'join', page: 'Verify your account', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Pick a valid nickname',
    as: 'visitor', want: 'to know straight away if my nickname works', soThat: 'I don’t get rejected at the end',
    criteria: [
      'Rules: 3–20 characters, letters, numbers and _ only, no spaces.',
      'Errors show as I type (“No spaces”, “At least 3 characters”…).',
    ],
  },
  {
    id: 'US-0223', section: 'join', page: 'Verify your account', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Leave before verifying without half an account',
    as: 'visitor', want: 'closing at the verify step to leave nothing behind', soThat: 'I can come back and start clean',
    criteria: [
      'Closing during Verify doesn’t create the account.',
    ],
  },
  {
    id: 'US-0224', section: 'join', page: 'Welcome', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Be welcomed by my nickname',
    as: 'new player', want: 'the welcome to use the nickname I just picked', soThat: 'it feels like it’s mine',
    today: 'The full name isn’t asked at join, so the welcome reads “Welcome, there!”.',
    criteria: [
      '“Welcome, <nickname>! Your account is ready.”',
    ],
  },
  {
    id: 'US-0225', section: 'join', page: 'Welcome', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Know my activation link was sent',
    as: 'new player', want: 'to see where my activation link went', soThat: 'I know to check my inbox',
    criteria: [
      'The welcome step says “Activation link sent to” my email.',
    ],
  },
  {
    id: 'US-0226', section: 'join', page: 'Login form', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Log in with my email or customer ID',
    as: 'returning player', want: 'to log in with either my email or my customer ID', soThat: 'I don’t need to remember which',
    criteria: [
      'One field takes an email or a customer ID; password needs at least 6 characters.',
      'Log in stays disabled until both are filled.',
    ],
    journeys: [{ id: 'log-in' }],
  },
  {
    id: 'US-0227', section: 'join', page: 'Login form', status: 'gap', version: 'v1', href: '/?v=1',
    title: 'Reset a forgotten password',
    as: 'returning player', want: 'to reset my password from the login form', soThat: 'I can get back into my account',
    today: '“Forgot password?” does nothing.',
    criteria: [
      '“Forgot password?” asks for my email and sends a reset link.',
      'The link lets me set a new password and logs me in.',
    ],
  },
  {
    id: 'US-0228', section: 'join', page: 'Login form', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Log in with Google, Telegram or Kick',
    as: 'returning player', want: 'to log in with the account I used to join', soThat: 'I don’t need a password',
    criteria: [
      '“Other options” opens a menu above the button: Google, Telegram, Kick.',
      'Picking one logs me in after a moment and shows the Daily Spin.',
    ],
    journeys: [{ id: 'sign-up-social' }],
  },
  {
    id: 'US-0229', section: 'join', page: 'Session', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Stay logged in after a refresh',
    as: 'player', want: 'to stay logged in when I refresh or change page', soThat: 'I don’t log in again and again',
    criteria: [
      'Being logged in, my nickname and account ID survive a refresh and moving between pages on this browser.',
    ],
  },
  {
    id: 'US-0230', section: 'join', page: 'Account menu', status: 'live', version: 'v1', href: '/?v=1',
    title: 'Log out',
    as: 'player', want: 'to log out from my account menu', soThat: 'nobody else can use my account on this device',
    criteria: [
      'LogOut at the bottom of the account menu logs me out and closes the menu.',
      'My last game and favourites come back when I log in again on this browser.',
    ],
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

  {
    id: 'US-0231', section: 'cashier', page: 'Wallet', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Open my wallet from my balance',
    as: 'logged-in player', want: 'my balance in the header to open the wallet', soThat: 'depositing is always one tap away',
    criteria: [
      'The header shows my balance with cents; it rolls up or down when it changes.',
      'Tapping it opens the wallet; tapping again closes it.',
      'Desktop: a panel on the right. Phone: a sheet with a drag handle. Esc closes it.',
    ],
    journeys: [{ id: 'first-deposit' }],
  },
  {
    id: 'US-0232', section: 'cashier', page: 'Wallet · Crypto', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Pick the coin I hold',
    as: 'player', want: 'to deposit with the coin I already have', soThat: 'I don’t need to convert first',
    criteria: [
      '18 coins: Bitcoin, Ethereum, Litecoin, USD Coin, Tether, Ripple, Avalanche, Cardano, Stellar, Dogecoin, Polygon, Bitcoin Cash, Shiba, Solana, Binance Coin, Tron, Trump Coin, Scor.',
      '“Select Crypto” switches coin from the deposit screen.',
    ],
  },
  {
    id: 'US-0233', section: 'cashier', page: 'Wallet · Crypto', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Scan or copy my deposit address',
    as: 'player', want: 'a QR code and an address I can copy', soThat: 'I can pay from my phone wallet or exchange',
    criteria: [
      'A QR code on a white plate and the address with a copy button (“Copied” when done).',
      'Min. Deposit: $10 USD.',
    ],
  },
  {
    id: 'US-0234', section: 'cashier', page: 'Wallet · Crypto', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Work out how much crypto to send',
    as: 'player', want: 'to type dollars and see the coin amount', soThat: 'I send the right amount',
    criteria: [
      'A converter: type USD, see the amount in the chosen coin.',
    ],
  },
  {
    id: 'US-0235', section: 'cashier', page: 'Wallet · Crypto', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Learn how to buy crypto',
    as: 'player new to crypto', want: 'help buying crypto', soThat: 'I can still deposit if I don’t own any',
    criteria: [
      '“Get Started Here” opens the crypto tutorial in a new tab.',
    ],
  },
  {
    id: 'US-0236', section: 'cashier', page: 'Wallet · Crypto', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Keep following my deposit when I close the wallet',
    as: 'player', want: 'to see my deposit’s progress even after closing the wallet', soThat: 'I can browse while it confirms',
    criteria: [
      'Closing the wallet mid-deposit moves the progress into a toast under my balance (one toast, one sound).',
      'Opening the wallet shows it inside again.',
      'The progress toast stays until the deposit lands.',
    ],
    journeys: [{ id: 'first-deposit' }],
  },
  {
    id: 'US-0237', section: 'cashier', page: 'Deposit credited', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Use my free spins straight after depositing',
    as: 'new player', want: 'a next step when my deposit lands', soThat: 'I start playing right away',
    criteria: [
      'Use Free Spins opens the free-spins game; Discover opens the casino lobby.',
    ],
    journeys: [{ id: 'welcome-bonus' }],
  },
  {
    id: 'US-0238', section: 'cashier', page: 'Wallet', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See my welcome offer in the wallet',
    as: 'new player', want: 'my welcome offer in front of me when I first open the wallet', soThat: 'I know what my first deposit gets me',
    criteria: [
      'After joining, a welcome offer card floats in the wallet until I dismiss it or a deposit lands.',
    ],
    journeys: [{ id: 'welcome-bonus' }],
  },
  {
    id: 'US-0239', section: 'cashier', page: 'Wallet · Credit Card', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Give billing details once, before my first card deposit',
    as: 'player', want: 'to enter my billing details once', soThat: 'card deposits go through',
    criteria: [
      'First card deposit asks: first and last name, address (with suggestions), city, state, zip, mobile.',
      'Back returns to the wallet; Update Info opens the card deposit; the details are kept for next time.',
    ],
  },
  {
    id: 'US-0240', section: 'cashier', page: 'Wallet · Credit Card', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Choose one of my saved cards',
    as: 'player', want: 'to pick which card to use', soThat: 'I don’t type my card every time',
    criteria: [
      'A card picker lists my saved cards with their brand; the chosen one is ticked.',
      'It closes on a click outside.',
    ],
  },
  {
    id: 'US-0241', section: 'cashier', page: 'Wallet · Credit Card', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Add a new card',
    as: 'player', want: 'to add a card in one short form', soThat: 'I can pay with a new card',
    criteria: [
      '“Add new card”: number, expiry (MM/YY), CVC, name on card (filled from my profile).',
      'Saving selects it; Back returns to my cards.',
    ],
  },
  {
    id: 'US-0242', section: 'cashier', page: 'Wallet · Credit Card', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Pick a quick amount',
    as: 'player', want: 'amount shortcuts', soThat: 'I deposit in two taps',
    criteria: [
      '$25, $50, $100 and $500 chips, or type an amount; the amount field is ready to type.',
    ],
  },
  {
    id: 'US-0243', section: 'cashier', page: 'Wallet · Credit Card', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See the card fee before I pay',
    as: 'player', want: 'to see the total with fees before paying', soThat: 'there are no surprises',
    criteria: [
      'TOTAL AMOUNT includes the 9.75% card fee.',
      '“Min. $25 / Max. $500”; Deposit is disabled outside that range.',
    ],
  },
  {
    id: 'US-0244', section: 'cashier', page: 'Wallet · Credit Card', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Follow my card deposit',
    as: 'player', want: 'to see my card deposit go through', soThat: 'I know it worked',
    criteria: [
      'A single progress in plain words, with amount, card and status, until it’s credited.',
    ],
  },
  {
    id: 'US-0245', section: 'cashier', page: 'Wallet · Others', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Deposit by bank wire, eCheck or MoneyGram',
    as: 'player', want: 'to deposit with a method other than crypto or card', soThat: 'I can play even without either',
    today: 'Others lists eight methods, but picking one only highlights it.',
    criteria: [
      'Picking Bank Wire, eCheck, MoneyGram, Money Order, Wire Transfer, QBdirect, Check by Courier or AstroPay shows its steps and limits.',
    ],
  },
  {
    id: 'US-0246', section: 'cashier', page: 'Wallet · Withdraw', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Withdraw my winnings',
    as: 'player', want: 'to take my money out from the wallet', soThat: 'I get paid when I win',
    today: 'Withdraw shows “Redirecting to Cashier…”; both Cancel and “Ok, Got It” just close it.',
    criteria: [
      'Withdraw shows my withdrawable balance and methods (crypto first).',
      'I see fees, limits and how long it takes before I confirm.',
      'The request shows in Payments as pending until paid.',
    ],
  },
  {
    id: 'US-0247', section: 'cashier', page: 'Wallet · Withdraw', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Follow my withdrawal',
    as: 'player', want: 'to see where my withdrawal is', soThat: 'I don’t need to contact support',
    today: 'There’s no withdrawal flow, so nothing to follow.',
    criteria: [
      'A tracker like the deposit one: requested, approved, sent.',
      'A notification when it’s paid.',
    ],
  },
  {
    id: 'US-0248', section: 'cashier', page: 'Wallet', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'The wallet opens when I try to play with $0',
    as: 'player', want: 'to be sent to deposit when my balance is empty', soThat: 'I’m not dropped into a game I can’t play',
    criteria: [
      'Opening a cash game with $0 opens the wallet instead (free spins still open the game).',
    ],
    journeys: [{ id: 'launch-game' }],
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

  {
    id: 'US-0249', section: 'rewards', page: 'VIP Hub', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Open the VIP Hub from anywhere',
    as: 'player', want: 'to reach my rewards from wherever I am', soThat: 'claiming is never a hunt',
    criteria: [
      'The crown in the header, the VIP Hub row at the bottom of every sidebar, the account menu and the homepage progress card all open it.',
      'Desktop: a panel on the right with ×. Phone: a sheet with a drag handle. Esc and tapping outside close it.',
    ],
    journeys: [{ id: 'rewards' }],
  },
  {
    id: 'US-0250', section: 'rewards', page: 'VIP Hub', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Know when I have something to claim',
    as: 'player', want: 'a sign when rewards are waiting', soThat: 'I don’t miss them',
    criteria: [
      'The crown turns gold with a count (9+ past nine); its label reads “VIP Hub, 2 rewards ready to claim”.',
      'The crown wobbles when rakeback lands.',
      'The VIP Hub row in the account menu shows the same count.',
    ],
  },
  {
    id: 'US-0251', section: 'rewards', page: 'VIP Hub', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Move between the hub’s tabs',
    as: 'player', want: 'tabs for each kind of reward', soThat: 'I find the one I want',
    criteria: [
      'Tabs: VIP, $25k Daily Race, Missions, Cash Drop Code, Benefits.',
      'A pill slides to the tab I pick; desktop has previous/next chevrons, phones swipe.',
    ],
  },
  {
    id: 'US-0252', section: 'rewards', page: 'VIP Hub · VIP', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See every reward and what unlocks it',
    as: 'player', want: 'to see all rewards, including locked ones', soThat: 'I know what I’m playing towards',
    criteria: [
      'Rows: Daily Spin, Casino Rakeback, Refer a Friend, Monthly Reloads, Post-Monthly Reload, Weekly Boost, Monthly Boost, Post-Monthly Boost, Birthday Reward.',
      'Locked rows say which tier unlocks them (Weekly Boost at Silver, Monthly Boost at Platinum); info tips explain each.',
    ],
  },
  {
    id: 'US-0253', section: 'rewards', page: 'VIP Hub · VIP', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Watch a claim land in my balance',
    as: 'player', want: 'claiming to feel like getting paid', soThat: 'I notice the money arrive',
    criteria: [
      'Claim → confetti and a sound, then a toast, then my balance rolls up (about 3s in all).',
      'The toast also goes into my notifications.',
    ],
    journeys: [{ id: 'rewards' }],
  },
  {
    id: 'US-0254', section: 'rewards', page: 'VIP Hub · VIP', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Rewards when I’m logged out',
    as: 'visitor', want: 'to see the rewards before I join', soThat: 'I know what I’d get',
    criteria: [
      'Logged out, the hub lists the rewards with Log in on each; there’s no progress card.',
    ],
  },
  {
    id: 'US-0255', section: 'rewards', page: 'VIP Hub · VIP', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Claim my level-up bonus',
    as: 'player', want: 'my level-up bonus right under my progress', soThat: 'I see it the moment I level up',
    criteria: [
      'After reaching Silver, a Level Up Bonus row sits under the progress card.',
      'It disappears once claimed.',
    ],
    journeys: [{ id: 'vip-level-up' }],
  },
  {
    id: 'US-0256', section: 'rewards', page: 'VIP Hub · Birthday', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Add my birthday for a birthday reward',
    as: 'player', want: 'to give my birthday in the hub', soThat: 'I get a reward on the day',
    criteria: [
      'Birthday Reward sits at the bottom and asks for MM / DD / YY; each box moves on after two digits and won’t take impossible dates.',
      'After saving, a countdown shows until my birthday; I can only claim on the day.',
      'The date is kept for KYC later.',
    ],
  },
  {
    id: 'US-0257', section: 'rewards', page: 'VIP progress', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Move toward my next tier as I play',
    as: 'player', want: 'to see my progress grow with every session', soThat: 'I want to keep playing',
    criteria: [
      'Every cash session adds 20% (five sessions from Bronze to Silver).',
      'The same progress shows in the hub, the casino banner and the homepage hero, with “Just now” under it.',
    ],
    journeys: [{ id: 'vip-level-up' }],
  },
  {
    id: 'US-0258', section: 'rewards', page: 'Casino Rakeback', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Watch rakeback build as I play',
    as: 'player', want: 'to see rakeback added after each session', soThat: 'I know it’s working',
    criteria: [
      'Closing a cash game adds rakeback ($1.72 in the demo); coins fly from the game tile to the crown.',
      'The Casino Rakeback row in the hub becomes claimable.',
    ],
    journeys: [{ id: 'rakeback' }],
  },
  {
    id: 'US-0259', section: 'rewards', page: 'VIP Hub · Daily Race', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See my place in the Daily Race',
    as: 'player', want: 'to see where I am in today’s race', soThat: 'I know how far I am from a prize',
    criteria: [
      'A countdown to the end of the race.',
      'The leaderboard lists rank, player, wagered and prize, with pages.',
      'Logged in, my own row (with my nickname) is pinned at the bottom.',
    ],
  },
  {
    id: 'US-0260', section: 'rewards', page: 'VIP Hub · Missions', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Pick up missions',
    as: 'player', want: 'missions with clear goals', soThat: 'I have a reason to try new games',
    criteria: [
      'Missions for casino and sports, filterable All / Casino / Sports.',
      'Each shows art, title, the goal, progress (“37 / 100”) and a progress bar; T&Cs link at the bottom.',
    ],
  },
  {
    id: 'US-0261', section: 'rewards', page: 'VIP Hub · Missions', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Claim a finished mission',
    as: 'player', want: 'to claim a mission’s reward when it’s done', soThat: 'I get paid for finishing it',
    criteria: [
      'A finished mission shows “Claim $10”; claiming runs the usual celebration and adds the cash.',
      'Logged out, the button opens Log in.',
    ],
  },
  {
    id: 'US-0262', section: 'rewards', page: 'VIP Hub · Missions', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Mission progress moves when I play',
    as: 'player', want: 'my mission progress to go up as I play', soThat: 'missions feel real',
    today: 'Progress never changes; Chicken stays at 37 / 100 however much I play.',
    criteria: [
      'Playing the mission’s game moves its progress.',
    ],
  },
  {
    id: 'US-0263', section: 'rewards', page: 'VIP Hub · Missions', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'A claimed mission stays claimed',
    as: 'player', want: 'a claimed mission to stay claimed', soThat: 'I can’t claim it twice and I can see what I’ve done',
    today: 'Switching tab or closing the hub resets missions, so a claimed mission is claimable again.',
    criteria: [
      'After claiming, it shows Claimed for good.',
    ],
  },
  {
    id: 'US-0264', section: 'rewards', page: 'VIP Hub · Cash Drop Code', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Redeem a Cash Drop Code',
    as: 'player', want: 'to enter a code and get paid', soThat: 'I can use codes from Telegram',
    criteria: [
      'Type the code, then Claim Now or Enter; “Code accepted — reward added.” or “Invalid code. Try again.”.',
      'Logged out, it opens Log in. Terms & Conditions sits under it.',
    ],
  },
  {
    id: 'US-0265', section: 'rewards', page: 'VIP Hub · Cash Drop Code', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Each code works once',
    as: 'player', want: 'each code to pay once, while it lasts', soThat: 'drops are fair',
    today: 'Any code of four or more characters is accepted, as often as I like.',
    criteria: [
      'A used or expired code says so.',
      'Codes are first come, first served, as the promo says.',
    ],
  },
  {
    id: 'US-0266', section: 'rewards', page: 'VIP Hub · Benefits', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'See my VIP benefits',
    as: 'player', want: 'a list of what my tier gives me', soThat: 'I know why to level up',
    today: 'The Benefits tab is empty.',
    criteria: [
      'Benefits lists each tier’s perks and marks mine.',
    ],
  },
  {
    id: 'US-0267', section: 'rewards', page: 'Instant VIP Match', status: 'live', version: 'v1', href: '/promotions?v=1',
    title: 'Match my VIP status from another site',
    as: 'player from another site', want: 'my VIP level from elsewhere to count here', soThat: 'I don’t start again from Bronze',
    criteria: [
      'Instant VIP Match opens a chat with Laura asking where I play (“Tell us where you play…”).',
      'My reply is acknowledged in the chat.',
    ],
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

  {
    id: 'US-0268', section: 'promotions', page: 'Refer-A-Friend', status: 'live', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Copy my referral link',
    as: 'player', want: 'to copy my personal link', soThat: 'I can paste it anywhere',
    criteria: [
      '“Share to Link” shows my link (…/?RAF=code) with Copy.',
      'Copy turns into “Copied” for a moment.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0269', section: 'promotions', page: 'Refer-A-Friend', status: 'live', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Post my link on X',
    as: 'player', want: 'to post my link on X in one click', soThat: 'my followers can join',
    criteria: [
      'The X button opens a new post with my link and a short message.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0270', section: 'promotions', page: 'Refer-A-Friend', status: 'live', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Email my link to a friend',
    as: 'player', want: 'to send my link to a friend by email', soThat: 'they get a personal invite',
    criteria: [
      '“Share to email”: First Name* and Email*; Send is disabled until both are filled.',
      'Send turns into “Sent”; editing a field makes it Send again.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0271', section: 'promotions', page: 'Refer-A-Friend', status: 'gap', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'My friend actually receives my invite',
    as: 'player', want: 'my email invite to reach my friend and be counted', soThat: 'I know who I’ve invited',
    today: 'Send only changes to “Sent”: no email goes out, nothing is recorded, and Referrals Sent stays at 79.',
    criteria: [
      'The email arrives with my name and link.',
      'It shows in my referrals as Invited, and Referrals Sent goes up by one.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0272', section: 'promotions', page: 'Refer-A-Friend', status: 'gap', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Share my link on the apps I use',
    as: 'player on a phone', want: 'to share my link to WhatsApp, Telegram or text', soThat: 'I can invite friends where we talk',
    today: 'Only X and email are offered.',
    criteria: [
      'On phones, Share opens the phone’s share sheet.',
      'Desktop offers Telegram and WhatsApp as well as X and email.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0273', section: 'promotions', page: 'Refer-A-Friend', status: 'gap', version: 'v1', href: '/?RAF=7NNSD1Q5&v=1',
    title: 'My friend lands on an invite from me',
    as: 'invited friend', want: 'my friend’s link to show who invited me and what I get', soThat: 'I trust it and join',
    today: 'The ?RAF= part of the link is ignored; my friend lands on the normal homepage.',
    criteria: [
      'Opening a referral link shows the inviter’s nickname and the offer.',
      'Join is one tap away with the code already filled in.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0274', section: 'promotions', page: 'Refer-A-Friend', status: 'gap', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'See my friend join',
    as: 'player', want: 'to see when someone joins with my link', soThat: 'I know my invite worked',
    today: 'The referrals table is fixed demo data; nobody new ever appears.',
    criteria: [
      'They appear in my referrals as Pending with the date they registered.',
      'Joined goes up by one; I get a notification.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0275', section: 'promotions', page: 'Refer-A-Friend', status: 'gap', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Earn when my friend deposits and plays',
    as: 'player', want: 'commission when my friend deposits and bets', soThat: 'inviting friends pays me',
    today: 'Rows never change, and commission isn’t tied to what friends do.',
    criteria: [
      'Their row shows Deposited and Wagered as they play.',
      'At 10% of their qualifying wagers, commission builds and the row turns from Pending to Earned.',
      'The claimable amount goes up and the crown shows a reward to claim.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0276', section: 'promotions', page: 'Refer-A-Friend', status: 'gap', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Earn from friends, not from sharing',
    as: 'player', want: 'commission to come from friends who play', soThat: 'the numbers mean something',
    today: 'Copying the link, emailing it or posting on X makes a commission claimable at once.',
    criteria: [
      'Copying, emailing or posting my link earns nothing by itself.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0277', section: 'promotions', page: 'Refer-A-Friend', status: 'live', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'See my referral totals',
    as: 'player', want: 'my referral totals at a glance', soThat: 'I know how I’m doing',
    criteria: [
      'Three stats: Referrals Sent, Joined, Lifetime Commission.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0278', section: 'promotions', page: 'Refer-A-Friend', status: 'gap', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Totals that add up',
    as: 'player', want: 'the totals to match my referrals', soThat: 'I can trust them',
    today: 'Joined says 10 while the table lists 24 friends; Lifetime Commission says $20,000 while the rows add up to about $100.',
    criteria: [
      'Joined equals the friends listed; Lifetime Commission equals the commission in the table.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0279', section: 'promotions', page: 'Refer-A-Friend', status: 'live', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'See every friend I referred',
    as: 'player', want: 'a list of everyone I referred', soThat: 'I can see who’s playing',
    criteria: [
      'Columns: Name, Registered, VIP, Deposited, Wagered, Rate (10%), Claimed, Commission.',
      'Commission shows Pending (amber) or the amount earned (green).',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0280', section: 'promotions', page: 'Refer-A-Friend', status: 'live', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Search, filter and sort my referrals',
    as: 'player', want: 'to find a referral quickly', soThat: 'I can follow up on one friend',
    criteria: [
      'Search by name.',
      'Filter: All, Pending, Earned, Joined. Sort: Newest, Oldest, Commission, Wagered.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0281', section: 'promotions', page: 'Refer-A-Friend', status: 'live', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Page through my referrals',
    as: 'player', want: 'pages when I have many referrals', soThat: 'the list stays readable',
    criteria: [
      'Rows per page and previous/next under the table.',
    ],
  },
  {
    id: 'US-0282', section: 'promotions', page: 'Refer-A-Friend', status: 'live', version: 'v1', href: '/promotions/refer-a-friend?v=1',
    title: 'Claim my commission',
    as: 'player', want: 'to claim what I’ve earned', soThat: 'my commission becomes cash',
    criteria: [
      'The Claim card shows the amount; Claim → Claiming… → the usual celebration, then Claimed.',
      'The same commission can be claimed from the Refer a Friend row in the VIP Hub.',
    ],
    journeys: [{ id: 'refer-a-friend' }],
  },
  {
    id: 'US-0283', section: 'promotions', page: 'Promotions', status: 'live', version: 'v1', href: '/promotions?v=1',
    title: 'Filter promotions by type',
    as: 'player', want: 'to see only the promotions I care about', soThat: 'I find a relevant offer fast',
    criteria: [
      'Pills: All, VIP Rewards, Deposit, Sports, Casino, Poker, Racebook, Esports; a red pill slides to my choice.',
      'A link with ?filter=poker opens with that pill on.',
    ],
  },
  {
    id: 'US-0284', section: 'promotions', page: 'Promotions', status: 'gap', version: 'v1', href: '/promotions?filter=poker&v=1',
    title: 'Sports, poker, racebook and esports promotions',
    as: 'player', want: 'promotions for sports, poker, racebook and esports', soThat: 'there’s something for me outside the casino',
    today: 'Sports, Poker, Racebook and Esports all show “No promotions in this category yet.” Poker’s “Deposit Promotions” lands there.',
    criteria: [
      'Each of these filters lists its promotions.',
    ],
  },
  {
    id: 'US-0285', section: 'promotions', page: 'Promotion page', status: 'live', version: 'v1', href: '/promotions?promo=casino-rakeback&v=1',
    title: 'Open a promotion’s details',
    as: 'player', want: 'to read a promotion in full', soThat: 'I know how to get it',
    criteria: [
      'Tapping a card opens its page over the lobby: banner, how-it-works steps, video and terms.',
      'A skeleton shows while it loads; × or Esc closes it.',
    ],
  },
  {
    id: 'US-0286', section: 'promotions', page: 'Promotion page', status: 'live', version: 'v1', href: '/promotions?promo=casino-rakeback&v=1',
    title: 'Send someone a promotion',
    as: 'player', want: 'a link that opens one promotion', soThat: 'I can share a deal with a friend',
    criteria: [
      'Opening a promotion adds ?promo=<id> to the address; that link opens it directly.',
      'Closing removes it without reloading the page.',
    ],
  },
  {
    id: 'US-0287', section: 'promotions', page: 'Promotion page', status: 'live', version: 'v1', href: '/promotions?promo=diner-deposit&v=1',
    title: 'Act on a promotion from its page',
    as: 'player', want: 'the button on a promotion to take me to it', soThat: 'I get the deal without searching',
    criteria: [
      'Depending on the promotion, the button opens the wallet, a VIP Hub tab, the VIP match chat, another page or an outside link.',
      'The promotion closes first.',
    ],
  },
  {
    id: 'US-0288', section: 'promotions', page: 'Promotion page', status: 'live', version: 'v1', href: '/promotions?promo=diner-deposit&v=1',
    title: 'Read a promotion’s terms',
    as: 'player', want: 'the terms tucked away but easy to open', soThat: 'the page stays short',
    criteria: [
      'Terms are collapsed under a heading and open on tap.',
      'Video blocks play in place.',
    ],
  },
  {
    id: 'US-0289', section: 'promotions', page: 'Promotions', status: 'live', version: 'v1', href: '/promotions?v=1',
    title: 'Jump into the main offers from the banners',
    as: 'player', want: 'the big offers at the top of Promotions', soThat: 'I act on them straight away',
    criteria: [
      'Banners: VIP progress, Daily Races and offer cards.',
      '100 Welcome Free Spins opens the wallet, Instant VIP Match opens Laura’s chat, Casino Rakeback opens the VIP Hub.',
    ],
  },
  {
    id: 'US-0290', section: 'promotions', page: 'My Bonus', status: 'live', version: 'v1', href: '/promotions/my-bonus?v=1',
    title: 'Switch between casino and sports bonuses',
    as: 'player', want: 'my casino and sports bonuses kept apart', soThat: 'each list makes sense',
    criteria: [
      'Casino opens first; Casino | Sports switches.',
      'An (i) button explains My Bonus.',
    ],
  },
  {
    id: 'US-0291', section: 'promotions', page: 'My Bonus', status: 'live', version: 'v1', href: '/promotions/my-bonus?v=1',
    title: 'See my casino bonuses',
    as: 'player', want: 'my casino bonuses in one table', soThat: 'I know what I can still use',
    criteria: [
      'Columns: Name, Code, Bonus Fund, Expiry Date, Rollover, Free Spins, Action, More.',
      'More opens the row with the details.',
    ],
  },
  {
    id: 'US-0292', section: 'promotions', page: 'My Bonus', status: 'live', version: 'v1', href: '/promotions/my-bonus?v=1',
    title: 'Play a bonus’s game',
    as: 'player', want: 'to start a game my bonus works on', soThat: 'I use it before it expires',
    criteria: [
      'Action → “Pick a game” lists the eligible games; picking one launches it.',
      'Esc or a click outside closes the list.',
    ],
  },
  {
    id: 'US-0293', section: 'promotions', page: 'My Bonus', status: 'live', version: 'v1', href: '/promotions/my-bonus?v=1',
    title: 'See my sports bonuses',
    as: 'player', want: 'my sports bonuses with their rollover', soThat: 'I know what’s left to bet',
    criteria: [
      'Columns: Code, Amount, Rollover, Date, Status (badge), More.',
    ],
  },
  {
    id: 'US-0294', section: 'promotions', page: 'My Bonus', status: 'live', version: 'v1', href: '/promotions/my-bonus?v=1',
    title: 'Filter my sports bonuses',
    as: 'player', want: 'to filter sports bonuses', soThat: 'I find one quickly',
    criteria: [
      'Sort & Filters: Status, Date Range, Specific Date; Apply and Reset; “2 filters applied” under the button.',
      'Desktop: a panel on the right. Phone: a bottom drawer.',
    ],
  },
  {
    id: 'US-0295', section: 'promotions', page: 'My Bonus', status: 'gap', version: 'v1', href: '/promotions/my-bonus?v=1',
    title: 'Date filters change the list',
    as: 'player', want: 'the date filters to work', soThat: 'I can find last month’s bonus',
    today: 'Only Status changes the list; Date Range and Specific Date are ignored.',
    criteria: [
      'Date Range and Specific Date narrow the table.',
    ],
  },
  {
    id: 'US-0296', section: 'promotions', page: 'My Bonus', status: 'live', version: 'v1', href: '/promotions/my-bonus?v=1',
    title: 'Page through my bonuses',
    as: 'player', want: 'pages when I have many bonuses', soThat: 'the table stays readable',
    criteria: [
      'Rows per page and previous/next under each table.',
    ],
  },
  {
    id: 'US-0297', section: 'promotions', page: 'Contest', status: 'live', version: 'v1', href: '/promotions/contest?v=1',
    title: 'Browse contests',
    as: 'player', want: 'to see open contests and their prizes', soThat: 'I pick one worth entering',
    criteria: [
      'Each card: prize, title, a status tag (Closes in 20 min, Open, Pre-Sale, Opens, Ended), art, My Entries and an entry button (Free entry / $20 Entry).',
    ],
  },
  {
    id: 'US-0298', section: 'promotions', page: 'Contest', status: 'gap', version: 'v1', href: '/promotions/contest?v=1',
    title: 'Switch contest lobbies',
    as: 'player', want: 'the lobby tabs to change the list', soThat: 'I find squares, brackets or survivor pools',
    today: 'The tabs move the pill but the cards stay the same.',
    criteria: [
      'Main Lobby, My Entries, Squares Lobby, Bracket, Parlay, Survivor, Props and Help each show their own content.',
    ],
  },
  {
    id: 'US-0299', section: 'promotions', page: 'Contest', status: 'gap', version: 'v1', href: '/promotions/contest?v=1',
    title: 'Enter a contest',
    as: 'player', want: 'to enter from the card', soThat: 'I can play for the prize',
    today: 'Free entry and $20 Entry do nothing.',
    criteria: [
      'Free entry joins straight away; paid entries confirm the fee and take it from my balance.',
      'The card then shows View Entry.',
    ],
  },
  {
    id: 'US-0300', section: 'promotions', page: 'Contest', status: 'gap', version: 'v1', href: '/promotions/contest?v=1',
    title: 'See my contest entries',
    as: 'player', want: 'to see the contests I’ve entered', soThat: 'I can follow how I’m doing',
    today: 'My Entries and View Entry do nothing.',
    criteria: [
      'My Entries lists my entries with standings.',
    ],
  },
  {
    id: 'US-0301', section: 'promotions', page: 'Contest', status: 'gap', version: 'v1', href: '/promotions/contest?v=1',
    title: 'Read prizes and contests correctly',
    as: 'player', want: 'prizes written the usual way and different contests listed', soThat: 'I trust the page',
    today: 'Prizes read “$200.000”, and every card is “Bracket Road to Superbowl”.',
    criteria: [
      'Prizes read like $200,000.',
      'Each card is a different contest.',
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

  {
    id: 'US-0302', section: 'poker', page: 'Poker', status: 'live', version: 'v1', href: '/poker?v=1',
    title: 'Jump to a part of the poker page',
    as: 'player', want: 'the sidebar to take me to each part of the poker page', soThat: 'I find what I need fast',
    criteria: [
      'Start, Features, Getting Started and Integrity scroll the page to that section without reloading.',
      'The address gets the #section and that row lights up.',
    ],
  },
  {
    id: 'US-0303', section: 'poker', page: 'Poker', status: 'gap', version: 'v1', href: '/poker?v=1',
    title: 'Play poker in my browser',
    as: 'player', want: 'Play Online to open the poker client', soThat: 'I can play without installing anything',
    today: 'Play Online does nothing.',
    criteria: [
      'Play Online (hero and sidebar) opens poker in the browser; logged out it asks me to log in.',
    ],
  },
  {
    id: 'US-0304', section: 'poker', page: 'Poker', status: 'gap', version: 'v1', href: '/poker?v=1',
    title: 'Download the poker app for my device',
    as: 'player', want: 'the download for my device', soThat: 'I can play in the app',
    today: 'The download chips do nothing.',
    criteria: [
      'iOS, Android and Windows each start the right download or store page.',
      'On a phone, my own platform comes first.',
    ],
  },
  {
    id: 'US-0305', section: 'poker', page: 'Poker', status: 'live', version: 'v1', href: '/poker?v=1',
    title: 'Follow five steps to my first hand',
    as: 'new poker player', want: 'a short path from sign-up to my first hand', soThat: 'I know what to do next',
    criteria: [
      'Getting Started: 1 Create Account, 2 Deposit and Claim Bonus, 3 Login to the Poker App, 4 Create Nickname, 5 Transfer Funds and Play!',
      'Each step has a button: Sign Up Now, Deposit Promotions, Download Now, Play Online, How to Transfer.',
    ],
  },
  {
    id: 'US-0306', section: 'poker', page: 'Poker', status: 'gap', version: 'v1', href: '/poker?v=1',
    title: 'Each Getting Started button takes me there',
    as: 'new poker player', want: 'each step’s button to do its step', soThat: 'I can follow the steps here',
    today: 'Only Deposit Promotions works, and it lands on an empty Poker filter; the other four do nothing.',
    criteria: [
      'Sign Up Now opens Join; Download Now starts the download; Play Online opens poker; How to Transfer explains moving money.',
      'Deposit Promotions shows poker deposit offers.',
    ],
  },
  {
    id: 'US-0307', section: 'poker', page: 'Poker', status: 'gap', version: 'v1', href: '/poker?v=1',
    title: 'Move money to and from my poker wallet',
    as: 'player', want: 'to transfer between my main balance and poker', soThat: 'I can buy in at the tables',
    today: 'There’s no transfer, though Transactions has a Poker Transfer type.',
    criteria: [
      'A transfer form with both balances, the amount and confirm.',
      'Transfers show in Transactions as “Poker Transfer”.',
    ],
  },
  {
    id: 'US-0308', section: 'poker', page: 'Poker', status: 'gap', version: 'v1', href: '/poker?v=1',
    title: 'Pick my poker nickname',
    as: 'player', want: 'a nickname for the tables', soThat: 'other players know me by it',
    today: 'Step 4 mentions it, but there’s nowhere to set it.',
    criteria: [
      'Set it once, with the same rules as my site nickname, or reuse that one.',
    ],
  },
  {
    id: 'US-0309', section: 'poker', page: 'Poker', status: 'live', version: 'v1', href: '/poker?v=1',
    title: 'Trust that the tables are fair',
    as: 'player', want: 'to know how fair play is protected', soThat: 'I’m happy to play for real money',
    criteria: [
      'Integrity explains the Game Integrity team’s detection, investigations and action against rule breakers.',
    ],
  },
  {
    id: 'US-0310', section: 'poker', page: 'Poker', status: 'gap', version: 'v1', href: '/poker?v=1',
    title: 'Get poker help',
    as: 'player', want: 'the Poker Help Center', soThat: 'I can answer my own questions',
    today: 'The Poker Help Center button does nothing.',
    criteria: [
      'Poker Help Center opens poker help articles.',
    ],
  },
  {
    id: 'US-0311', section: 'poker', page: 'Poker', status: 'gap', version: 'v1', href: '/promotions?filter=poker&v=1',
    title: 'See poker promotions',
    as: 'player', want: 'poker offers from the poker page', soThat: 'I get a bonus for playing',
    today: 'Promotions opens every promotion; Deposit Promotions opens the Poker filter, which is empty.',
    criteria: [
      'The poker sidebar’s Promotions and Deposit Promotions open poker offers.',
    ],
  },
  {
    id: 'US-0312', section: 'poker', page: 'Poker', status: 'live', version: 'v1', href: '/poker?v=1',
    title: 'Poker on my phone',
    as: 'player on a phone', want: 'the poker page to fit my phone', soThat: 'I can download from it',
    criteria: [
      'The hero puts iOS and Android side by side; Windows sits in the download block.',
      'Poker has no bottom dock.',
    ],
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

  {
    id: 'US-0313', section: 'account', page: 'My Account', status: 'live', version: 'v1', href: '/account?v=1',
    title: 'Move between my account pages',
    as: 'player', want: 'to move between my account pages', soThat: 'I find each one quickly',
    criteria: [
      'Desktop sidebar: My Account, Bet History, Transactions, Payments, Security Central, Profile Settings.',
      'Phone: a pill sub-nav with the same pages; pages are fetched ahead so they open at once.',
      'Each page has an (i) that says what it’s for.',
    ],
  },
  {
    id: 'US-0314', section: 'account', page: 'My Account', status: 'live', version: 'v1', href: '/account?v=1',
    title: 'Copy my account ID',
    as: 'player', want: 'to copy my account ID', soThat: 'I can give it to support',
    criteria: [
      'My account ID (like B954663) sits under my name with a copy button; the tip says Copy, then Copied!',
      'The ID shows instead of my email anywhere on screen.',
    ],
  },
  {
    id: 'US-0315', section: 'account', page: 'My Account', status: 'live', version: 'v1', href: '/account?v=1',
    title: 'Deposit from My Account',
    as: 'player', want: 'Deposit right where I see my balance', soThat: 'I top up without leaving the page',
    criteria: [
      'Available Balance, Free Bet and VIP Level are at the top; Deposit opens the wallet.',
    ],
  },
  {
    id: 'US-0316', section: 'account', page: 'My Account', status: 'gap', version: 'v1', href: '/account?v=1',
    title: 'My Account shows my own figures',
    as: 'player', want: 'My Account to show my real free bet and level', soThat: 'it matches the rest of the site',
    today: 'My Account shows $500 Free Bet and Gold; the account menu shows $0.00 and Bronze; the VIP Hub shows my real tier.',
    criteria: [
      'Free Bet and VIP Level match the account menu and the VIP Hub.',
    ],
  },
  {
    id: 'US-0317', section: 'account', page: 'My Account', status: 'gap', version: 'v1', href: '/account?v=1',
    title: 'Withdraw from My Account',
    as: 'player', want: 'Withdraw to open withdrawals', soThat: 'I can cash out from here',
    today: 'Withdraw opens the wallet on Deposit.',
    criteria: [
      'Withdraw opens the wallet on Withdraw.',
    ],
  },
  {
    id: 'US-0318', section: 'account', page: 'Account desk', status: 'live', version: 'v1', href: '/account?v=1',
    title: 'See how I’m doing this period',
    as: 'player', want: 'my results for a period', soThat: 'I know if I’m up or down',
    criteria: [
      'Performance with a Period picker (Today and longer).',
      'A strip with my net result and the figures behind it.',
    ],
  },
  {
    id: 'US-0319', section: 'account', page: 'Account desk', status: 'live', version: 'v1', href: '/account?v=1',
    title: 'See where I rank',
    as: 'player', want: 'to see my place among the top players', soThat: 'I have something to chase',
    criteria: [
      'A Top 10 list with me in it, or me under it as “Outside top 10 · #n”, and how far I am from first.',
    ],
  },
  {
    id: 'US-0320', section: 'account', page: 'Account desk', status: 'live', version: 'v1', href: '/account?v=1',
    title: 'Look at a top player’s record',
    as: 'player', want: 'to open a player’s record', soThat: 'I can see what they play',
    criteria: [
      'Tapping a player opens their dossier with sections that fold.',
      'Games in it can be launched.',
    ],
  },
  {
    id: 'US-0321', section: 'account', page: 'Account desk', status: 'gap', version: 'v1', href: '/account?v=1',
    title: 'My own name on the account desk',
    as: 'player', want: 'the desk to call me by my name or nickname', soThat: 'it’s clearly my account',
    today: 'With no full name saved (every new account), the desk shows the same placeholder handle for everyone.',
    criteria: [
      'My nickname is used when no full name is saved.',
    ],
  },
  {
    id: 'US-0322', section: 'account', page: 'Account desk', status: 'live', version: 'v1', href: '/account?v=1',
    title: 'See my trends and biggest results',
    as: 'player', want: 'my most-played games and biggest wins and losses', soThat: 'I can go back to what works',
    criteria: [
      'My Trends shelves (arrows on desktop), Biggest wins and Biggest losses; tapping a game opens it.',
    ],
  },
  {
    id: 'US-0323', section: 'account', page: 'Account desk', status: 'live', version: 'v1', href: '/account?v=1',
    title: 'Preview my latest bets, transactions and payments',
    as: 'player', want: 'the latest of each on My Account', soThat: 'I don’t open three pages',
    criteria: [
      'Six rows each of Bet History, Transactions and Payments, with View all.',
    ],
  },
  {
    id: 'US-0324', section: 'account', page: 'Transactions', status: 'live', version: 'v1', href: '/account/transactions?v=1',
    title: 'Filter my transactions',
    as: 'player', want: 'to narrow my transactions', soThat: 'I find one quickly',
    criteria: [
      'Filters: product (SportsBook, Live Betting, Racebook, Esports, Contest, Casino, Poker, Payments), type (Wager, Deposit, Withdrawal, Poker Transfer, Adjustment…) and date range.',
      'Apply and Reset in a side panel (desktop) or bottom drawer (phone); the count of filters shows.',
    ],
  },
  {
    id: 'US-0325', section: 'account', page: 'Transactions', status: 'live', version: 'v1', href: '/account/transactions?v=1',
    title: 'Open a transaction’s details',
    as: 'player', want: 'the full details of a transaction', soThat: 'I can check it',
    criteria: [
      'More opens the row: Description, Type, Comment, Transaction ID, Accepted, Graded, Amount.',
    ],
  },
  {
    id: 'US-0326', section: 'account', page: 'Transactions', status: 'live', version: 'v1', href: '/account/transactions?v=1',
    title: 'Print a transaction',
    as: 'player', want: 'to print a transaction', soThat: 'I have a record',
    criteria: [
      'Print in the open row prints it.',
    ],
  },
  {
    id: 'US-0327', section: 'account', page: 'Transactions', status: 'live', version: 'v1', href: '/account/transactions?v=1',
    title: 'Page through my transactions',
    as: 'player', want: 'pages for a long history', soThat: 'the table stays readable',
    criteria: [
      'Rows per page and previous/next.',
    ],
  },
  {
    id: 'US-0328', section: 'account', page: 'Payments', status: 'live', version: 'v1', href: '/account/payments?v=1',
    title: 'Filter my payments',
    as: 'player', want: 'to filter deposits and withdrawals', soThat: 'I find a payment fast',
    criteria: [
      'Filters: Type and Date Range, in the same side panel / drawer as Transactions.',
    ],
  },
  {
    id: 'US-0329', section: 'account', page: 'Payments', status: 'live', version: 'v1', href: '/account/payments?v=1',
    title: 'Open a payment’s details',
    as: 'player', want: 'a payment’s full details', soThat: 'I can see fees and status',
    criteria: [
      'Table: Trace ID, Date, Type, Method, Descriptor, Total Amount.',
      'More opens: Trace ID, Date, Currency, Type, Method, Descriptor, Amount, Fee, Total and Status.',
    ],
  },
  {
    id: 'US-0330', section: 'account', page: 'Security Central', status: 'live', version: 'v1', href: '/account/security?v=1',
    title: 'Turn two-factor authentication on or off',
    as: 'player', want: 'to switch 2FA on', soThat: 'my account is harder to break into',
    criteria: [
      'Security Central shows 2FA as Enabled or Disabled with Enable 2FA / Disable 2FA.',
    ],
  },
  {
    id: 'US-0331', section: 'account', page: 'Security Recommendations', status: 'live', version: 'v1', href: '/account/security/recommendations?v=1',
    title: 'Follow security recommendations',
    as: 'player', want: 'a list of what to fix', soThat: 'I know my account is safe',
    criteria: [
      'Change password and Enable 2FA show as warnings; Review devices as fine.',
      'Enable turns 2FA on with “2-Factor Authentication enabled!” and the row says Done; Review opens Trusted Devices.',
    ],
  },
  {
    id: 'US-0332', section: 'account', page: 'Security', status: 'gap', version: 'v1', href: '/account/security?v=1',
    title: '2FA shows the same everywhere',
    as: 'player', want: '2FA to show the same on every security page', soThat: 'I’m not confused',
    today: 'Recommendations and Security Central keep their own 2FA switch, so turning it on in one leaves the other off.',
    criteria: [
      'Turning it on in one place shows it on in the other.',
    ],
  },
  {
    id: 'US-0333', section: 'account', page: 'Security', status: 'gap', version: 'v1', href: '/account/security?v=1',
    title: 'Change my password',
    as: 'player', want: 'to change my password', soThat: 'I can secure my account',
    today: 'Change Password on Security Central and Change on Recommendations do nothing.',
    criteria: [
      'Change Password asks for my current and new password, with the join rules.',
      'I’m told when it’s changed.',
    ],
  },
  {
    id: 'US-0334', section: 'account', page: 'Trusted Devices', status: 'live', version: 'v1', href: '/account/security/trusted-devices?v=1',
    title: 'See my trusted devices',
    as: 'player', want: 'the devices my account is used on', soThat: 'I spot one that isn’t mine',
    criteria: [
      'Desktop table: Device Name, Browser / OS, Last Seen, Location, Trust Date, Action.',
      'Phone: a list of Device Name and Last Seen; each opens to the rest.',
    ],
  },
  {
    id: 'US-0335', section: 'account', page: 'Trusted Devices', status: 'live', version: 'v1', href: '/account/security/trusted-devices?v=1',
    title: 'Remove a device',
    as: 'player', want: 'to remove a device I don’t trust', soThat: 'it can’t use my account',
    criteria: [
      'Remove asks to confirm in a dialog (Esc cancels); confirming removes it.',
      'With none left: “No trusted devices.”',
    ],
  },
  {
    id: 'US-0336', section: 'account', page: 'Profile Settings', status: 'gap', version: 'v1', href: '/account/settings?v=1',
    title: 'Profile shows my own details',
    as: 'player', want: 'Profile Settings to show what I gave', soThat: 'I can check it’s right',
    today: 'Profile Settings shows a demo person’s name and address, not mine.',
    criteria: [
      'My name, email, mobile, country, state, address, city and zip from join, the wallet and KYC.',
    ],
  },
  {
    id: 'US-0337', section: 'account', page: 'Profile Settings', status: 'gap', version: 'v1', href: '/account/settings?v=1',
    title: 'Edit my details',
    as: 'player', want: 'to update my mobile and address', soThat: 'my account stays correct',
    today: 'Profile Settings is read-only.',
    criteria: [
      'Edit beside each editable field; saving confirms.',
      'Name and date of birth changes go through support.',
    ],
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

  {
    id: 'US-0338', section: 'messages', page: 'Messenger', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Open the messenger',
    as: 'player', want: 'a messenger button on every page', soThat: 'help is always there',
    criteria: [
      'The launcher sits bottom right; it opens and minimises the messenger.',
      'Tabs: Home, Messages, Help. On phones it covers the dock while open.',
    ],
  },
  {
    id: 'US-0339', section: 'messages', page: 'Messenger', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Chat with Laura',
    as: 'player', want: 'to send a message', soThat: 'I get an answer without leaving the page',
    criteria: [
      '“Send us a message” opens a chat that starts “Hi, I’m Laura. Ask me where to find anything.”',
      'Enter sends, Shift+Enter adds a line; Send is off while empty or while Laura is typing (three dots).',
    ],
  },
  {
    id: 'US-0340', section: 'messages', page: 'Messenger', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Tap a suggested question',
    as: 'player', want: 'questions I can tap', soThat: 'I don’t have to type',
    criteria: [
      'A new chat offers: “Where is my rakeback?”, “What’s my Daily Race position?”, “Can I deposit with Solana?”.',
    ],
  },
  {
    id: 'US-0341', section: 'messages', page: 'Product tours', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Be shown where something is',
    as: 'player', want: 'Laura to show me, not just tell me', soThat: 'I learn where things live',
    criteria: [
      'Asking about rakeback, rewards, the Daily Race, poker, casino tournaments or deposits starts a guided tour.',
      'Laura replies first (“Casino Rakeback is in your VIP Hub. Here’s where to claim it.”).',
    ],
  },
  {
    id: 'US-0342', section: 'messages', page: 'Product tours', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Follow a guided tour',
    as: 'player', want: 'a tour that’s easy to follow', soThat: 'I don’t get lost halfway',
    criteria: [
      'A spotlight and a card with “1 of N”, Next and Back; Enter or → goes on, ← back, Esc ends.',
      'Tapping the highlighted thing moves on too; the tour opens the VIP Hub, wallet or menu itself.',
      'Steps that can’t be found are dropped so the count stays honest.',
    ],
  },
  {
    id: 'US-0343', section: 'messages', page: 'Product tours', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Ask if a coin is accepted',
    as: 'player', want: 'a straight answer about my coin', soThat: 'I know before I try',
    criteria: [
      'Naming one of 18 coins (e.g. Solana) → “Yes, we take Solana (SOL). Here’s where.” and a tour to it.',
      'Naming something we don’t take → “We don’t take … Here’s what we do take.”',
    ],
  },
  {
    id: 'US-0344', section: 'messages', page: 'Product tours', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See a tour again',
    as: 'player', want: 'to replay a tour', soThat: 'I can check again later',
    criteria: [
      'Laura’s message has “Show me again”.',
    ],
  },
  {
    id: 'US-0345', section: 'messages', page: 'Messenger', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'A real answer to other questions',
    as: 'player', want: 'an answer to anything I ask', soThat: 'I’m not left waiting',
    today: 'Anything else gets “Thanks. Someone from the team will reply here shortly.” and no reply comes.',
    criteria: [
      'Questions Laura can’t answer go to a person, with an expected reply time.',
      'The reply shows in Messages and as a notification.',
    ],
  },
  {
    id: 'US-0346', section: 'messages', page: 'Messenger', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Find help articles',
    as: 'player', want: 'help articles in the Help tab', soThat: 'I can sort things out myself',
    today: 'Help says “FAQs and support articles live here in the real product.”',
    criteria: [
      'Help lists and searches articles (deposits, withdrawals, bonuses, account).',
    ],
  },
  {
    id: 'US-0347', section: 'messages', page: '404', status: 'gap', version: 'v1', href: '/404?v=1',
    title: 'Reach support from a missing page',
    as: 'player', want: 'the support link on a missing page to open chat', soThat: 'I can ask where to go',
    today: 'The link looks for a chat button that doesn’t exist, so nothing happens.',
    criteria: [
      'The headset link opens the messenger.',
    ],
  },
  {
    id: 'US-0348', section: 'messages', page: 'Notifications', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Open my notifications',
    as: 'player', want: 'one inbox for everything that happened', soThat: 'I can catch up',
    criteria: [
      'Notifications in the account menu closes the menu and opens the inbox.',
      'Desktop: a panel with Back; phone: a sheet with a drag handle. Esc or tapping outside closes it.',
    ],
  },
  {
    id: 'US-0349', section: 'messages', page: 'Notifications', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See what’s unread',
    as: 'player', want: 'to see what I haven’t read', soThat: 'nothing slips by',
    criteria: [
      'A red dot on the avatar and a count beside Notifications in the account menu.',
      'Unread rows have a dot; All | Unread switches the list.',
    ],
  },
  {
    id: 'US-0350', section: 'messages', page: 'Notifications', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Read notifications by day',
    as: 'player', want: 'notifications grouped by when they happened', soThat: 'the list is easy to scan',
    criteria: [
      'Groups: Today, Yesterday, This week, Older.',
      'Times read “Just now”, “5 mins ago”, “2 hours ago”, “Yesterday”, “3 days ago”, then the date.',
    ],
  },
  {
    id: 'US-0351', section: 'messages', page: 'Notifications', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Mark notifications read',
    as: 'player', want: 'to clear what I’ve seen', soThat: 'the count means something',
    criteria: [
      'Tapping a row marks it read; its ⋯ menu has Mark as read; Mark all read is in the header.',
    ],
  },
  {
    id: 'US-0352', section: 'messages', page: 'Notifications', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Delete a notification',
    as: 'player', want: 'to remove one I don’t need', soThat: 'my inbox stays tidy',
    criteria: [
      '⋯ → Delete removes it.',
      'With none left: “No notifications yet”.',
    ],
  },
  {
    id: 'US-0353', section: 'messages', page: 'Notifications', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Every toast lands in my inbox',
    as: 'player', want: 'toasts I missed to be in my inbox', soThat: 'I can see them later',
    criteria: [
      'Claims, deposits, rakeback and low-balance toasts are added to notifications (not each deposit progress step).',
    ],
  },
  {
    id: 'US-0354', section: 'messages', page: 'Notifications', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Go from a notification to what it’s about',
    as: 'player', want: 'a notification to take me to its subject', soThat: 'I can act on it',
    today: 'Tapping a notification only marks it read.',
    criteria: [
      '“Deposit has arrived!” opens the wallet; “Casino Rakeback earned!” opens the VIP Hub, and so on.',
    ],
  },
  {
    id: 'US-0355', section: 'messages', page: 'Toasts', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'See it when something happens',
    as: 'player', want: 'a short message when money moves', soThat: 'I know what just happened',
    criteria: [
      'Toasts sit under my balance on desktop and bottom centre on phones.',
      'Hovering pauses the timer and its progress bar; × dismisses; opening a game closes it.',
      'A deposit-progress toast stays until the deposit lands.',
    ],
  },
  // ─── Navigation ──────────────────────────────────────────────
  {
    id: 'US-0065', section: 'navigation', page: 'Header', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Switch product from the header',
    as: 'player', want: 'to move between Casino, Sports, Poker and Promotions from the header', soThat: 'I can play what I feel like without hunting for it',
    criteria: [
      'On desktop the header shows Casino, Sports, Poker, Promotions and Other; the product I’m in is filled red.',
      'Tablets (768–1023px) show a shorter row: Casino, Sports, Poker, Promotions.',
      'Clicking the product I’m already in does nothing.',
      'Switching keeps the header in place and shows the destination’s skeleton, never the full-page loader.',
    ],
  },
  {
    id: 'US-0066', section: 'navigation', page: 'Phone dock', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Reach my most-used tools from the dock',
    as: 'player on a phone', want: 'a bottom dock with the tools for the product I’m in', soThat: 'the things I use most are one thumb away',
    criteria: [
      'Homepage and My Account: Casino · Sports.',
      'Casino: Search · Random · Favorite · Last Game.',
      'Sports: Search · My Bets · Betslip · Casino; the Betslip shows how many picks I have (99+ past 99).',
      'Promotions: Promos · My Bonus · Contest · Refer. Poker has no dock.',
      'Labels sit under the icons; the tapped item and the current page are highlighted.',
    ],
  },
  {
    id: 'US-0170', section: 'navigation', page: 'Sidebar', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Collapse the sidebar to a slim rail',
    as: 'player on desktop', want: 'to shrink the sidebar to icons only', soThat: 'the page gets more room when I know my way around',
    criteria: [
      'The ☰ button in the header switches the sidebar between 256px (icons and labels) and a 96px icon rail.',
      'The width eases in and out; the logo morphs from the wordmark to the lettermark.',
      'My choice is remembered on this browser: it stays collapsed after a refresh and on every page.',
    ],
  },
  {
    id: 'US-0171', section: 'navigation', page: 'Sidebar', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Know what an icon is on the collapsed rail',
    as: 'player on desktop', want: 'to see an icon’s name when the sidebar is collapsed', soThat: 'I don’t have to guess what each icon does',
    criteria: [
      'Hovering an icon on the rail shows its name in a tooltip to the right.',
      'Section headings (Top Leagues, Top Sports, A–Z) hide on the rail; every icon stays visible.',
      'The pulsing live dot on Live Betting still shows on the rail.',
    ],
  },
  {
    id: 'US-0172', section: 'navigation', page: 'Sidebar', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Fold away nav sections I don’t use',
    as: 'player', want: 'to collapse Top Leagues, Top Sports and A–Z', soThat: 'the sports I bet on sit near the top',
    criteria: [
      'Each headed section has a chevron; tapping it slides the list closed and turns the chevron.',
      'Tapping it again opens the section.',
      'On the collapsed rail the chevrons are hidden and every icon shows.',
    ],
  },
  {
    id: 'US-0173', section: 'navigation', page: 'Sidebar', status: 'gap', version: 'v1', href: '/sports?v=1',
    title: 'Keep my folded sections folded',
    as: 'player', want: 'sections I folded to stay folded', soThat: 'I set the sidebar up once',
    today: 'Each page mounts its own sidebar, so Top Leagues, Top Sports and A–Z open again on every page.',
    criteria: [
      'A folded section stays folded when I move to another page.',
      'It stays folded on my next visit.',
    ],
  },
  {
    id: 'US-0174', section: 'navigation', page: 'Sidebar', status: 'live', version: 'v1', href: '/sports?v=1',
    title: 'Stay where I was in a long sidebar',
    as: 'player', want: 'the sidebar to stay scrolled where I left it', soThat: 'I don’t lose my place in the A–Z list',
    criteria: [
      'Moving to another page keeps the sidebar’s scroll position (remembered per product for this visit).',
      'If the browser blocks storage, the sidebar starts at the top.',
    ],
  },
  {
    id: 'US-0175', section: 'navigation', page: 'Sidebar', status: 'live', version: 'v1', href: '/sports/basketball/nba?v=1',
    title: 'See which page I’m on',
    as: 'player', want: 'the sidebar to highlight the page I’m on', soThat: 'I always know where I am',
    criteria: [
      'The current page’s row is filled red.',
      'When several rows lead to one page (MLB, Top Sports › Baseball, A–Z › Baseball), only the one I clicked lights up.',
      'The most specific link wins: on /sports/basketball/nba, NBA is lit, not Basketball.',
    ],
  },
  {
    id: 'US-0176', section: 'navigation', page: 'Sidebar', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'A sidebar made for the product I’m in',
    as: 'player', want: 'the sidebar to show what matters in this product', soThat: 'I find things without leaving the page',
    criteria: [
      'Casino: Casino Lobby, Favorite, Play Random, Last Game Played, then Popular Games, Slots, Live Casino, Table Games, Video Poker, Specialty Games, Virtuals, Tournaments, Trends.',
      'Sports: Sports Home, My Bets, Live Betting, Casino, Odds Boosters, Same Game Parlay, Mega Parlay, Top Leagues, Top Sports, A–Z, Settings.',
      'Poker: Play Online, Download, Start, Features, Getting Started, Integrity, Promotions. Promotions: All Promotions, My Bonus, Contests, Refer A Friend, Get Telegram.',
      'My Account has its own list; VIP Hub is the last row everywhere else.',
    ],
  },
  {
    id: 'US-0177', section: 'navigation', page: 'Sidebar', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Jump into a game from the sidebar',
    as: 'player', want: 'to start a game straight from the sidebar', soThat: 'I can play in one tap',
    criteria: [
      'Play Random opens a random lobby game.',
      'Last Game Played shows my last game’s art and reopens it.',
      'Logged out, Last Game Played opens Log in.',
    ],
    journeys: [{ id: 'launch-game' }],
  },
  {
    id: 'US-0178', section: 'navigation', page: 'Sidebar', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Last Game Played before I’ve played',
    as: 'new player', want: 'Last Game Played to tell me what it’s for when I haven’t played yet', soThat: 'I don’t think the button is broken',
    today: 'Logged in with no game played, Last Game Played in the sidebar and on the dock does nothing when tapped.',
    criteria: [
      'With no game played, the row explains it (for example “Your last game shows here”) or offers a game.',
      'Tapping it never does nothing.',
    ],
  },
  {
    id: 'US-0179', section: 'navigation', page: 'Sidebar', status: 'gap', version: 'v1', href: '/sports?v=1',
    title: 'Every sidebar link goes somewhere real',
    as: 'player', want: 'each sidebar link to open its own page', soThat: 'I trust the navigation',
    today: 'Live Betting, Odds Boosters, Same Game Parlay, Mega Parlay and sports Settings land on Sports Home; Tournaments lands on the Casino lobby; Get Telegram reloads Promotions.',
    criteria: [
      'Live Betting, Odds Boosters, Same Game Parlay, Mega Parlay and Settings open their own pages or filtered views.',
      'Tournaments opens casino tournaments; Get Telegram opens the channel.',
      'Links that aren’t built yet are hidden rather than pointing somewhere else.',
    ],
  },
  {
    id: 'US-0180', section: 'navigation', page: 'Phone menu', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Open the menu on a phone or tablet',
    as: 'player on a phone', want: 'a full menu behind the ☰ button', soThat: 'I can reach every page from a small screen',
    criteria: [
      'Under 1024px, ☰ opens a drawer from the left with the logo and a close button.',
      'At the top: product tabs (Home, Casino, Live Casino, Sports, Live Betting, Poker, Promos, Esports, Racebook, Contests), the current one scrolled into view.',
      'Below: the same list as the desktop sidebar for the product I’m in, with foldable sections.',
      'The page behind stops scrolling while the menu is open.',
    ],
  },
  {
    id: 'US-0181', section: 'navigation', page: 'Phone menu', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Close the phone menu the way I expect',
    as: 'player on a phone', want: 'the menu to close when I’m done with it', soThat: 'it never gets in my way',
    criteria: [
      '× closes it; so does tapping the dimmed page beside it.',
      'Choosing anything in it (a page, a game, VIP Hub, Log in) closes it and does that thing.',
      'It slides back out to the left.',
    ],
  },
  {
    id: 'US-0182', section: 'navigation', page: 'Header', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Find Live Betting, Racebook, Contests and Esports',
    as: 'player on desktop', want: 'the other products in one menu', soThat: 'the header stays short',
    criteria: [
      '“Other” in the header opens a menu: Live Betting, Racebook, Contests, Esports.',
      'It closes on Esc, a click outside, or picking an item.',
    ],
  },
  {
    id: 'US-0183', section: 'navigation', page: 'Header', status: 'gap', version: 'v1', href: '/sports?v=1',
    title: 'Racebook, Esports and Live Betting have their own pages',
    as: 'player', want: 'Racebook, Esports and Live Betting to open their own products', soThat: 'I can bet on horses and esports',
    today: 'Racebook, Esports and Live Betting (Other menu and phone chips) all open Sports Home.',
    criteria: [
      'Each opens its own lobby.',
      'The chip or menu item for it lights up when I’m there.',
    ],
  },
  {
    id: 'US-0184', section: 'navigation', page: 'Product chips', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Switch product with chips on my phone',
    as: 'player on a phone', want: 'a row of product chips above the header', soThat: 'I can switch product without opening the menu',
    criteria: [
      'Under 1024px a chip row sits above the header: Home, Casino, Live Casino, Sports, Live Betting, Poker, Promos, Esports, Racebook, Contests.',
      'The current one is underlined red; Casino and Live Casino never light up together.',
      'A tapped chip shows a spinner until its page lands; tapping the current chip does nothing.',
    ],
  },
  {
    id: 'US-0185', section: 'navigation', page: 'Sticky header', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Keep the header in reach while I scroll',
    as: 'player on a phone', want: 'the header to stay at the top while the chips get out of the way', soThat: 'I have room to browse and can still switch product',
    criteria: [
      'Scrolling down, the chip row scrolls away and the header sticks at the top with the sub-nav under it.',
      'Scrolling up brings the chips back down; at the top of the page they sit in place.',
      'On desktop the header and sub-nav stay fixed while the page scrolls under them.',
    ],
  },
  {
    id: 'US-0186', section: 'navigation', page: 'Phone dock', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'The dock gets out of the way while I scroll',
    as: 'player on a phone', want: 'the dock to hide while I scroll down', soThat: 'I can see more of the page',
    criteria: [
      'The dock hides when I scroll down and comes back when I scroll up or reach the top.',
      'It’s hidden while the betslip or the messenger is open, so they sit flush at the bottom.',
    ],
  },
  {
    id: 'US-0187', section: 'navigation', page: 'Phone dock', status: 'gap', version: 'v1', href: '/sports?v=1',
    title: 'Search sports from the dock',
    as: 'player on a phone', want: 'the Search button on the sports dock to search', soThat: 'I can find a team or match fast',
    today: 'Search on the sports dock just opens Sports Home. (The casino dock’s Search does open casino search.)',
    criteria: [
      'Search opens a sports search (teams, leagues, events) over the page.',
      'Results open the event or league.',
    ],
  },
  {
    id: 'US-0188', section: 'navigation', page: 'Sub-nav', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Glide between categories with the sub-nav',
    as: 'player', want: 'a sub-nav that shows where I am in a product', soThat: 'moving between categories feels quick',
    criteria: [
      'Casino, Promotions and My Account (phone) have a pill sub-nav; a red pill slides to the item I tap and its label turns white once covered.',
      'The active item always scrolls into view.',
      'On phones the whole capsule swipes; on desktop chevrons appear when it overflows (never on touch).',
    ],
  },
  {
    id: 'US-0189', section: 'navigation', page: 'Page loading', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Pages open without a blank screen',
    as: 'player', want: 'the next page to start showing straight away', soThat: 'the site feels fast',
    criteria: [
      'Moving within a product keeps the current page painted until the next one lands.',
      'Moving to another product shows that page’s own skeleton (lobby shelves, tables) inside the same header.',
      'Sub-nav and account pages are fetched ahead so they land on the first tap.',
      'Links from the account menu show the full-page logo loader until the page lands.',
    ],
  },
  {
    id: 'US-0190', section: 'navigation', page: 'Account menu', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Open my account menu from the header',
    as: 'logged-in player', want: 'one menu for my account, history and rewards', soThat: 'everything about me is one tap away',
    criteria: [
      'The avatar button opens it; a red dot on the avatar means unread notifications.',
      'Top: my name and account ID, a light/dark switch, Available Balance, Free Bet and Level.',
      'Rows: Notifications (unread count), My Account, Pending Bets, Transactions History, Bet History, My Bonus, Refer a Friend, VIP Hub (rewards to claim), then LogOut.',
      'Desktop: a panel on the right with ×. Phone: a bottom sheet.',
    ],
  },
  {
    id: 'US-0191', section: 'navigation', page: 'Account menu', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Close the account menu any way I like',
    as: 'logged-in player', want: 'to close the account menu quickly', soThat: 'I get back to the game',
    criteria: [
      '× (desktop), Esc, or tapping outside closes it; so does pressing the avatar again.',
      'On a phone I can drag the handle down: it closes past 80px or with a quick flick, and the backdrop fades as I drag.',
      'The page behind doesn’t scroll while it’s open.',
    ],
  },
  {
    id: 'US-0192', section: 'navigation', page: 'Account menu', status: 'live', version: 'v1', href: '/account/bet-history?status=Pending&v=1',
    title: 'Go straight to my pending bets',
    as: 'logged-in player', want: 'a shortcut to bets that haven’t settled', soThat: 'I can check them in one tap',
    criteria: [
      'Pending Bets opens Bet History filtered to Pending.',
      'Every link closes the menu first, then opens its page with the full-page loader.',
    ],
  },
  {
    id: 'US-0193', section: 'navigation', page: 'Account menu', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Refer a Friend from my account menu',
    as: 'logged-in player', want: 'Refer a Friend in my account menu to open it', soThat: 'I can share my link from anywhere',
    today: 'The Refer a Friend row does nothing when tapped, though the Refer a Friend page exists.',
    criteria: [
      'Tapping it opens Refer a Friend.',
    ],
  },
  {
    id: 'US-0194', section: 'navigation', page: 'Account menu', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'My real VIP level in the account menu',
    as: 'logged-in player', want: 'the account menu to show my actual level', soThat: 'I can trust what it tells me',
    today: 'Level always says Bronze, even after levelling up to Silver; My Account says Gold.',
    criteria: [
      'Level shows my current tier and changes when I level up.',
      'The account menu, My Account and the VIP Hub always agree.',
    ],
  },
  {
    id: 'US-0195', section: 'navigation', page: 'Account menu', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Switch between light and dark',
    as: 'player', want: 'to choose light or dark', soThat: 'the site is comfortable to look at',
    criteria: [
      'The sun/moon button in the account menu switches theme; its label says what it will switch to.',
      'The join pop-up, VIP Hub and game launcher stay dark in both themes.',
    ],
  },
  {
    id: 'US-0196', section: 'navigation', page: 'Overlays', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Only one panel open at a time',
    as: 'player', want: 'opening one panel to close the others', soThat: 'panels never stack on top of each other',
    criteria: [
      'Opening the wallet, account menu, VIP Hub, notifications or join closes whichever was open.',
      'The same header button closes its own panel when pressed again (taps are de-duplicated so phones don’t double-fire).',
    ],
  },
  {
    id: 'US-0197', section: 'navigation', page: 'Logo', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'The logo takes me home',
    as: 'player', want: 'the logo to take me to the homepage', soThat: 'I always have a way back',
    criteria: [
      'The logo in the sidebar, header and phone menu opens the homepage.',
      'On the homepage the header shows the full wordmark and there is no sidebar.',
    ],
  },
  {
    id: 'US-0198', section: 'navigation', page: 'Footer', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Find links in the footer',
    as: 'visitor', want: 'a footer with the usual links', soThat: 'I can find rules, banking and support',
    criteria: [
      'Columns: Quick Links, Casino, Sports, Poker, Racebook, Other, Support.',
      'Official partners, social links and a live clock.',
      'The footer sits at the end of the page and at the bottom of short pages.',
    ],
  },
  {
    id: 'US-0199', section: 'navigation', page: 'Footer', status: 'gap', version: 'v1', href: '/casino?v=1',
    title: 'Footer links go to their pages',
    as: 'visitor', want: 'each footer link to open its page', soThat: 'I can read the rules and banking info',
    today: 'Every footer link opens the homepage; “Responsable Games” is misspelt; the copyright line reads “[Brand-URL]”.',
    criteria: [
      'Each link opens its own page (Rules, Banking, Privacy Policy…).',
      'Spelling and the copyright line are correct.',
    ],
  },
  {
    id: 'US-0200', section: 'navigation', page: '404', status: 'live', version: 'v1', href: '/404?v=1',
    title: 'Find my way back from a missing page',
    as: 'player', want: 'a clear way out when a page doesn’t exist', soThat: 'I’m not stuck',
    criteria: [
      '“Page not found” with Go home and Go back.',
      'The header and sidebar stay around it.',
    ],
  },
  {
    id: 'US-0201', section: 'navigation', page: 'Page info', status: 'live', version: 'v1', href: '/casino?v=1',
    title: 'Read more about the product I’m in',
    as: 'visitor', want: 'a short guide under each product page', soThat: 'I understand the product before I play',
    criteria: [
      'Under each page sits a text block for that product (Casino, Sports, Poker, Promotions).',
      'It starts clipped; Show more opens it, Show less closes it.',
    ],
  },
]

export const storyById = (id: string) => STORIES.find((s) => s.id.toLowerCase() === id.toLowerCase())
export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id)
export const storiesIn = (section: StorySection | 'all') => (section === 'all' ? STORIES : STORIES.filter((s) => s.section === section))

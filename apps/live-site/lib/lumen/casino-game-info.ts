/**
 * Game info page (logged out): Chris, Dec 2026 — opening a game while logged out shows the game's own page
 * (art, RTP, lines, bonus game, release) with Join / Login, instead of the login pop-up. Logged in: launcher.
 * The facts are demo values, seeded from the title so a game reads the same in every shelf and on every visit.
 */
import {
  CONTINUE_PLAYING,
  EXCLUSIVE_GAMES,
  LIVE_BACCARAT_GAMES,
  LIVE_BLACKJACK_GAMES,
  LIVE_GAMES,
  LIVE_OTHER_GAMES,
  LIVE_POKER_GAMES,
  LIVE_ROULETTE_GAMES,
  LIVE_VIP_TABLES,
  NEW_GAMES,
  ORIGINALS_GAMES,
  TOP10_GAMES,
  type CasinoLobbyGame,
  type LiveGameKind,
} from '@/lib/lumen/casino-lobby-catalog'

export function gameSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function gameInfoHref(game: CasinoLobbyGame): string {
  return `/casino/games/${gameSlug(game.title)}`
}

const STASH = 'lumen-game-info'

/** The tile that was clicked, so its page shows that exact game (art, vendor) even if the catalog has no match. */
export function rememberGameForInfo(game: CasinoLobbyGame) {
  try {
    sessionStorage.setItem(STASH, JSON.stringify(game))
  } catch {
    /* private mode */
  }
}

const CATALOG: CasinoLobbyGame[] = [
  ...ORIGINALS_GAMES,
  ...LIVE_GAMES,
  ...LIVE_VIP_TABLES,
  ...LIVE_BLACKJACK_GAMES,
  ...LIVE_BACCARAT_GAMES,
  ...LIVE_ROULETTE_GAMES,
  ...LIVE_POKER_GAMES,
  ...LIVE_OTHER_GAMES,
  ...CONTINUE_PLAYING,
  ...NEW_GAMES,
  ...TOP10_GAMES,
  ...EXCLUSIVE_GAMES,
]

/** Server-safe: catalog only. */
export function findCatalogGame(slug: string): CasinoLobbyGame | null {
  return CATALOG.find((g) => gameSlug(g.title) === slug) ?? null
}

/** Client: the clicked tile first (same slug), then the catalog. */
export function findGameBySlug(slug: string): CasinoLobbyGame | null {
  try {
    const raw = sessionStorage.getItem(STASH)
    const kept = raw ? (JSON.parse(raw) as CasinoLobbyGame) : null
    if (kept && gameSlug(kept.title) === slug) return kept
  } catch {
    /* ignore */
  }
  return findCatalogGame(slug)
}

export type GameFact = { label: string; value: string }
export type GameCheck = { label: string; on: boolean }
export type GameInfo = {
  category: { label: string; href: string }
  /** "Originals · Plinko": the small line above the title. */
  kicker: string
  tagline: string
  /** The two facts in the hero. */
  hero: GameFact[]
  /** Overview: a short description of how the game plays. */
  about: string
  /** Overview bullets: what sets it apart. */
  features: string[]
  /** How to play, in three steps. */
  how: string[]
  /** The stat cards. */
  stats: GameFact[]
  /** More info: what the game supports. */
  checks: GameCheck[]
  released: string
  /** Live tables have no demo. */
  demo: boolean
}

function seedOf(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
const pick = <T,>(list: readonly T[], n: number): T => list[n % list.length]!
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

/** Demo content for the Originals: how each one actually plays. Figures are demo values. */
type OriginalCopy = { kind: string; tagline: string; about: string; features: string[]; how: string[]; rtp: string; volatility: string; maxWin: string; special: string; autobet: boolean }
const ORIGINALS: Record<string, OriginalCopy> = {
  blackjack: { kind: 'Blackjack', tagline: 'Beat the dealer to 21, one tap per decision.', about: 'Our own blackjack, dealt from a fresh six-deck shoe every hand. Hit, stand, double, split or take insurance, and the dealer stands on all 17s. Every shuffle can be checked after the round.', features: ['Split, double and insurance on every hand', 'Dealer stands on all 17s; blackjack pays 3 to 2', 'Perfect Pairs and 21+3 side bets', 'Every shuffle can be checked after the round'], how: ['Set your stake and any side bets', 'Hit, stand, double or split', 'Beat the dealer without going over 21'], rtp: '99.50%', volatility: 'Low', maxWin: 'x100', special: 'Side bets', autobet: false },
  plinko: { kind: 'Plinko', tagline: 'Drop the ball and watch it bounce down to a multiplier.', about: 'Drop a ball from the top and it bounces down through rows of pins into a multiplier slot. The edges pay the most and the middle the least. You choose the rows and the risk, so you decide how wild each drop is.', features: ['Choose 8 to 16 rows of pins', 'Low, medium and high risk reshape every multiplier', 'The outside slots pay up to x1,000 on high risk', 'Autobet drops up to 1,000 balls with stop rules'], how: ['Pick your rows and risk', 'Set your stake and drop the ball', 'Win the multiplier where it lands'], rtp: '99.00%', volatility: 'Adjustable', maxWin: 'x1,000', special: 'Adjustable risk', autobet: true },
  dice: { kind: 'Dice', tagline: 'Pick a target, roll over or under, and set your own odds.', about: 'Pick a number from 2 to 98 and bet on the roll landing over or under it. Move the target and the win chance and payout change together, from near-certain wins to long shots.', features: ['Slide the target to set your exact win chance', 'Roll over or under, and switch any time', 'Payouts from x1.01 up to x9,900', 'Autobet with stop on win and stop on loss'], how: ['Set a target, then over or under', 'Choose your stake', 'Roll, and win if it lands on your side'], rtp: '99.00%', volatility: 'Adjustable', maxWin: 'x9,900', special: 'Custom odds', autobet: true },
  diamonds: { kind: 'Diamonds', tagline: 'Five gems a round. Match them to win.', about: 'Five gems are drawn every round, and matching colours pay. It plays like a quick hand of poker made of gems: pairs, three of a kind, a full house and more.', features: ['Five gems drawn every round', 'Two pairs, three and four of a kind pay', 'A full house pays x4', 'Five of a kind pays x50'], how: ['Set your stake', 'Draw five gems', 'Get paid for the best match'], rtp: '98.00%', volatility: 'Low', maxWin: 'x50', special: 'Five of a kind', autobet: true },
  mines: { kind: 'Mines', tagline: 'Find the gems, dodge the mines, cash out whenever you like.', about: 'A grid of 25 tiles hides gems and mines. Every gem you find raises the multiplier, and you can cash out after any pick. Hit a mine and the round ends, so the game is knowing when to stop.', features: ['Choose 1 to 24 mines before you start', 'Every gem raises the multiplier', 'Cash out after any pick', 'Random pick when you can’t decide'], how: ['Choose how many mines', 'Pick tiles to find gems', 'Cash out before you hit a mine'], rtp: '99.00%', volatility: 'Adjustable', maxWin: 'x5,000', special: 'Cash out anytime', autobet: true },
  keno: { kind: 'Keno', tagline: 'Pick up to ten numbers and watch the draw.', about: 'Pick up to ten numbers from 1 to 40, then ten are drawn. The more of yours that come up, the more you win. Four risk levels change the paytable, from frequent small wins to rare big ones.', features: ['Pick 1 to 10 numbers, or auto-pick', 'Ten numbers drawn every round', 'Classic, low, medium and high risk', 'Up to x1,000 on high risk'], how: ['Pick your numbers and risk', 'Set your stake and draw', 'Win by how many numbers match'], rtp: '99.00%', volatility: 'Adjustable', maxWin: 'x1,000', special: 'Risk levels', autobet: true },
  limbo: { kind: 'Limbo', tagline: 'Set a target and see if the number beats it.', about: 'Set a target multiplier, then a number is drawn. If it lands at or above your target, you win your target. Low targets win often; high targets pay up to x1,000,000.', features: ['Targets from x1.01 to x1,000,000', 'Your win chance shows next to your target', 'Instant results, one click a round', 'Autobet with stop rules'], how: ['Set a target multiplier', 'Choose your stake', 'Win if the result beats your target'], rtp: '99.00%', volatility: 'Adjustable', maxWin: 'x1,000,000', special: 'Pick your target', autobet: true },
  wheel: { kind: 'Wheel', tagline: 'Spin the wheel and land on a multiplier.', about: 'Spin a wheel of coloured segments and win the multiplier the pointer stops on. Low risk spreads small wins around the wheel; high risk puts one big multiplier among many blanks.', features: ['10, 20, 30, 40 or 50 segments', 'Low, medium and high risk', 'Up to x49.50 on high risk', 'Autobet with stop rules'], how: ['Pick segments and risk', 'Set your stake and spin', 'Win the multiplier under the pointer'], rtp: '99.00%', volatility: 'Adjustable', maxWin: 'x49.50', special: 'Adjustable segments', autobet: true },
  hilo: { kind: 'Hilo', tagline: 'Higher or lower? Call the next card.', about: 'A card is dealt and you call whether the next one is higher or lower. Each right call grows your multiplier, and you can cash out between calls or skip any card for free.', features: ['Call higher or lower on every card', 'Skip any card at no cost', 'Cash out between calls', 'Each call shows its chance and payout'], how: ['Set your stake', 'Call higher or lower', 'Cash out when you’re ahead'], rtp: '99.00%', volatility: 'Medium', maxWin: 'x10,000', special: 'Skip a card', autobet: false },
  'video-poker': { kind: 'Video Poker', tagline: 'Jacks or Better, dealt fast.', about: 'Jacks or Better on a single hand. You get five cards, hold the ones you want and draw once. Any pair of jacks or better pays, and a royal flush pays x800.', features: ['Hold any of your five cards, then draw once', 'Pays from a pair of jacks up', 'A royal flush pays x800', 'The full paytable stays on screen'], how: ['Set your stake and deal', 'Hold the cards you want', 'Draw once and get paid for the hand'], rtp: '99.54%', volatility: 'Medium', maxWin: 'x800', special: 'Royal flush', autobet: false },
  baccarat: { kind: 'Baccarat', tagline: 'Back the player, the banker or a tie.', about: 'Back the player, the banker or a tie, and the hand closest to nine wins. Card values are counted for you and third cards follow the standard rules. Rounds take seconds.', features: ['Player pays 1 to 1, banker 0.95 to 1', 'A tie pays x9', 'Third-card rules applied for you', 'Fast rounds, no squeeze'], how: ['Back player, banker or tie', 'Set your stake and deal', 'The hand closest to nine wins'], rtp: '98.94%', volatility: 'Low', maxWin: 'x9', special: 'Tie pays x9', autobet: false },
  crash: { kind: 'Crash', tagline: 'Cash out before the line crashes.', about: 'A multiplier climbs from x1.00 and can crash at any moment. Cash out before it does and you win your stake times the multiplier. Set an auto cash-out to lock in a target before the round starts.', features: ['A new round every few seconds', 'Cash out at any point before the crash', 'Auto cash-out at your chosen multiplier', 'Every player’s bet and cash-out, live'], how: ['Set your stake and auto cash-out', 'Watch the multiplier climb', 'Cash out before it crashes'], rtp: '99.00%', volatility: 'High', maxWin: 'x1,000,000', special: 'Auto cash-out', autobet: true },
  'dragons-tower': { kind: 'Tower', tagline: 'Climb the tower one egg at a time.', about: 'Climb a tower floor by floor, picking one egg on each. A good egg takes you up and raises the multiplier; a bad one ends the climb. Four difficulty levels change how many bad eggs hide on each floor.', features: ['Easy, medium, hard and expert towers', 'Each floor raises the multiplier', 'Cash out on any floor', 'Up to x3,000 on expert'], how: ['Pick a difficulty', 'Choose an egg on each floor', 'Cash out before a bad egg'], rtp: '98.00%', volatility: 'Adjustable', maxWin: 'x3,000', special: 'Difficulty levels', autobet: false },
  roulette: { kind: 'Roulette', tagline: 'European roulette: one zero, every bet on the table.', about: 'European roulette with a single zero. Place inside bets, outside bets or racetrack calls, then spin. Repeat or double your last bet in one tap.', features: ['Single-zero European wheel', 'Inside, outside and racetrack bets', 'Straight up pays 35 to 1', 'Repeat or double your last bet'], how: ['Place your chips', 'Spin the wheel', 'Win on the number it lands on'], rtp: '97.30%', volatility: 'Low', maxWin: 'x36', special: 'Racetrack bets', autobet: true },
  chicken: { kind: 'Chicken', tagline: 'Cross lane by lane, and cash out before you get caught.', about: 'Guide the chicken across lane after lane of traffic. Every lane you cross raises the multiplier, and you can cash out after any lane. Get hit and the round ends.', features: ['Easy, medium, hard and expert roads', 'Each lane raises the multiplier', 'Cash out after any lane', 'Up to x3,000 on expert'], how: ['Pick a difficulty', 'Cross one lane at a time', 'Cash out before you get hit'], rtp: '98.00%', volatility: 'Adjustable', maxWin: 'x3,000', special: 'Cash out anytime', autobet: false },
  trader: { kind: 'Trader', tagline: 'Call the next move, up or down, and ride the chart.', about: 'A live chart moves up and down. Call the next move, set your payout and ride the trade, then close it whenever you like. The higher the payout, the further the price has to go.', features: ['Call up or down', 'Set your own payout', 'Close the trade any time', 'A new chart every round'], how: ['Call up or down', 'Set your stake and payout', 'Close the trade when you’re ahead'], rtp: '98.50%', volatility: 'High', maxWin: 'x1,000', special: 'Cash out mid-trade', autobet: false },
}

const LIVE: Record<LiveGameKind, { name: string; rtp: string; tagline: string; about: string; features: string[]; how: string[]; side: string }> = {
  roulette: { name: 'Roulette', rtp: '97.30%', tagline: 'A real wheel and a real dealer, streamed live.', about: 'A real wheel spun by a real dealer, streamed live from the studio in HD. Place inside, outside and racetrack bets before the dealer closes the table, then watch the ball drop.', features: ['European wheel, single zero', 'Racetrack and call bets', 'Hot and cold numbers on screen', 'HD stream with dealer chat'], how: ['Bet while the table is open', 'Watch the dealer spin', 'Win on where the ball lands'], side: 'Racetrack bets' },
  blackjack: { name: 'Blackjack', rtp: '99.28%', tagline: 'Seven seats, one dealer, live from the studio.', about: 'A seven-seat table with a live dealer. Take a seat when one is free, or Bet Behind a player when the table is full. Side bets on every hand.', features: ['Seven seats, standard rules', 'Bet Behind when the table is full', 'Perfect Pairs and 21+3 side bets', 'Dealer stands on all 17s'], how: ['Take a seat or bet behind', 'Play your hand', 'Beat the dealer without going over 21'], side: 'Perfect Pairs, 21+3' },
  baccarat: { name: 'Baccarat', rtp: '98.94%', tagline: 'Player or banker, dealt live and fast.', about: 'Player or banker, dealt live and fast by a studio dealer. Roadmaps on screen show how the shoe has gone so far.', features: ['Player, banker or tie', 'Live roadmaps on screen', 'Player and Banker pair side bets', 'Fast rounds'], how: ['Back player, banker or tie', 'Watch the deal', 'The hand closest to nine wins'], side: 'Player and Banker pairs' },
  poker: { name: 'Poker', rtp: '97.84%', tagline: "Casino Hold'em against the dealer, live.", about: 'Casino Hold’em against the dealer. You get two cards, the flop comes down, then you call or fold. The best five-card hand wins.', features: ['Two cards each, five on the board', 'Call or fold after the flop', 'AA bonus side bet', 'Live dealer in full HD'], how: ['Place your ante', 'See your cards and the flop', 'Call or fold; best hand wins'], side: 'AA bonus' },
}

function originalFor(game: CasinoLobbyGame): OriginalCopy {
  const key = gameSlug(game.title)
  return ORIGINALS[key] ?? ORIGINALS[game.title.toLowerCase().split(' ')[0] ?? ''] ?? ORIGINALS.plinko!
}

export function gameInfo(game: CasinoLobbyGame): GameInfo {
  const s = seedOf(game.title)
  const released = `${pick(MONTHS, s >>> 3)} ${2024 + ((s >>> 7) % 3)}`

  if (game.live) {
    const k = game.live.kind, L = LIVE[k]
    const seats = game.live.seats ? `${game.live.seats.occupied} of ${game.live.seats.total} taken` : 'Unlimited'
    return {
      category: { label: 'Live Casino', href: '/casino/live' },
      kicker: `Live Casino · ${L.name}`,
      tagline: L.tagline,
      hero: [
        { label: 'Type', value: `Live ${L.name}` },
        { label: 'Table limits', value: game.live.range },
      ],
      about: L.about,
      features: L.features,
      how: L.how,
      stats: [
        { label: 'Type', value: `Live ${L.name}` },
        { label: 'RTP', value: L.rtp },
        { label: 'Table limits', value: game.live.range },
        { label: 'Seats', value: seats },
        { label: 'Side bets', value: L.side },
        { label: 'Studio', value: game.vendor },
      ],
      checks: [
        { label: 'Live dealer', on: true },
        { label: 'Daily Races', on: true },
        { label: 'Rakeback', on: true },
        { label: 'Jackpot opt-in', on: true },
        { label: 'Autobet', on: false },
        { label: 'Demo Play', on: false },
      ],
      released,
      demo: false,
    }
  }

  const o = originalFor(game)
  return {
    category: { label: 'Originals', href: '/casino/category/originals' },
    kicker: `Originals · ${o.kind}`,
    tagline: o.tagline,
    hero: [
      { label: 'RTP', value: o.rtp },
      { label: 'Max win', value: o.maxWin },
    ],
    about: o.about,
    features: o.features,
    how: o.how,
    stats: [
      { label: 'Type', value: `Original · ${o.kind}` },
      { label: 'RTP', value: o.rtp },
      { label: 'Volatility', value: o.volatility },
      { label: 'Max win', value: o.maxWin },
      { label: 'Bet range', value: '$0.10 - $1,000' },
      { label: 'Special feature', value: o.special },
    ],
    checks: [
      { label: 'Provably fair', on: true },
      { label: 'Autobet', on: o.autobet },
      { label: 'Jackpot opt-in', on: true },
      { label: 'Daily Races', on: true },
      { label: 'Rakeback', on: true },
      { label: 'Demo Play', on: true },
    ],
    released,
    demo: true,
  }
}

/** The same for every game on the site (demo copy). */
export const GAME_PLATFORM_FACTS: GameFact[] = [
  { label: 'Platforms', value: 'Desktop, tablet and mobile, portrait or landscape.' },
  { label: 'Currencies', value: 'USD, plus BTC, ETH and USDT.' },
  { label: 'Languages', value: 'English, Spanish and Portuguese.' },
]

/* ------------------------------------------------------------------------------------------------
 * The long-form page (Chris, Dec 2026: "lots of content and benefits SEO"; reference: Stake's game page).
 * Everything below is demo copy and demo figures, written to read like the real thing.
 * ---------------------------------------------------------------------------------------------- */

export type PayTable = { caption: string; columns: string[]; rows: string[][] }
export type ArticleSection = { title: string; body: string }
export type GameArticle = {
  /** Small stroked tags beside the tile art. */
  tags: string[]
  intro: string[]
  howIntro: string
  pays: PayTable
  /** "How the features work": a short heading and a paragraph each. */
  features: ArticleSection[]
  odds: string[]
  deposit: string[]
  /** The Game information table: label, value. */
  facts: GameFact[]
}

const LIVE_PAYS: Record<LiveGameKind, PayTable> = {
  roulette: { caption: 'What each bet pays on the single-zero wheel.', columns: ['Bet', 'Covers', 'Pays'], rows: [['Straight up', '1 number', '35 to 1'], ['Split', '2 numbers', '17 to 1'], ['Street', '3 numbers', '11 to 1'], ['Corner', '4 numbers', '8 to 1'], ['Six line', '6 numbers', '5 to 1'], ['Dozen or column', '12 numbers', '2 to 1'], ['Red, black, odd, even, high, low', '18 numbers', '1 to 1']] },
  blackjack: { caption: 'What each hand and side bet pays.', columns: ['Hand', 'Pays'], rows: [['Blackjack', '3 to 2'], ['Win', '1 to 1'], ['Insurance', '2 to 1'], ['Perfect Pairs: perfect pair', '25 to 1'], ['21+3: suited three of a kind', '100 to 1'], ['Push', 'Stake returned']] },
  baccarat: { caption: 'What each bet pays.', columns: ['Bet', 'Pays'], rows: [['Player', '1 to 1'], ['Banker', '0.95 to 1'], ['Tie', '8 to 1'], ['Player pair', '11 to 1'], ['Banker pair', '11 to 1']] },
  poker: { caption: 'What the ante pays when you call and beat the dealer.', columns: ['Hand', 'Ante pays'], rows: [['Royal flush', '100 to 1'], ['Straight flush', '20 to 1'], ['Four of a kind', '10 to 1'], ['Full house', '3 to 1'], ['Flush', '2 to 1'], ['Straight or lower', '1 to 1']] },
}

const ORIGINAL_PAYS: Record<string, PayTable> = {
  blackjack: LIVE_PAYS.blackjack,
  plinko: { caption: 'On 16 rows, the edge slots and the centre slot by risk.', columns: ['Risk', 'Edge slot', 'Next to edge', 'Centre slot'], rows: [['Low', 'x16', 'x9', 'x0.5'], ['Medium', 'x110', 'x41', 'x0.3'], ['High', 'x1,000', 'x130', 'x0.2']] },
  dice: { caption: 'Your win chance sets the payout.', columns: ['Win chance', 'Payout'], rows: [['90%', 'x1.10'], ['75%', 'x1.32'], ['49.5%', 'x2.00'], ['25%', 'x3.96'], ['10%', 'x9.90'], ['1%', 'x99.00']] },
  diamonds: { caption: 'What each match pays.', columns: ['Hand', 'Pays'], rows: [['Five of a kind', 'x50.00'], ['Four of a kind', 'x5.00'], ['Full house', 'x4.00'], ['Three of a kind', 'x3.00'], ['Two pair', 'x2.00'], ['One pair', 'x0.10']] },
  mines: { caption: 'The multiplier after 1, 3 and 5 gems, by number of mines.', columns: ['Mines', '1 gem', '3 gems', '5 gems'], rows: [['1', 'x1.03', 'x1.12', 'x1.24'], ['3', 'x1.12', 'x1.48', 'x2.00'], ['5', 'x1.24', 'x2.00', 'x3.39'], ['10', 'x1.65', 'x5.00', 'x17.52'], ['24', 'x24.75', '–', '–']] },
  keno: { caption: 'Picking ten numbers: what each number of matches pays.', columns: ['Matches', 'Classic', 'High risk'], rows: [['10', 'x250', 'x1,000'], ['9', 'x100', 'x500'], ['8', 'x50', 'x250'], ['7', 'x10', 'x100'], ['6', 'x5', 'x50'], ['5', 'x2', 'x10']] },
  limbo: { caption: 'Your target sets the win chance.', columns: ['Target', 'Win chance'], rows: [['x1.01', '98.02%'], ['x2', '49.50%'], ['x10', '9.90%'], ['x100', '0.99%'], ['x1,000', '0.099%'], ['x1,000,000', '0.000099%']] },
  wheel: { caption: 'On 50 segments, the range of multipliers by risk.', columns: ['Risk', 'Lowest', 'Highest'], rows: [['Low', 'x0.00', 'x1.50'], ['Medium', 'x0.00', 'x5.00'], ['High', 'x0.00', 'x49.50']] },
  hilo: { caption: 'The chance and payout for a call, by the card showing.', columns: ['Card showing', 'Higher or same', 'Lower or same'], rows: [['2', 'x1.07 (92.31%)', 'x6.43 (15.38%)'], ['7', 'x1.84 (53.85%)', 'x1.84 (53.85%)'], ['J', 'x4.29 (23.08%)', 'x1.17 (84.62%)'], ['Q', 'x6.43 (15.38%)', 'x1.07 (92.31%)']] },
  'video-poker': { caption: 'Jacks or Better, per unit staked.', columns: ['Hand', 'Pays'], rows: [['Royal flush', 'x800'], ['Straight flush', 'x50'], ['Four of a kind', 'x25'], ['Full house', 'x9'], ['Flush', 'x6'], ['Straight', 'x4'], ['Three of a kind', 'x3'], ['Two pair', 'x2'], ['Jacks or better', 'x1']] },
  baccarat: { caption: 'What each bet returns, stake included.', columns: ['Bet', 'Returns'], rows: [['Player', 'x2.00'], ['Banker', 'x1.95'], ['Tie', 'x9.00']] },
  crash: { caption: 'The chance the round reaches your cash-out.', columns: ['Cash out at', 'Chance'], rows: [['x1.50', '66.00%'], ['x2', '49.50%'], ['x5', '19.80%'], ['x10', '9.90%'], ['x100', '0.99%']] },
  'dragons-tower': { caption: 'Eggs per floor, bad eggs and the top-floor payout, by difficulty.', columns: ['Difficulty', 'Eggs', 'Bad eggs', 'Top floor'], rows: [['Easy', '4', '1', 'x13.21'], ['Medium', '3', '1', 'x37.67'], ['Hard', '2', '1', 'x501.76'], ['Expert', '3', '2', 'x3,000']] },
  roulette: LIVE_PAYS.roulette,
  chicken: { caption: 'How much each lane adds, and the top payout, by difficulty.', columns: ['Difficulty', 'Each lane', 'Top payout'], rows: [['Easy', 'about x1.04', 'x24.50'], ['Medium', 'about x1.12', 'x420'], ['Hard', 'about x1.24', 'x1,400'], ['Expert', 'about x1.48', 'x3,000']] },
  trader: { caption: 'The payout you set and the chance of reaching it.', columns: ['Payout', 'Chance'], rows: [['x1.50', '65.67%'], ['x2', '49.25%'], ['x5', '19.70%'], ['x10', '9.85%'], ['x100', '0.99%']] },
}

const VOLATILITY_NOTE: Record<string, string> = {
  Low: 'Wins come often and stay small.',
  Medium: 'A mix of steady small wins and the odd big one.',
  High: 'Long quiet spells, then the chance of a big multiplier.',
  Adjustable: 'You set it yourself with the risk controls, from steady to wild.',
}

/** The demo catalogue, one entry per game (the lobby repeats tiles across shelves). */
export const UNIQUE_GAMES: CasinoLobbyGame[] = (() => {
  const seen = new Set<string>()
  return CATALOG.filter((g) => {
    const k = g.title.toLowerCase()
    if (seen.has(k) || /lorem ipsum/i.test(g.title)) return false
    seen.add(k)
    return true
  })
})()

/** Seeded "playing now" count, the same everywhere the game appears. */
export function playingNow(game: CasinoLobbyGame): number {
  const s = seedOf(`${game.title}·playing`)
  return game.live ? 20 + (s % 180) : 60 + (s % 840)
}

/** "9 months ago", from the seeded release month. */
export function releasedAgo(released: string, now = new Date()): string {
  const [mon, yr] = released.split(' ')
  const m = MONTHS.indexOf(mon as (typeof MONTHS)[number])
  const months = (now.getFullYear() - Number(yr)) * 12 + (now.getMonth() - m)
  if (months <= 0) return 'this month'
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} ago`
  const years = Math.floor(months / 12)
  return `${years} ${years === 1 ? 'year' : 'years'} ago`
}

export type RailList = 'for-you' | 'top' | 'new'
/** The right rail: games for you, top games or new releases, never the game you're on. */
export function railGames(current: CasinoLobbyGame, list: RailList, n = 8): CasinoLobbyGame[] {
  const others = UNIQUE_GAMES.filter((g) => g.title !== current.title)
  if (list === 'top') return [...others].sort((a, b) => playingNow(b) - playingNow(a)).slice(0, n)
  if (list === 'new') {
    const at = (g: CasinoLobbyGame) => {
      const [mon, yr] = gameInfo(g).released.split(' ')
      return Number(yr) * 12 + MONTHS.indexOf(mon as (typeof MONTHS)[number])
    }
    return [...others].sort((a, b) => at(b) - at(a)).slice(0, n)
  }
  // For you: the same family first (Originals or Live), then the rest, in a stable order per game.
  const s = seedOf(current.title)
  const rank = (g: CasinoLobbyGame) =>
    (Boolean(g.live) === Boolean(current.live) ? 0 : 1) * 1e9 + (((seedOf(g.title) ^ s) >>> 0) % 1e9)
  return [...others].sort((a, b) => rank(a) - rank(b)).slice(0, n)
}

/** Other games of the same family, for the "More …" links. */
export function moreLikeThis(current: CasinoLobbyGame, n = 6): CasinoLobbyGame[] {
  return UNIQUE_GAMES.filter((g) => g.title !== current.title && Boolean(g.live) === Boolean(current.live)).slice(0, n)
}

const edge = (rtp: string) => `${(100 - parseFloat(rtp)).toFixed(2)}%`
const RESPONSIBLE = 'Set a deposit limit before you play and keep to it. You can set limits any time in your account, under Responsible Gaming.'
const deposit = (t: string) => [
  `To play ${t} for real, create an account, then deposit from the cashier in USD or crypto (BTC, ETH and USDT).`,
  'Your balance can show in the currency you prefer. If anything goes wrong, support is there around the clock.',
]

export function gameArticle(game: CasinoLobbyGame): GameArticle {
  const info = gameInfo(game)
  const t = game.title

  if (game.live) {
    const k = game.live.kind, L = LIVE[k]
    const [min, max] = game.live.range.split(' - ')
    return {
      tags: [`RTP: ${L.rtp}`, 'Live Casino', `Live ${L.name}`, game.vendor, ...L.side.split(', '), 'Daily Races', 'Rakeback'],
      intro: [L.about, `Play ${t} live from ${game.vendor}'s studio. Table limits are ${game.live.range}, with extra bets on every round: ${L.side}.`],
      howIntro: `Bets at ${t} run from ${min} to ${max} a round. The dealer opens the table for bets, closes it, then deals, and everything on screen updates as it happens. Live tables have no demo, so Play for Real takes you through a quick sign-up first.`,
      pays: LIVE_PAYS[k],
      features: [
        { title: 'Live dealer', body: `A real dealer runs ${t} from the studio, streamed in HD. You can chat with the dealer and the table while you play.` },
        { title: 'Extra bets', body: `On every round you can add ${L.side} beside the main bet. ${L.features[2] ?? ''}.`.replace(/ \.$/, '') },
        { title: 'Table limits', body: `This table takes ${game.live.range}. Higher-limit tables are in VIP Live.` },
      ],
      odds: [
        `The ${t} RTP is ${L.rtp}, so the house edge is ${edge(L.rtp)}. Results come from the real cards or wheel at the table, dealt and spun by the dealer.`,
        RESPONSIBLE,
      ],
      deposit: deposit(t),
      facts: [
        { label: 'Provider', value: game.vendor },
        { label: 'Game type', value: `Live ${L.name}` },
        { label: 'RTP', value: L.rtp },
        { label: 'House edge', value: edge(L.rtp) },
        { label: 'Side bets', value: L.side },
        { label: 'Min bet', value: min ?? game.live.range },
        { label: 'Max bet', value: max ?? game.live.range },
        { label: 'Seats', value: game.live.seats ? `${game.live.seats.total}` : 'Unlimited' },
        { label: 'Released', value: info.released },
        { label: 'Platforms', value: 'Desktop, tablet, mobile' },
      ],
    }
  }

  const o = originalFor(game)
  const key = Object.keys(ORIGINALS).find((x) => ORIGINALS[x] === o) ?? 'plinko'
  return {
    tags: [`RTP: ${o.rtp}`, 'Originals', o.kind, 'Provably fair', ...(o.autobet ? ['Autobet'] : []), 'Demo Play', o.special, 'Daily Races'],
    intro: [o.about, `${t} is one of our Originals: built in-house, with an RTP of ${o.rtp} and a top payout of ${o.maxWin}.`],
    howIntro: `Play ${t} with a stake from $0.10 to $1,000 a round. Want to learn it first? Demo Play gives you the full game with fun money, and nothing settles.`,
    pays: ORIGINAL_PAYS[key] ?? ORIGINAL_PAYS.plinko!,
    features: [
      { title: o.special, body: `${o.features[1]}. ${o.features[2]}.` },
      { title: 'Provably fair', body: `Every round of ${t} can be checked. Before you play you get a hashed server seed; after the round it's revealed, so you can confirm the result with your own client seed.` },
      o.autobet
        ? { title: 'Autobet', body: `Set how many rounds to play and when to stop on a win or a loss, and ${t} plays them for you. ${o.features[3]}.` }
        : { title: 'Your pace', body: `${o.features[3]}. Every decision in ${t} is yours; there is no autoplay.` },
    ],
    odds: [
      `The ${t} RTP is ${o.rtp}, so the house edge is ${edge(o.rtp)}. Volatility is ${o.volatility.toLowerCase()}: ${VOLATILITY_NOTE[o.volatility] ?? ''} The top payout is ${o.maxWin}.`,
      `${RESPONSIBLE} Every result can be checked after the round.`,
    ],
    deposit: deposit(t),
    facts: [
      { label: 'Provider', value: game.vendor },
      { label: 'Game type', value: `Original · ${o.kind}` },
      { label: 'RTP', value: o.rtp },
      { label: 'House edge', value: edge(o.rtp) },
      { label: 'Volatility', value: o.volatility },
      { label: 'Max win', value: o.maxWin },
      { label: 'Min bet', value: '$0.10' },
      { label: 'Max bet', value: '$1,000' },
      { label: 'Released', value: info.released },
      { label: 'Platforms', value: 'Desktop, tablet, mobile' },
    ],
  }
}

import type { SoccerSlipPick } from '@/components/lumen/soccer-betslip'
import type { SportsBet } from '@/lib/lumen/sports-bets-store'
import { comboDecimal, decimalOf, pickFor, teamOutcomes, v5Games } from '@/lib/lumen/v5-combos'
import { isGenerated } from '@/lib/lumen/v5-sportsbook'

/** Sample data for the changelog previews: the demo's own games and prices, so previews match the site. */

const twoSided = () => v5Games('all').filter((g) => !(isGenerated(g) && g.field) && teamOutcomes(g).length >= 2)

/** n legs, each the underdog side (1.50x or more, so it counts toward the combo boost). */
export function sampleLegs(n: number): SoccerSlipPick[] {
  return twoSided()
    .slice(0, n)
    .map((g) => {
      const sides = teamOutcomes(g)
      const dog = sides.reduce((a, b) => (b.chance < a.chance ? b : a))
      return pickFor(g, dog, 'yes')
    })
}

/** Favourites priced under 1.50x: they don't count toward the combo boost. */
export function shortLegs(max = 2): SoccerSlipPick[] {
  const out: SoccerSlipPick[] = []
  for (const g of twoSided()) {
    for (const side of teamOutcomes(g)) {
      const p = pickFor(g, side, 'yes')
      if (decimalOf(p.odds) < 1.5) out.push(p)
    }
    if (out.length >= max) break
  }
  return out.slice(0, max)
}

/** A leg on an in-play game: its price moves between staking and placing. */
export function liveLeg(exclude: SoccerSlipPick[]): SoccerSlipPick | null {
  const taken = new Set(exclude.map((p) => p.id))
  const games = twoSided()
  const ordered = [...games.filter((g) => g.live), ...games.filter((g) => !g.live)]
  for (const g of ordered) {
    for (const side of teamOutcomes(g)) {
      const p = pickFor(g, side, 'yes')
      if (!taken.has(p.id)) return { ...p, live: true }
    }
  }
  return null
}

export function sampleBet(n = 3): SportsBet {
  const legs = sampleLegs(n)
  const decimal = comboDecimal(legs)
  const single = legs.length === 1
  return {
    id: `demo-ticket-${n}`,
    type: single ? 'straight' : 'parlay',
    odds: single ? legs[0]!.odds : `+${Math.round((decimal - 1) * 100)}`,
    stake: 10,
    toWin: Math.round(10 * decimal * 100) / 100,
    status: 'pending',
    placedAt: new Date().toISOString(),
    legs: legs.map((l) => ({ id: l.id, label: l.label, market: l.market, eventLabel: l.eventLabel, odds: l.odds, status: 'pending', sport: 'soccer' })),
  }
}

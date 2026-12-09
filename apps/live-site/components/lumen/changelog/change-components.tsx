'use client'

import { useEffect, useMemo, useState } from 'react'
import { SoccerBetslip, TicketReceipt, V5StakeBox } from '@/components/lumen/soccer-betslip'
import { featuredCombos, v5Games, v5Leagues } from '@/lib/lumen/v5-combos'
import { gamePropCards, ladderCards } from '@/lib/lumen/v5-markets'
import { CHANGES, changeById } from '@/lib/changelog/entries'
import { BuildOwnCard } from '@/components/lumen/v5/combo-builder'
import { PendingVeil } from '@/components/lumen/v5/combo-ui'
import { SportsActivity } from '@/components/lumen/v5/v5-activity'
import { CasinoActivityFeed } from '@/components/lumen/v5/v5-casino-activity'
import { ComboBoostMeter } from '@/components/lumen/v5/v5-combo-boost'
import { LeagueMenu } from '@/components/lumen/v5/v5-league-menu'
import { KMarketCard } from '@/components/lumen/v5/v5-market-cards'
import { V5PillTrack } from '@/components/lumen/v5/v5-pill-track'
import { ComboPackCard, PopularCarousel, V5Shelf, megaCombos } from '@/components/lumen/v5/v5-shelves'
import { GenTracker, hasGenTracker } from '@/components/lumen/v5/v5-tracker'
import { PopularLeagues, TrendingHero } from '@/components/lumen/v5/v5-widgets'
import { IntercomDesignLinks } from '@/components/site/intercom-fab'
import { SearchNoResults } from '@/components/lumen/casino-search-overlay'
import { CasinoGameTile } from '@/components/lumen/casino-game-tile'
import { CasinoMiniPlayer, closeMiniPlayer, openMiniPlayer } from '@/components/lumen/v5/casino-mini-player'
import { Button } from '@/components/ui/button'
import { ORIGINALS_GAMES } from '@/lib/lumen/casino-lobby-catalog'
import { StoryDetailPreview, StoryListView, filterStories } from '@/components/lumen/user-stories/user-stories-app'
import { STORIES } from '@/lib/user-stories/stories'
import { ComponentBlock } from './component-block'
import { SCENARIOS } from './change-scenarios'
import { sampleBet, sampleLegs } from './change-samples'
import type { LibElement, Preview } from './library-types'

/**
 * V5 components per change — the real demo components rendered on their own, with their states and
 * scenarios. Live code, not screenshots: what you see is what's on the demo.
 *
 * Adding one: list it under the change id below (name, New or Changed, file, what changed, variants,
 * scenarios if it talks to an API or animates).
 */

export type ComponentPreview = Preview & { kind: 'New' | 'Changed' }

// ─── Small stateful demos ──────────────────────────────────────
function CardDemo({ kind }: { kind: 'spread' | 'props' }) {
  const card = useMemo(() => (kind === 'spread' ? ladderCards('basketball', 'spread')[0] : gamePropCards('soccer')[0]), [kind])
  const [sel, setSel] = useState<Set<string>>(new Set())
  if (!card) return null
  return (
    <KMarketCard
      card={card}
      selected={sel}
      onPick={(p) =>
        setSel((s) => {
          const n = new Set(s)
          if (n.has(p.id)) n.delete(p.id)
          else n.add(p.id)
          return n
        })
      }
    />
  )
}

function LoadingCardDemo() {
  return (
    <div className="pointer-events-none relative rounded-[14px]">
      <CardDemo kind="spread" />
      <PendingVeil on />
    </div>
  )
}

function StakeDemo({ initial, error }: { initial: string; error?: boolean }) {
  const [value, setValue] = useState(initial)
  const stake = Number(value) || 0
  return (
    <div className="dark rounded-[14px] border border-border bg-popover px-4 pb-4 pt-1 text-popover-foreground">
      <V5StakeBox value={value} onChange={setValue} toWin={stake * 6.95} ariaLabel="Combo stake" error={error} chance={14} note="If all 3 legs win" />
    </div>
  )
}

function PillDemo() {
  const modes = [
    { id: 'games', label: 'Games' },
    { id: 'live', label: 'Live' },
    { id: 'spreads', label: 'Spreads' },
    { id: 'totals', label: 'Totals' },
    { id: 'props', label: 'Game props' },
    { id: 'futures', label: 'Futures' },
  ]
  const [active, setActive] = useState('games')
  return <V5PillTrack active={active} onChange={setActive} modes={modes} ariaLabel="Market views" />
}

function LeagueMenuDemo() {
  const leagues = useMemo(() => v5Leagues('soccer').map((l) => ({ name: l.name, logo: l.logo, count: l.count })), [])
  const [active, setActive] = useState('all')
  return <LeagueMenu leagues={leagues} active={active} onChange={setActive} />
}

function TrackerDemo({ withStats }: { withStats?: boolean }) {
  const game = useMemo(() => v5Games('basketball').find((g) => g.live && hasGenTracker(g)), [])
  if (!game) return <p className="text-sm text-muted-foreground">No live game right now.</p>
  return <GenTracker game={game} statsSlot={withStats ? <p className="text-sm text-muted-foreground">Form, head to head and match info sit here on phones.</p> : undefined} />
}

function ComboPack({ mega }: { mega?: boolean }) {
  const combo = useMemo(() => (mega ? megaCombos('all').find((c) => c.legs.length >= 5) : featuredCombos('all')[0]), [mega])
  return combo ? <ComboPackCard combo={combo} kind={mega ? 'mega combo' : 'combo'} fluid /> : null
}

function FadeShelfDemo() {
  const combos = useMemo(() => featuredCombos('all').slice(0, 6), [])
  return (
    <V5Shelf title="Popular combos" bleedRight={false} fill={3} className="mb-0">
      {combos.map((c) => (
        <ComboPackCard key={c.id} combo={c} />
      ))}
    </V5Shelf>
  )
}

function BuilderSlipDemo() {
  const picks = useMemo(() => sampleLegs(3), [])
  return (
    <div className="flex h-[620px] flex-col [&>aside]:!max-h-none [&>aside]:flex-1">
      <SoccerBetslip inline variant="v5" picks={picks} onRemove={() => {}} onClear={() => {}} />
    </div>
  )
}

/** The Intercom panel is light — the links sit on the same white card here. */
function IntercomHomePreview() {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-white p-4 text-zinc-900 shadow-lg">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Design library</p>
      <IntercomDesignLinks />
    </div>
  )
}

const MeterDemo = ({ legs }: { legs: number }) => <ComboBoostMeter picks={sampleLegs(legs)} />

/** DS-0030 — hover the tile to see the pull-out (needs a mouse). */
function TilePopOutDemo({ dense }: { dense?: boolean }) {
  const game = ORIGINALS_GAMES[dense ? 3 : 0]
  return game ? <CasinoGameTile game={game} dense={dense} onPopOut={(g) => openMiniPlayer(g)} /> : null
}

/** DS-0030 — open one or several mini players over the page. */
function MiniPlayerDemo() {
  useEffect(() => () => closeMiniPlayer(), [])
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" className="bg-transparent" onClick={() => openMiniPlayer(ORIGINALS_GAMES[0])}>
        Open one
      </Button>
      <Button type="button" variant="outline" className="bg-transparent" onClick={() => ORIGINALS_GAMES.slice(0, 3).forEach((g) => openMiniPlayer(g))}>
        Open three
      </Button>
      <Button type="button" variant="outline" className="bg-transparent" onClick={() => closeMiniPlayer()}>
        Close all
      </Button>
      <CasinoMiniPlayer />
    </div>
  )
}

// ─── Registry ──────────────────────────────────────────────────

export const CHANGE_COMPONENTS: Record<string, ComponentPreview[]> = {
  'DS-0031': [
    {
      name: 'StoryListView',
      kind: 'New',
      file: 'components/lumen/user-stories/user-stories-app.tsx',
      note: 'The list of stories: grouped by section (all) or by page (one section); a status dot, the id, the title, the story in one line, page and journey tags.',
      scenarios: SCENARIOS.stories,
      variants: [
        { label: 'Casino, by page', render: () => <StoryListView stories={filterStories(STORIES, { section: 'casino' })} bySection={false} onOpen={() => {}} />, width: 420 },
        { label: 'Search “deposit”, by section', render: () => <StoryListView stories={filterStories(STORIES, { q: 'deposit' })} bySection onOpen={() => {}} />, width: 420 },
      ],
    },
    {
      name: 'StoryDetail',
      kind: 'New',
      file: 'components/lumen/user-stories/user-stories-app.tsx',
      note: 'One story: the sentence (As a … I want … so that …), Today for gaps, acceptance criteria, the live demo and related journeys and changes.',
      variants: [
        { label: 'Live today', render: () => <StoryDetailPreview id="US-0025" /> },
        { label: 'Gap', render: () => <StoryDetailPreview id="US-0016" /> },
      ],
    },
  ],
  'DS-0030': [
    {
      name: 'CasinoGameTile',
      kind: 'Changed',
      file: 'components/lumen/casino-game-tile.tsx',
      note: 'V5: hovering a tile shows only the pull-out (bottom right), no play button or dim; it opens the game in a mini player that flies out of the tile. A click on the tile still plays. Mouse only. Optional onPopOut, so V1–V3 are unchanged.',
      variants: [
        { label: 'Hover me', render: () => <TilePopOutDemo />, width: 200 },
        { label: 'Top 10 (dense)', render: () => <TilePopOutDemo dense />, width: 200 },
      ],
    },
    {
      name: 'CasinoMiniPlayer',
      kind: 'Changed',
      file: 'components/lumen/v5/casino-mini-player.tsx',
      note: 'Several games at once: up to 4 on desktop (1 on phones), each dragged, brought to the front, put in theatre view, sent full screen or closed on its own. A game already open comes to the front.',
      render: () => <MiniPlayerDemo />,
      scenarios: SCENARIOS.mini,
    },
  ],
  'DS-0029': [
    {
      name: 'SearchNoResults',
      kind: 'New',
      file: 'components/lumen/casino-search-overlay.tsx',
      note: 'What search shows when nothing matches: “Did you mean …?” for a typo, otherwise a hint; popular searches as stroked pills. Popular games sit below it in the overlay.',
      scenarios: SCENARIOS.search,
      variants: [
        { label: 'No match', render: () => <SearchNoResults onSearch={() => {}} />, width: 560 },
        { label: 'Looks like a typo', render: () => <SearchNoResults suggestion="Blackjack" onSearch={() => {}} />, width: 560 },
        { label: 'Phone', render: () => <SearchNoResults onSearch={() => {}} />, width: 360 },
      ],
    },
  ],
  'DS-0001': [
    {
      name: 'KMarketCard',
      kind: 'New',
      file: 'components/lumen/v5/v5-market-cards.tsx',
      note: 'Market card: chance bar, multiplier, Yes / No pills. Tap Yes or No to select.',
      scenarios: SCENARIOS.card,
      variants: [
        { label: 'Spread', render: () => <CardDemo kind="spread" />, width: 420 },
        { label: 'Game props', render: () => <CardDemo kind="props" />, width: 420 },
      ],
    },
  ],
  'DS-0002': [
    {
      name: 'ComboPackCard',
      kind: 'New',
      file: 'components/lumen/v5/v5-shelves.tsx',
      note: 'A ready-made combo: legs, payout and volume; one tap adds every leg.',
      variants: [{ label: 'Popular combo', render: () => <ComboPack />, width: 380 }],
    },
    {
      name: 'BuildOwnCard',
      kind: 'New',
      file: 'components/lumen/v5/combo-builder.tsx',
      note: 'Entry card into the builder with the combo mark and sheen.',
      variants: [{ label: 'Default', render: () => <BuildOwnCard sport="all" />, width: 380 }],
    },
  ],
  'DS-0003': [
    {
      name: 'V5PillTrack',
      kind: 'New',
      file: 'components/lumen/v5/v5-pill-track.tsx',
      note: 'Market views. The red thumb slides to the picked view.',
      scenarios: SCENARIOS.pills,
      variants: [{ label: 'Interactive', render: () => <PillDemo /> }],
    },
  ],
  'DS-0007': [
    {
      name: 'SportsActivity',
      kind: 'New',
      file: 'components/lumen/v5/v5-activity.tsx',
      note: 'Live feed of bets. Tap a price to copy the bet; hover pauses.',
      variants: [{ label: 'All sports', render: () => <SportsActivity sport="all" /> }],
    },
  ],
  'DS-0008': [
    {
      name: 'GenTracker',
      kind: 'New',
      file: 'components/lumen/v5/v5-tracker.tsx',
      note: 'Tracker per sport surface; phones add a Stats tab.',
      variants: [
        { label: 'Desktop', render: () => <TrackerDemo />, width: 420 },
        { label: 'Phone (Stats tab)', render: () => <TrackerDemo withStats />, width: 360 },
      ],
    },
  ],
  'DS-0009': [
    {
      name: 'TicketReceipt',
      kind: 'New',
      file: 'components/lumen/soccer-betslip.tsx',
      note: 'Notched ticket: legs on top, stake and to-win below.',
      scenarios: SCENARIOS.receipt,
      variants: [{ label: '3-leg combo', render: () => <div className="dark rounded-[14px] bg-popover p-4"><TicketReceipt bet={sampleBet(3)} /></div>, width: 380 }],
    },
  ],
  'DS-0010': [
    {
      name: 'ComboBoostMeter',
      kind: 'New',
      file: 'components/lumen/v5/v5-combo-boost.tsx',
      note: 'Boost ladder. Legs at 1.50x+ count; green once a boost is on.',
      scenarios: SCENARIOS.meter,
      variants: [
        { label: '2 legs', render: () => <MeterDemo legs={2} />, width: 380 },
        { label: '4 legs (x1.05)', render: () => <MeterDemo legs={4} />, width: 380 },
        { label: '6 legs (x1.15)', render: () => <MeterDemo legs={6} />, width: 380 },
        { label: '12 legs (x1.5)', render: () => <MeterDemo legs={12} />, width: 380 },
      ],
    },
  ],
  'DS-0011': [
    {
      name: 'V5StakeBox',
      kind: 'Changed',
      file: 'components/lumen/soccer-betslip.tsx',
      note: 'Stake field: filled, animated edge, “$” and caret when empty. Type to try it.',
      scenarios: SCENARIOS.stake,
      variants: [
        { label: 'Empty', render: () => <StakeDemo initial="0.00" />, width: 380 },
        { label: 'With stake', render: () => <StakeDemo initial="25.00" />, width: 380 },
        { label: 'Error', render: () => <StakeDemo initial="0.00" error />, width: 380 },
      ],
    },
  ],
  'DS-0012': [
    {
      name: 'PendingVeil',
      kind: 'New',
      file: 'components/lumen/v5/combo-ui.tsx',
      note: 'Loading state on a pressed card: content blurred, spinner centred.',
      scenarios: SCENARIOS.card,
      variants: [{ label: 'Loading', render: () => <LoadingCardDemo />, width: 420 }],
    },
  ],
  'DS-0013': [
    {
      name: 'KMarketCard (spread rows)',
      kind: 'Changed',
      file: 'lib/lumen/v5-markets.ts',
      note: 'Rows lead with the line; team on the second line.',
      scenarios: SCENARIOS.card,
      variants: [{ label: 'Phone width', render: () => <CardDemo kind="spread" />, width: 343 }],
    },
  ],
  'DS-0014': [
    {
      name: 'KMarketCard',
      kind: 'Changed',
      file: 'components/lumen/v5/v5-market-cards.tsx',
      note: 'Whole card is a link; Yes / No and the line picker stay their own taps.',
      scenarios: SCENARIOS.card,
      variants: [
        { label: 'Default', render: () => <CardDemo kind="spread" />, width: 420 },
        { label: 'Pressed (loading)', render: () => <LoadingCardDemo />, width: 420 },
      ],
    },
  ],
  'DS-0015': [
    {
      name: 'SoccerBetslip (combo builder)',
      kind: 'Changed',
      file: 'components/lumen/soccer-betslip.tsx',
      note: 'Builder slip: combo mark, “Combo builder”, multiplier title, numbered legs, “Place combo”.',
      scenarios: SCENARIOS.slip,
      variants: [{ label: '3 legs', render: () => <BuilderSlipDemo />, width: 380 }],
    },
  ],
  'DS-0017': [
    {
      name: 'LeagueMenu',
      kind: 'Changed',
      file: 'components/lumen/v5/v5-league-menu.tsx',
      note: 'All leagues opens a dropdown (search, close). Chips light up with a spinner when tapped.',
      scenarios: SCENARIOS.league,
      variants: [{ label: 'Soccer', render: () => <LeagueMenuDemo /> }],
    },
  ],
  'DS-0018': [
    {
      name: 'ComboPackCard (mega)',
      kind: 'Changed',
      file: 'components/lumen/v5/v5-shelves.tsx',
      note: 'Mega combo: 5+ legs.',
      variants: [{ label: 'Mega combo', render: () => <ComboPack mega />, width: 380 }],
    },
  ],
  'DS-0019': [
    {
      name: 'V5Shelf edge fade',
      kind: 'Changed',
      file: 'components/lumen/v5/v5-shelves.tsx · components/ui/edge-fade.ts',
      note: 'Scroll the row: the side with more to come fades out.',
      variants: [{ label: 'Shelf', render: () => <FadeShelfDemo /> }],
    },
  ],
  'DS-0027': [
    {
      name: 'IntercomDesignLinks',
      kind: 'New',
      file: 'components/site/intercom-fab.tsx',
      note: 'Intercom Home tab, under Site version: Changelog and Journey maps — each launches over the page, close to get back.',
      variants: [{ label: 'Intercom Home', render: () => <IntercomHomePreview />, width: 360 }],
    },
  ],
  'DS-0026': [
    {
      name: 'SoccerBetslip (placing states)',
      kind: 'Changed',
      file: 'components/lumen/soccer-betslip.tsx',
      note: 'Placing spinner, failure note (nothing taken), offline note and “Try again” — through the sandbox prop the demo never passes.',
      scenarios: SCENARIOS.slip,
    },
    {
      name: 'LeagueMenu (failed load)',
      kind: 'Changed',
      file: 'components/lumen/v5/v5-league-menu.tsx',
      note: 'pendingResetKey clears the tapped chip’s spinner when its league fails to load.',
      scenarios: SCENARIOS.league,
    },
  ],
  'DS-0020': [
    {
      name: 'PopularCarousel',
      kind: 'New',
      file: 'components/lumen/v5/v5-shelves.tsx',
      note: 'Live and big games grouped by league.',
      variants: [{ label: 'All sports', render: () => <PopularCarousel sport="all" /> }],
    },
    {
      name: 'PopularLeagues',
      kind: 'New',
      file: 'components/lumen/v5/v5-widgets.tsx',
      note: 'Leagues with live counts; opens the league page.',
      variants: [{ label: 'All sports', render: () => <PopularLeagues /> }],
    },
    {
      name: 'TrendingHero',
      kind: 'New',
      file: 'components/lumen/v5/v5-widgets.tsx',
      note: 'Trending games with chance charts (homepage title: Trending sports).',
      variants: [{ label: 'All sports', render: () => <TrendingHero sport="all" title="Trending sports" /> }],
    },
    {
      name: 'CasinoActivityFeed',
      kind: 'New',
      file: 'components/lumen/v5/v5-casino-activity.tsx',
      note: 'Casino feed in the sports feed’s shape; the whole row opens the game.',
      variants: [{ label: 'Casino', render: () => <CasinoActivityFeed /> }],
    },
  ],
}


export function changeComponentCount(id: string): number {
  return CHANGE_COMPONENTS[id]?.length ?? 0
}

export function changeScenarioCount(id: string): number {
  return (CHANGE_COMPONENTS[id] ?? []).reduce((n, c) => n + (c.scenarios?.count ?? 0), 0)
}

const baseName = (name: string) => name.replace(/\s*\(.*\)\s*$/, '').replace(/ edge fade$/, '')
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** V5 elements: every component a change touched, once, with the changes that touched it. */
export function v5Elements(): LibElement[] {
  const map = new Map<string, LibElement>()
  for (const change of CHANGES) {
    for (const p of CHANGE_COMPONENTS[change.id] ?? []) {
      const name = baseName(p.name)
      const id = `v5-${slug(name)}`
      const prev = map.get(id)
      if (prev) {
        prev.changes.push(change.id)
        /* The newest change's preview wins; keep states and scenarios from earlier changes it doesn't repeat. */
        prev.preview = {
          ...p,
          name,
          variants: p.variants ?? prev.preview.variants,
          render: p.render ?? prev.preview.render,
          scenarios: p.scenarios ?? prev.preview.scenarios,
        }
        prev.demoHref = change.links[0]?.href ?? prev.demoHref
      } else if (change.version === 'v5') {
        map.set(id, { id, version: 'v5', group: change.area, preview: { ...p, name }, demoHref: change.links[0]?.href, changes: [change.id] })
      }
    }
  }
  return [...map.values()]
}

export function elementIdFor(name: string): string {
  return `v5-${slug(baseName(name))}`
}

/** Change page section — each component the change touched, isolated. */
export function ChangeComponents({ id, onOpenElement }: { id: string; onOpenElement?: (elementId: string) => void }) {
  const list = CHANGE_COMPONENTS[id]
  if (!list?.length) return null
  return (
    <div className="flex flex-col gap-5">
      {list.map((c) => (
        <div key={c.name} className="flex flex-col gap-2">
          <ComponentBlock preview={c} />
          {onOpenElement && changeById(id)?.version === 'v5' ? (
            <button
              type="button"
              onClick={() => onOpenElement(elementIdFor(c.name))}
              className="self-start text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              See {baseName(c.name)} in the V5 library →
            </button>
          ) : null}
        </div>
      ))}
    </div>
  )
}

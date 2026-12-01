'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconDeviceGamepad2,
  IconFlame,
  IconSparkles,
  IconTrophy,
} from '@tabler/icons-react'
import { CasinoActivity } from '@/components/lumen/casino-lobby-page'
import { useShell } from '@/components/site/shell-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Typography } from '@/components/ui/typography'
import { type CasinoLobbyGame } from '@/lib/lumen/casino-lobby-catalog'
import {
  findCatalogGame,
  findGameBySlug,
  gameArticle,
  gameInfo,
  gameInfoHref,
  moreLikeThis,
  playingNow,
  railGames,
  releasedAgo,
  rememberGameForInfo,
  type GameInfo,
  type RailList,
} from '@/lib/lumen/casino-game-info'
import { cn } from '@/lib/utils'

/** The V1 card (Daily Race, VIP progress): Lumen radius, border, card surface, soft shadow. */
const CARD = 'rounded-[10px] border border-border bg-card shadow-[0_0_16px_rgba(0,0,0,0.06)]'
/**
 * Lumen colours are plain CSS variables, so Tailwind's /opacity shortcuts don't render on them: mix them instead.
 * The `color:` label matters: without it cn() reads the mix as a border width and drops `border`.
 */
const STROKE = 'border border-[color:color-mix(in_srgb,var(--foreground)_28%,transparent)]'
/** A stroke button on the game's art: white in both themes, lights up on hover, border unchanged. */
const ON_ART_STROKE = 'border border-white/40 text-white hover:bg-white/10 hover:text-white'
/** Long-form body copy. */
const BODY = 'text-[15px] leading-7 text-[color:color-mix(in_srgb,var(--foreground)_78%,transparent)]'
/** The rail sits under the shell chrome while the article scrolls. */
const STICKY = 'lg:sticky lg:top-[calc(var(--shell-chrome-h,140px)+16px)]'

const RAIL: { value: RailList; label: string; Icon: typeof IconFlame }[] = [
  { value: 'for-you', label: 'Games for you', Icon: IconFlame },
  { value: 'top', label: 'Top games', Icon: IconTrophy },
  { value: 'new', label: 'New releases', Icon: IconSparkles },
]

function seed(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

function BackButton() {
  const router = useRouter()
  return (
    <button
      type="button"
      aria-label="Go back"
      onClick={() => {
        if (typeof window !== 'undefined' && window.history.length > 1) router.back()
        else router.push('/casino')
      }}
      className={cn(
        'shell-chrome-btn inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-foreground',
        'outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring',
      )}
    >
      <IconChevronLeft className="size-5" strokeWidth={1.5} />
    </button>
  )
}

/** The game's actions. Logged out: Play for Real (onboarding) and Demo Play (fun money). Logged in: Play now. */
function GameActions({ game, info, className }: { game: CasinoLobbyGame; info: GameInfo; className?: string }) {
  const { launchGame, loggedIn, openAuth } = useShell()
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {loggedIn ? (
        <Button size="lg" className="h-11 px-8 text-base font-semibold" onClick={() => launchGame(game)}>
          Play now
        </Button>
      ) : (
        <>
          <Button size="lg" className="h-11 flex-1 px-8 text-base font-semibold sm:flex-none" onClick={() => openAuth('join')}>
            Play for Real
          </Button>
          {info.demo ? (
            <Button
              size="lg"
              variant="outline"
              className={cn('h-11 flex-1 bg-transparent px-8 text-base font-semibold sm:flex-none', ON_ART_STROKE)}
              onClick={() => launchGame(game, null, { demo: true })}
            >
              Demo Play
            </Button>
          ) : null}
        </>
      )}
    </div>
  )
}

/** A data table: a quiet header band, hairline rows. `facts` = label on the left, value on the right. */
function DataTable({ columns, rows, facts = false }: { columns: string[]; rows: string[][]; facts?: boolean }) {
  const align = (i: number, n: number) => (i === 0 ? 'text-left' : i === n - 1 ? 'text-right' : 'text-center')
  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full border-separate border-spacing-0 text-sm sm:text-[15px]">
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={cn(
                  'bg-muted px-3 py-3.5 text-sm font-semibold text-foreground sm:px-5',
                  i === 0 && 'rounded-l-lg',
                  i === columns.length - 1 && 'rounded-r-lg',
                  align(i, columns.length),
                )}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.join('|')} className="[&:last-child>td]:border-b-0">
              {r.map((cell, i) => (
                <td
                  key={i}
                  className={cn(
                    'border-b border-border px-3 py-4 tabular-nums sm:px-5',
                    align(i, r.length),
                    facts ? (i === 0 ? 'text-muted-foreground' : 'text-foreground') : i === 0 ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Section({ name, title, children }: { name: string; title: string; children: React.ReactNode }) {
  return (
    <section data-name={name} aria-label={title} className="mt-12 md:mt-16">
      <Typography as="h2" shape="h3" weight="semibold" className="text-foreground">
        {title}
      </Typography>
      {children}
    </section>
  )
}

/** The right rail: games for you, top games or new releases. Sticky on desktop; below the article on phones. */
function GamesRail({ game }: { game: CasinoLobbyGame }) {
  const [list, setList] = useState<RailList>('for-you')
  const current = RAIL.find((r) => r.value === list) ?? RAIL[0]!
  const games = railGames(game, list)
  return (
    <aside
      data-name="games-for-you"
      aria-label={current.label}
      className={cn(CARD, 'min-w-0 self-start p-4', STICKY, 'lg:max-h-[calc(100dvh-var(--shell-chrome-h,140px)-32px)] lg:overflow-y-auto scrollbar-hide')}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-md px-2 text-base font-semibold text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <current.Icon className="size-5 text-muted-foreground" stroke={1.75} aria-hidden />
            {current.label}
            <IconChevronDown className="size-4 text-muted-foreground" stroke={2} aria-hidden />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-52">
          <DropdownMenuRadioGroup value={list} onValueChange={(v) => setList(v as RailList)}>
            {RAIL.map((r) => (
              <DropdownMenuRadioItem key={r.value} value={r.value}>
                {r.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <ul className="mt-3 flex flex-col gap-1">
        {games.map((g) => {
          const info = gameInfo(g)
          return (
            <li key={g.id}>
              <Link
                href={gameInfoHref(g)}
                onClick={() => rememberGameForInfo(g)}
                className="flex items-center gap-4 rounded-lg p-2 outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.imageSrc} alt="" loading="lazy" decoding="async" className="aspect-[152/207] w-16 shrink-0 rounded-md object-cover" />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-base font-semibold text-foreground">{g.title}</span>
                  <span className="truncate text-sm text-muted-foreground">{g.vendor}</span>
                  <span className="mt-1 text-xs text-muted-foreground">Released {releasedAgo(info.released)}</span>
                  <span className="flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
                    <span aria-hidden className="size-1.5 rounded-full bg-success" />
                    <span className="text-foreground">{playingNow(g).toLocaleString('en-US')}</span> playing
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}

/** Game statistics tab: today's numbers and the latest big wins (demo values, seeded per game). */
function GameStatistics({ game, info }: { game: CasinoLobbyGame; info: GameInfo }) {
  const s = seed(`${game.title}·stats`)
  const playing = playingNow(game)
  const top = info.stats.find((f) => f.label === 'Max win')?.value
  const cells = [
    { label: 'Playing now', value: playing.toLocaleString('en-US') },
    { label: 'Rounds today', value: (playing * (40 + (s % 30))).toLocaleString('en-US') },
    { label: 'Biggest win today', value: money(1200 + (s % 48000) + ((s >>> 8) % 100) / 100) },
    { label: 'Top payout', value: top ?? info.stats.find((f) => f.label === 'Table limits')?.value ?? '–' },
  ]
  const players = ['Hidden', 'ro***17', 'Hidden', 'ka***ne', 'Hidden', 'bl***x']
  const wins = players.map((p, i) => {
    const r = seed(`${game.title}·win${i}`)
    const bet = 5 + (r % 495)
    const multi = 1.5 + ((r >>> 9) % 4800) / 100
    return [p, `${2 + i * 3 + (r % 3)}m ago`, money(bet), `x${multi.toFixed(2)}`, money(bet * multi)]
  })
  return (
    <div data-name="game-statistics">
      <dl className="grid grid-cols-2 gap-x-8 md:grid-cols-4">
        {cells.map((c) => (
          <div key={c.label} className="border-t border-border pb-6 pt-5">
            <dt className="text-sm text-muted-foreground">{c.label}</dt>
            <dd className="mt-2 text-xl font-medium tabular-nums text-foreground md:text-2xl">{c.value}</dd>
          </div>
        ))}
      </dl>
      <Section name="game-recent-wins" title="Recent big wins">
        <p className={cn('mt-3', BODY)}>The latest wins on {game.title}. Players stay hidden unless they choose to show their name.</p>
        <DataTable columns={['Player', 'When', 'Bet', 'Multiplier', 'Payout']} rows={wins} />
      </Section>
    </div>
  )
}

/**
 * A game's own page, where a logged-out player lands on opening a game (logged in, games open in the launcher).
 * Reference: Stake's game page (Chris, Dec 2026: "lots of content and benefits SEO"). A long article on the left
 * (header on the game's blurred cover with Play for Real and Demo Play; Description and Game statistics tabs),
 * and a sticky "Games for you" rail on the right. Activity below.
 */
export function CasinoGameInfoPage({ slug }: { slug: string }) {
  const { launchGame, loggedIn, openAuth } = useShell()
  const [game, setGame] = useState<CasinoLobbyGame | null>(() => findCatalogGame(slug))
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    setGame(findGameBySlug(slug))
    setChecked(true)
  }, [slug])

  if (!game) {
    if (!checked) return <div data-name="game_info" className="min-h-[60vh] w-full bg-background" />
    return (
      <div data-name="game_info" className="w-full bg-background px-6 pb-12 pt-6">
        <Empty className="border border-dashed border-border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconDeviceGamepad2 className="size-6 text-muted-foreground" aria-hidden />
            </EmptyMedia>
            <EmptyTitle>Game not found</EmptyTitle>
            <EmptyDescription>It may have moved. Find it in the casino lobby.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link href="/casino">Go to Casino</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  const info = gameInfo(game)
  const a = gameArticle(game)
  const t = game.title
  const family = game.live ? 'live tables' : 'Originals'
  const playTile = () => {
    if (loggedIn) launchGame(game)
    else if (info.demo) launchGame(game, null, { demo: true })
    else openAuth('join')
  }

  return (
    <div data-name="game_info" className="w-full bg-background pt-4 lg:pb-12">
      <div className="px-6">
        <nav aria-label="Breadcrumb" className="mb-4 flex min-h-10 items-center gap-3">
          <BackButton />
          <ol className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            <li className="shrink-0">
              <Link href="/casino" className="transition-colors hover:text-foreground">
                Casino
              </Link>
            </li>
            <li aria-hidden className="shrink-0">
              <IconChevronRight className="size-3.5" strokeWidth={1.75} />
            </li>
            <li className="shrink-0">
              <Link href={info.category.href} className="transition-colors hover:text-foreground">
                {info.category.label}
              </Link>
            </li>
            <li aria-hidden className="shrink-0">
              <IconChevronRight className="size-3.5" strokeWidth={1.75} />
            </li>
            <li aria-current="page" className="min-w-0 truncate text-foreground">
              {t}
            </li>
          </ol>
        </nav>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
          <article data-name="game-article" className={cn(CARD, 'min-w-0 overflow-hidden')}>
            {/* Header: on the game's cover, blurred, with an even dim so the text reads. */}
            <header data-name="game-header" className="relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={game.imageSrc} alt="" aria-hidden className="pointer-events-none absolute inset-0 size-full scale-150 object-cover blur-[64px] saturate-[1.15]" />
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-black/45" />
              <div className="relative flex flex-col gap-6 p-6 md:flex-row md:items-end md:justify-between md:p-8">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white/70">{info.kicker}</p>
                  <Typography as="h1" shape="h1" weight="bold" className="mt-2 text-3xl leading-tight tracking-tight text-white md:text-5xl">
                    {t}
                  </Typography>
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/75">
                    <span>{game.vendor}</span>
                    <span aria-hidden className="hidden h-3.5 w-px bg-white/30 sm:block" />
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <span aria-hidden className="size-2 rounded-full bg-success" />
                      <span className="text-white">{playingNow(game).toLocaleString('en-US')}</span> playing
                    </span>
                    <span aria-hidden className="hidden h-3.5 w-px bg-white/30 sm:block" />
                    <span>Released {info.released}</span>
                  </p>
                </div>
                <GameActions game={game} info={info} className="shrink-0" />
              </div>
            </header>

            <div className="p-6 md:p-8">
              <Tabs defaultValue="description">
                <TabsList>
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="statistics">Game statistics</TabsTrigger>
                </TabsList>

                <TabsContent value="description" className="mt-8">
                  {/* Intro: the tile, what it is, the tags. */}
                  <div data-name="game-intro" className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
                    <button
                      type="button"
                      onClick={playTile}
                      aria-label={loggedIn ? `Play ${t}` : info.demo ? `Demo Play ${t}` : `Play ${t} for real`}
                      className="group w-36 shrink-0 overflow-hidden rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-44"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={game.imageSrc} alt={t} className="aspect-[152/207] w-full object-cover transition-[filter] duration-200 group-hover:brightness-110" />
                    </button>
                    <div className="min-w-0">
                      <ul aria-label="Tags" className="flex flex-wrap gap-2">
                        {a.tags.map((tag) => (
                          <li key={tag} className={cn('inline-flex h-8 items-center rounded-full px-3 text-sm text-foreground', STROKE)}>
                            {tag}
                          </li>
                        ))}
                      </ul>
                      <div className={cn('mt-5 space-y-4', BODY)}>
                        {a.intro.map((p) => (
                          <p key={p}>{p}</p>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Section name="game-how" title={`How to play ${t}`}>
                    <p className={cn('mt-3', BODY)}>{a.howIntro}</p>
                    <ol className="mt-6 grid gap-3 md:grid-cols-3 md:gap-4">
                      {info.how.map((step, i) => (
                        <li
                          key={step}
                          className="flex items-center gap-4 rounded-[14px] border border-border p-5 md:min-h-[140px] md:flex-col md:items-start md:justify-between md:gap-6 md:p-6"
                        >
                          <span className={cn('inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums text-foreground', STROKE)}>
                            {i + 1}
                          </span>
                          <span className="text-lg font-medium leading-snug text-foreground">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </Section>

                  <Section name="game-pays" title={`What ${t} pays`}>
                    <p className={cn('mt-3', BODY)}>{a.pays.caption}</p>
                    <DataTable columns={a.pays.columns} rows={a.pays.rows} />
                  </Section>

                  <Section name="game-features" title={`How the features work in ${t}`}>
                    <div className="mt-2">
                      {a.features.map((f) => (
                        <div key={f.title} className="mt-6">
                          <h3 className="text-base font-semibold text-foreground">{f.title}</h3>
                          <p className={cn('mt-2', BODY)}>{f.body}</p>
                        </div>
                      ))}
                    </div>
                  </Section>

                  <Section name="game-odds" title={`RTP, max win and bet range for ${t}`}>
                    <div className={cn('mt-3 space-y-4', BODY)}>
                      {a.odds.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                  </Section>

                  <Section name="game-deposit" title={`How to deposit and play ${t}`}>
                    <div className={cn('mt-3 space-y-4', BODY)}>
                      {a.deposit.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                  </Section>

                  <Section name="game-more" title={`More ${family} you can play`}>
                    <p className={cn('mt-3', BODY)}>If you like {t}, try these next:</p>
                    <ul className={cn('mt-3 list-disc space-y-2 pl-5 marker:text-muted-foreground', BODY)}>
                      {moreLikeThis(game).map((g) => (
                        <li key={g.id}>
                          <Link
                            href={gameInfoHref(g)}
                            onClick={() => rememberGameForInfo(g)}
                            className="text-foreground underline decoration-[color:color-mix(in_srgb,var(--foreground)_35%,transparent)] underline-offset-4 transition-colors hover:decoration-foreground"
                          >
                            {g.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </Section>

                  <Section name="game-information" title="Game information">
                    <DataTable facts columns={['Title', t]} rows={a.facts.map((f) => [f.label, f.value])} />
                  </Section>
                </TabsContent>

                <TabsContent value="statistics" className="mt-8">
                  <GameStatistics game={game} info={info} />
                </TabsContent>
              </Tabs>
            </div>
          </article>

          <GamesRail game={game} />
        </div>
      </div>

      <div data-name="game-info-more" className="mt-8 lg:mt-10">
        <CasinoActivity />
      </div>
    </div>
  )
}

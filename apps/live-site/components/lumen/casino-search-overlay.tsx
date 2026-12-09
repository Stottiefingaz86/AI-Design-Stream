'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { IconFilter, IconSearch, IconSearchOff, IconX } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Typography } from '@/components/ui/typography'
import { CasinoGameTile } from '@/components/lumen/casino-game-tile'
import { Skeleton } from '@/components/lumen/casino-lobby-skeleton'
import { useShellOptional } from '@/components/site/shell-context'
import {
  LIVE_GAMES,
  NEW_GAMES,
  ORIGINALS_GAMES,
  type CasinoLobbyGame,
} from '@/lib/lumen/casino-lobby-catalog'
import {
  POPULAR_SEARCHES,
  SEARCH_DEBOUNCE_MS,
  SEARCH_MAX_QUERY,
  SEARCH_PAGE_SIZE,
  isAbortError,
  normalizeQuery,
  peekSearch,
  searchGames,
} from '@/lib/lumen/casino-search'
import { cn } from '@/lib/utils'

/** Figma Casino Master Search `536:264454` — empty enabled / recommended. */
const RECOMMENDED: CasinoLobbyGame[] = [
  ...ORIGINALS_GAMES.slice(0, 8),
  ...LIVE_GAMES.slice(0, 2),
  ...NEW_GAMES.slice(0, 2),
]

/**
 * Under "No games found": 12 different games, which fill whole rows of the 2/3/4/6-column grid;
 * the 8-column grid (xl) shows the first 8, one full row.
 */
const POPULAR_GAMES: CasinoLobbyGame[] = (() => {
  const seen = new Set<string>()
  return [...ORIGINALS_GAMES, ...LIVE_GAMES].filter((g) => {
    const key = g.title.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).slice(0, 12)
})()

/** Results on screen for one query; more pages are appended by "Load more". */
type Results = { q: string; games: CasinoLobbyGame[]; total: number; suggestion?: string }

const GRID = 'grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8'

/**
 * No results (DS-0029): never a blank box. A short way forward ("Did you mean …?" when it looks like a
 * typo, otherwise check the spelling), popular searches as stroked pills, and games to play below it.
 * The query itself is already in the heading above, so it isn't repeated here.
 */
export function SearchNoResults({
  suggestion,
  onSearch,
  className,
}: {
  suggestion?: string
  onSearch: (term: string) => void
  className?: string
}) {
  return (
    <Empty data-name="search-no-results" className={cn('flex-none gap-5 p-0 py-6 md:p-0 md:py-10', className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <IconSearchOff className="size-6 text-muted-foreground" stroke={2} aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="font-semibold">No games found</EmptyTitle>
        <EmptyDescription>
          {suggestion ? (
            <>
              Did you mean{' '}
              <button
                type="button"
                onClick={() => onSearch(suggestion)}
                className="rounded-sm font-semibold text-foreground underline decoration-muted-foreground underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {suggestion}
              </button>
              ?
            </>
          ) : (
            'Check the spelling or try fewer letters.'
          )}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="max-w-xl gap-3">
        <p className="text-xs text-muted-foreground">Popular searches</p>
        <div className="flex flex-wrap justify-center gap-2">
          {POPULAR_SEARCHES.map((term) => (
            <Button
              key={term}
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-full bg-transparent px-3.5"
              onClick={() => onSearch(term)}
            >
              {term}
            </Button>
          ))}
        </div>
      </EmptyContent>
    </Empty>
  )
}

const POP_IN = {
  initial: { opacity: 0, scale: 0.96, y: 10 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98, y: 6 },
  transition: { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.85 },
}

/**
 * Full-viewport search — portaled to `document.body` with `data-casino-search-root`
 * so legacy `body > div { position: relative !important }` rules cannot unstick it.
 */
export function CasinoSearchOverlay({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const titleId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [mounted, setMounted] = useState(false)
  const shell = useShellOptional()

  const q = normalizeQuery(query)
  const [results, setResults] = useState<Results | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const moreRef = useRef<AbortController | null>(null)

  /*
   * Guardrails: wait for a pause in typing, ask for one page, cancel what is no longer needed.
   * "a" → delete → "b" sends one request for "b"; the "a" request is never sent or is cancelled.
   */
  useEffect(() => {
    moreRef.current?.abort()
    setLoadingMore(false)
    setFailed(false)
    if (!q) {
      setResults(null)
      setLoading(false)
      return
    }
    const cached = peekSearch(q)
    if (cached) {
      setResults({ q, games: cached.games, total: cached.total, suggestion: cached.suggestion })
      setLoading(false)
      return
    }
    setLoading(true)
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => {
      searchGames(q, { offset: 0, limit: SEARCH_PAGE_SIZE, signal: ctrl.signal })
        .then((page) => {
          setResults({ q, games: page.games, total: page.total, suggestion: page.suggestion })
          setLoading(false)
        })
        .catch((e) => {
          if (isAbortError(e)) return
          setFailed(true)
          setLoading(false)
        })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      window.clearTimeout(timer)
      ctrl.abort()
    }
  }, [q, retry])

  const loadMore = useCallback(() => {
    if (!results || loadingMore || results.games.length >= results.total) return
    moreRef.current?.abort()
    const ctrl = new AbortController()
    moreRef.current = ctrl
    setLoadingMore(true)
    searchGames(results.q, { offset: results.games.length, limit: SEARCH_PAGE_SIZE, signal: ctrl.signal })
      .then((page) => {
        setResults((r) => (r && r.q === results.q ? { ...r, games: [...r.games, ...page.games], total: page.total } : r))
        setLoadingMore(false)
      })
      .catch((e) => {
        if (!isAbortError(e)) setLoadingMore(false)
      })
  }, [results, loadingMore])

  const showingResults = q.length > 0
  /** Results for the current query; while the next one loads, the last results stay on screen, dimmed. */
  const current = results && results.q === q ? results : null
  const stale = showingResults && loading && results !== null
  const games = showingResults ? (results?.games ?? []) : RECOMMENDED
  const remaining = current ? current.total - current.games.length : 0
  /** Nothing matched. Stays on screen (dimmed) while the next query loads, so there's no blank flash. */
  const noResults = showingResults && results !== null && results.total === 0
  const searchFor = useCallback((term: string) => {
    setQuery(term)
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) {
      setQuery('')
      return
    }
    const scroll = document.getElementById('shell-scroll')
    const prevBody = document.body.style.overflow
    const prevScroll = scroll instanceof HTMLElement ? scroll.style.overflow : ''
    document.body.style.overflow = 'hidden'
    if (scroll instanceof HTMLElement) scroll.style.overflow = 'hidden'
    const t = window.setTimeout(() => inputRef.current?.focus(), 180)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevBody
      if (scroll instanceof HTMLElement) scroll.style.overflow = prevScroll
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          key="casino-search"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-casino-search-root=""
          data-name="search_content"
          className="fixed inset-0 z-[300] flex flex-col bg-background origin-center"
          initial={POP_IN.initial}
          animate={POP_IN.animate}
          exit={{ ...POP_IN.exit, transitionEnd: { display: 'none' } }}
          transition={POP_IN.transition}
        >
          <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col gap-6 overflow-y-auto overscroll-contain px-4 pb-10 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-6">
            <div className="flex items-center gap-4">
              <div className="relative min-w-0 flex-1">
                <IconSearch
                  className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground"
                  stroke={2}
                  aria-hidden
                />
                <Input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  maxLength={SEARCH_MAX_QUERY}
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  placeholder="Search"
                  aria-label="Search games"
                  className={cn(
                    'h-10 border-border bg-background pl-9 shadow-none',
                    'focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-0',
                  )}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="h-10 shrink-0 gap-1.5 px-3"
                onClick={onClose}
              >
                Close
                <IconX className="size-4" stroke={2} aria-hidden />
              </Button>
            </div>

            <div className="flex h-8 items-center gap-4">
              <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5">
                <IconFilter className="size-3.5" stroke={2} aria-hidden />
                Advanced Search
              </Button>
              <Typography as="p" shape="small" variant="muted">
                No filters applied
              </Typography>
            </div>

            <div className="flex flex-1 flex-col gap-4 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
              <div className="flex items-baseline justify-between gap-4">
                <Typography as="h2" id={titleId} shape="h4" weight="semibold" className="min-w-0 truncate">
                  {showingResults ? `Results for “${query.trim()}”` : 'Recommended games'}
                </Typography>
                {showingResults ? (
                  <p aria-live="polite" className="shrink-0 text-sm tabular-nums text-muted-foreground">
                    {current && !loading ? `${current.total} ${current.total === 1 ? 'game' : 'games'}` : 'Searching…'}
                  </p>
                ) : null}
              </div>

              {failed ? (
                <div className="flex flex-col items-center gap-4 rounded-[10px] border border-border px-4 py-12 text-center text-sm text-muted-foreground">
                  Search isn’t available right now.
                  <Button type="button" variant="outline" className="bg-transparent" onClick={() => setRetry((n) => n + 1)}>
                    Try again
                  </Button>
                </div>
              ) : showingResults && loading && !results ? (
                <div aria-hidden className={GRID}>
                  {Array.from({ length: 12 }, (_, i) => (
                    <div key={i} className="flex justify-center">
                      <Skeleton className="h-[207px] w-[152px]" />
                    </div>
                  ))}
                </div>
              ) : noResults ? (
                <div aria-busy={stale} className={cn('flex flex-col gap-8 transition-opacity duration-150 md:gap-12', stale && 'opacity-50')}>
                  <SearchNoResults suggestion={results?.suggestion} onSearch={searchFor} />
                  <section aria-labelledby={`${titleId}-popular`} className="flex flex-col gap-4">
                    <Typography as="h3" id={`${titleId}-popular`} shape="h4" weight="semibold">
                      Popular games
                    </Typography>
                    <div className={GRID}>
                      {POPULAR_GAMES.map((game, i) => (
                        <div key={`pop-${game.id}`} className={cn('flex justify-center', i >= 8 && 'xl:hidden')}>
                          <CasinoGameTile game={game} onLaunch={shell?.launchGame} />
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              ) : (
                <>
                  <div
                    aria-busy={stale}
                    className={cn(GRID, 'transition-opacity duration-150', stale && 'opacity-50')}
                  >
                    {games.map((game) => (
                      <div key={`${showingResults ? 'r' : 'rec'}-${game.id}`} className="flex justify-center">
                        <CasinoGameTile game={game} onLaunch={shell?.launchGame} />
                      </div>
                    ))}
                  </div>
                  {showingResults && current && !loading && remaining > 0 ? (
                    <div data-name="search-load-more" className="flex flex-col items-center gap-3 pt-4">
                      <p className="text-sm tabular-nums text-muted-foreground">
                        Showing {current.games.length} of {current.total}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-10 min-w-[160px] bg-transparent px-6 font-semibold"
                        disabled={loadingMore}
                        onClick={loadMore}
                      >
                        {loadingMore ? 'Loading…' : 'Load more'}
                      </Button>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}

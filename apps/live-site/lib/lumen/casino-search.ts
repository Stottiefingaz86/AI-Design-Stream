/**
 * Casino game search: the contract front-end builds against, with a stand-in for the API.
 *
 * Guardrails (the spec):
 * - One letter is enough to search, but results come in pages of SEARCH_PAGE_SIZE (24: fills every
 *   row of the 2/3/4/6/8-column grid). "Load more" asks for the next page; never the whole catalogue.
 * - The overlay waits SEARCH_DEBOUNCE_MS after the last keystroke before asking, and cancels the
 *   request it no longer needs (AbortSignal). Typing "a", deleting it and typing "b" sends one request.
 * - Pages are cached per query for a few minutes, so going back to an earlier query is instant.
 * - Queries are trimmed, lower-cased, spaces collapsed and capped at SEARCH_MAX_QUERY characters.
 * - Ranking: title starts with the query, then a word in the title starts with it, then it appears anywhere.
 *
 * - No results: the first page carries `suggestion`, the closest game name when the query looks like a
 *   typo ("blakjack" → "Blackjack"), so the overlay can ask "Did you mean …?". Nothing when it's not close.
 *
 * The API should mirror this: GET /casino/search?q=&offset=&limit= → { games, total, suggestion? }, with the
 * limit capped on the server (50), a search index rather than a table scan, and a per-session rate limit.
 * POPULAR_SEARCHES stands in for the trending searches the API or CMS should own.
 */
import {
  LIVE_BACCARAT_GAMES,
  LIVE_BLACKJACK_GAMES,
  LIVE_GAMES,
  LIVE_OTHER_GAMES,
  LIVE_POKER_GAMES,
  LIVE_ROULETTE_GAMES,
  LIVE_VIP_TABLES,
  ORIGINALS_GAMES,
  type CasinoLobbyGame,
} from '@/lib/lumen/casino-lobby-catalog'

export const SEARCH_PAGE_SIZE = 24
export const SEARCH_DEBOUNCE_MS = 250
export const SEARCH_MAX_QUERY = 64
const SERVER_MAX_LIMIT = 50
const CACHE_TTL_MS = 5 * 60 * 1000
const CACHE_MAX = 50

export type SearchPage = { games: CasinoLobbyGame[]; total: number; suggestion?: string }

/** Offered when nothing matches. Every term returns games (checked by the DS-0029 scenarios). */
export const POPULAR_SEARCHES = ['Blackjack', 'Roulette', 'Baccarat', 'Crash', 'Plinko', 'Mines'] as const

/** Trim, lower-case, collapse spaces, cap the length. */
export function normalizeQuery(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase().slice(0, SEARCH_MAX_QUERY)
}

/** The demo catalogue, one entry per game (the lobby repeats tiles across shelves). */
const INDEX: CasinoLobbyGame[] = (() => {
  const seen = new Set<string>()
  const out: CasinoLobbyGame[] = []
  for (const g of [
    ...ORIGINALS_GAMES,
    ...LIVE_GAMES,
    ...LIVE_VIP_TABLES,
    ...LIVE_BLACKJACK_GAMES,
    ...LIVE_BACCARAT_GAMES,
    ...LIVE_ROULETTE_GAMES,
    ...LIVE_POKER_GAMES,
    ...LIVE_OTHER_GAMES,
  ]) {
    const key = g.title.toLowerCase()
    if (seen.has(key) || /lorem ipsum/i.test(g.title)) continue
    seen.add(key)
    out.push(g)
  }
  return out
})()

/** Apostrophes don't count when matching: "dragons tower" finds "Dragon's Tower". */
const plain = (s: string) => s.toLowerCase().replace(/['’]/g, '')

function rank(title: string, query: string): number {
  const t = plain(title)
  const q = plain(query)
  if (t.startsWith(q)) return 0
  if (t.split(/[\s'’-]+/).some((w) => w.startsWith(q))) return 1
  return t.includes(q) ? 2 : -1
}

/** Edit distance, capped: stops early once it can't be within `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, row[j])
    }
    if (best > max) return max + 1
    prev = row
  }
  return prev[b.length]
}

/**
 * The closest game name or title word to a query that found nothing, when it is close enough to be a
 * typo: one edit per three letters, two at most. "blakjack" → "Blackjack", "rulette" → "Roulette";
 * "dhdhh" → nothing (better no suggestion than a wrong one).
 */
export function suggestFor(rawQuery: string): string | undefined {
  const q = normalizeQuery(rawQuery)
  if (q.length < 3) return undefined
  const max = Math.min(2, Math.floor(q.length / 3))
  let best: { label: string; d: number } | undefined
  for (const g of INDEX) {
    const words = g.title.split(/[\s'’-]+/).filter((w) => w.length >= 3)
    for (const label of [g.title, ...words]) {
      const d = distance(plain(q), plain(label), max)
      if (d <= max && (!best || d < best.d || (d === best.d && label.length < best.label.length))) best = { label, d }
    }
  }
  return best && best.d > 0 ? best.label : undefined
}

const cache = new Map<string, { page: SearchPage; at: number }>()
const cacheKey = (q: string, offset: number, limit: number) => `${q}|${offset}|${limit}`

/** A cached page, if there is a fresh one. Lets the overlay skip the wait entirely. */
export function peekSearch(q: string, offset = 0, limit = SEARCH_PAGE_SIZE): SearchPage | null {
  const hit = cache.get(cacheKey(q, offset, limit))
  if (!hit) return null
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(cacheKey(q, offset, limit))
    return null
  }
  return hit.page
}

function remember(key: string, page: SearchPage) {
  cache.delete(key)
  cache.set(key, { page, at: Date.now() })
  while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value as string)
}

function abortError() {
  return new DOMException('Search cancelled', 'AbortError')
}

export function isAbortError(e: unknown): boolean {
  return e instanceof DOMException && e.name === 'AbortError'
}

/**
 * One page of results. Stand-in for the API: same contract, a little network latency,
 * honours the AbortSignal. Swap the body for a fetch when the endpoint exists.
 */
export function searchGames(
  rawQuery: string,
  { offset = 0, limit = SEARCH_PAGE_SIZE, signal }: { offset?: number; limit?: number; signal?: AbortSignal } = {},
): Promise<SearchPage> {
  const q = normalizeQuery(rawQuery)
  const size = Math.max(1, Math.min(limit, SERVER_MAX_LIMIT))
  const key = cacheKey(q, offset, size)
  const cached = peekSearch(q, offset, size)
  if (cached) return Promise.resolve(cached)
  if (!q) return Promise.resolve({ games: [], total: 0 })
  if (signal?.aborted) return Promise.reject(abortError())

  return new Promise<SearchPage>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      const matches = INDEX.map((g) => ({ g, r: rank(g.title, q) }))
        .filter((m) => m.r >= 0)
        .sort((a, b) => a.r - b.r || a.g.title.localeCompare(b.g.title))
        .map((m) => m.g)
      const page: SearchPage = { games: matches.slice(offset, offset + size), total: matches.length }
      if (!matches.length && offset === 0) {
        const suggestion = suggestFor(q)
        if (suggestion) page.suggestion = suggestion
      }
      remember(key, page)
      resolve(page)
    }, 160 + Math.round(Math.random() * 160))
    function onAbort() {
      window.clearTimeout(timer)
      reject(abortError())
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  IconCheck,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconMinus,
  IconPlayerPlayFilled,
  IconPlus,
  IconRefresh,
  IconX,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { RejectNote, SoccerBetslip, TicketReceipt, V5StakeBox, type SoccerSlipPick } from '@/components/lumen/soccer-betslip'
import { PendingVeil } from '@/components/lumen/v5/combo-ui'
import { SearchNoResults } from '@/components/lumen/casino-search-overlay'
import { CasinoGameTile } from '@/components/lumen/casino-game-tile'
import { CasinoMiniPlayer, MAX_MINI, closeMiniPlayer, openMiniPlayer } from '@/components/lumen/v5/casino-mini-player'
import { ORIGINALS_GAMES } from '@/lib/lumen/casino-lobby-catalog'
import { StoryListView, filterStories, type StoryVersion } from '@/components/lumen/user-stories/user-stories-app'
import { SITE_VERSIONS } from '@/lib/lumen/site-versions-list'
import { SECTIONS, STORIES, type StorySection } from '@/lib/user-stories/stories'
import { journeyById } from '@/lib/journeys/journeys'
import { changeById } from '@/lib/changelog/entries'
import { Input } from '@/components/ui/input'
import { POPULAR_SEARCHES, searchGames, suggestFor } from '@/lib/lumen/casino-search'
import { ComboBoostMeter, comboBoostFor, qualifyingLegs } from '@/components/lumen/v5/v5-combo-boost'
import { LeagueMenu } from '@/components/lumen/v5/v5-league-menu'
import { KMarketCard } from '@/components/lumen/v5/v5-market-cards'
import { V5PillTrack } from '@/components/lumen/v5/v5-pill-track'
import { comboDecimal, v5Leagues } from '@/lib/lumen/v5-combos'
import { gamePropCards, ladderCards } from '@/lib/lumen/v5-markets'
import { cn } from '@/lib/utils'
import { liveLeg, sampleBet, sampleLegs, shortLegs } from './change-samples'

/**
 * Scenarios — each component on a bench with controls (API OK / slow / fails / offline, add more,
 * toggles) and scripted scenarios. A scenario drives the real component like a person would
 * (taps, typing), then checks the result: Passed or Failed, with the reason.
 */

// ─── Bench primitives ──────────────────────────────────────────

type Tone = 'info' | 'success' | 'error' | 'warn'
type LogLine = { id: number; at: number; text: string; tone: Tone }
type Width = 'fit' | 'phone'

class Cancelled extends Error {}

export type Runner = {
  wait: (ms: number) => Promise<void>
  log: (text: string, tone?: Tone) => void
  root: () => HTMLElement
  /** The first button whose text matches. */
  button: (re: RegExp) => HTMLButtonElement | null
  /** Tap the first enabled button whose text matches; false if there isn't one. */
  tap: (re: RegExp) => boolean
  /** Type into an input the way a person would (React sees a normal change). */
  type: (input: HTMLInputElement | null | undefined, value: string) => void
  text: () => string
  width: (w: Width) => void
  /** Record a check; the scenario fails with the first message whose check is false. */
  expect: (ok: boolean, failMessage: string) => void
}

export type Scenario = {
  id: string
  title: string
  /** What should happen — reviewers check it by eye, the run checks it in code. */
  expect: string
  /** Behaviour we're specifying for engineering (no real API on the demo). */
  spec?: boolean
  run: (t: Runner) => Promise<void>
}

type Result = { ok: boolean; msg?: string }

export function useBenchLog() {
  const [lines, setLines] = useState<LogLine[]>([])
  const t0 = useRef(0)
  const n = useRef(0)
  const push = useCallback((text: string, tone: Tone = 'info') => {
    const now = performance.now()
    if (!t0.current) t0.current = now
    const at = now - t0.current
    setLines((l) => [{ id: ++n.current, at, text, tone }, ...l].slice(0, 40))
  }, [])
  const clear = useCallback(() => {
    t0.current = 0
    setLines([])
  }, [])
  return { lines, push, clear }
}
type BenchLog = ReturnType<typeof useBenchLog>

type Net = 'ok' | 'slow' | 'fail' | 'offline'
const NET_OPTIONS: { id: Net; label: string }[] = [
  { id: 'ok', label: 'OK' },
  { id: 'slow', label: 'Slow 3s' },
  { id: 'fail', label: 'Fails' },
  { id: 'offline', label: 'Offline' },
]

/** A pretend API: answers OK, slowly, with a server error, or not at all (offline). */
function useNet(log: (text: string, tone?: Tone) => void) {
  const [net, setNetState] = useState<Net>('ok')
  const ref = useRef<Net>('ok')
  const setNet = useCallback((n: Net) => {
    ref.current = n
    setNetState(n)
  }, [])
  const request = useCallback(
    (what: string, ms = 700) => {
      const mode = ref.current
      const t0 = performance.now()
      log(`→ ${what}`)
      return new Promise<void>((resolve, reject) => {
        if (mode === 'offline') {
          window.setTimeout(() => {
            log('✕ No connection', 'error')
            reject(new Error('offline'))
          }, 200)
          return
        }
        const delay = mode === 'slow' ? 3000 : mode === 'fail' ? 900 : ms
        window.setTimeout(() => {
          const s = ((performance.now() - t0) / 1000).toFixed(1)
          if (mode === 'fail') {
            log(`← 500 Server error · ${s}s`, 'error')
            reject(new Error('500'))
          } else {
            log(`← 200 OK · ${s}s`, 'success')
            resolve()
          }
        }, delay)
      })
    },
    [log],
  )
  return { net, setNet, request }
}

const LABEL = 'text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground'

export function Ctl({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className={LABEL}>{label}</span>
      {children}
    </div>
  )
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn('relative h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-success' : 'bg-secondary')}
    >
      <span
        className={cn(
          'absolute top-0.5 size-4 rounded-full bg-foreground shadow transition-transform duration-200',
          on ? 'translate-x-[18px]' : 'translate-x-0.5',
        )}
      />
    </button>
  )
}

export function Seg<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { id: T; label: ReactNode }[]
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex h-8 items-center rounded-full bg-secondary p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            'inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-semibold transition-colors',
            value === o.id ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Act({ onClick, children, disabled, title }: { onClick: () => void; children: ReactNode; disabled?: boolean; title?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-semibold text-foreground transition-colors hover:bg-accent disabled:opacity-40"
    >
      {children}
    </button>
  )
}

function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string }) {
  const btn = 'inline-flex size-7 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent disabled:opacity-35'
  return (
    <div className="inline-flex h-8 items-center gap-0.5 rounded-full bg-secondary px-0.5" role="group" aria-label={label}>
      <button type="button" aria-label={`Fewer ${label}`} className={btn} disabled={value <= min} onClick={() => onChange(value - 1)}>
        <IconMinus className="size-3.5" stroke={2.5} />
      </button>
      <span className="w-6 text-center text-sm font-bold tabular-nums">{value}</span>
      <button type="button" aria-label={`More ${label}`} className={btn} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <IconPlus className="size-3.5" stroke={2.5} />
      </button>
    </div>
  )
}

const NetControl = ({ net, setNet }: { net: Net; setNet: (n: Net) => void }) => (
  <Ctl label="API">
    <Seg label="API response" value={net} options={NET_OPTIONS} onChange={setNet} />
  </Ctl>
)

const TONE_DOT: Record<Tone, string> = {
  info: 'bg-muted-foreground',
  success: 'bg-success',
  error: 'bg-destructive',
  warn: 'bg-warning',
}

/**
 * The bench: controls on top, the live component, an event log, and the scenario list.
 * `reset` puts the component back to its starting state (it runs before every scenario).
 */
function Bench({
  controls,
  children,
  scenarios,
  reset,
  log,
  startWidth = 'fit',
}: {
  controls: ReactNode
  children: ReactNode
  scenarios: Scenario[]
  reset: () => void
  log: BenchLog
  startWidth?: Width
}) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const runId = useRef(0)
  const [width, setWidth] = useState<Width>(startWidth)
  const [running, setRunning] = useState<string | null>(null)
  const [results, setResults] = useState<Record<string, Result>>({})

  const runner = (id: number, fails: string[]): Runner => {
    const root = () => canvasRef.current ?? document.body
    const button = (re: RegExp) =>
      [...root().querySelectorAll('button')].find((b) => re.test((b.textContent ?? '').replace(/\s+/g, ' ').trim())) ?? null
    return {
      wait: (ms) =>
        new Promise((res, rej) => window.setTimeout(() => (runId.current === id ? res() : rej(new Cancelled())), ms)),
      log: log.push,
      root,
      button,
      tap: (re) => {
        const b = button(re)
        if (!b || b.disabled) return false
        b.click()
        return true
      },
      type: (input, value) => {
        if (!input) return
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
        set?.call(input, value)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      },
      text: () => (root().textContent ?? '').replace(/\s+/g, ' '),
      width: setWidth,
      expect: (ok, msg) => {
        if (!ok) fails.push(msg)
      },
    }
  }

  const runOne = async (sc: Scenario, id: number): Promise<boolean | null> => {
    const fails: string[] = []
    setRunning(sc.id)
    setResults((r) => {
      const next = { ...r }
      delete next[sc.id]
      return next
    })
    try {
      reset()
      log.push(`▶ ${sc.title}`)
      const t = runner(id, fails)
      await t.wait(250)
      await sc.run(t)
      const result: Result = fails.length ? { ok: false, msg: fails[0] } : { ok: true }
      setResults((r) => ({ ...r, [sc.id]: result }))
      log.push(result.ok ? `✓ ${sc.title}` : `✕ ${sc.title}: ${result.msg}`, result.ok ? 'success' : 'error')
      return result.ok
    } catch (e) {
      if (e instanceof Cancelled) return null
      setResults((r) => ({ ...r, [sc.id]: { ok: false, msg: String(e) } }))
      return false
    } finally {
      if (runId.current === id) setRunning(null)
    }
  }

  const run = (sc: Scenario) => {
    const id = ++runId.current
    void runOne(sc, id)
  }
  const runAll = async () => {
    const id = ++runId.current
    log.clear()
    for (const sc of scenarios) {
      const ok = await runOne(sc, id)
      if (ok === null) return
    }
    if (runId.current === id) setRunning(null)
  }
  const stopAndReset = () => {
    runId.current++
    setRunning(null)
    setResults({})
    setWidth(startWidth)
    log.clear()
    reset()
  }

  const done = Object.values(results)
  const passed = done.filter((r) => r.ok).length

  return (
    <div data-bench className="bg-background">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-b border-border px-4 py-3">
        {controls}
        <div className="ml-auto flex items-center gap-2">
          <Seg
            label="Width"
            value={width}
            onChange={setWidth}
            options={[
              { id: 'fit', label: <IconDeviceDesktop className="size-3.5" stroke={2} aria-label="Fit" /> },
              { id: 'phone', label: <IconDeviceMobile className="size-3.5" stroke={2} aria-label="Phone" /> },
            ]}
          />
          <Act onClick={stopAndReset}>
            <IconRefresh className="size-3.5" stroke={2.25} /> Reset
          </Act>
        </div>
      </div>

      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 border-b border-border xl:border-b-0 xl:border-r">
          <div className="flex min-h-[260px] items-start justify-center p-4 md:p-6">
            <div ref={canvasRef} className="min-w-0 max-w-full transition-[width] duration-300" style={{ width: width === 'phone' ? 375 : '100%' }}>
              {children}
            </div>
          </div>
          {/* Event log — what the component and the API did, newest first. */}
          <div className="border-t border-border">
            <div className="flex items-center justify-between px-4 py-2">
              <span className={LABEL}>Event log</span>
              {log.lines.length ? (
                <button type="button" onClick={log.clear} className="text-xs font-semibold text-muted-foreground hover:text-foreground">
                  Clear
                </button>
              ) : null}
            </div>
            <ol className="max-h-[148px] overflow-y-auto px-4 pb-3 font-mono text-xs leading-5">
              {log.lines.length ? (
                log.lines.map((l) => (
                  <li key={l.id} className="flex items-start gap-2">
                    <span className="w-12 shrink-0 text-right tabular-nums text-muted-foreground">+{(l.at / 1000).toFixed(1)}s</span>
                    <span className={cn('mt-[7px] size-1.5 shrink-0 rounded-full', TONE_DOT[l.tone])} />
                    <span className="min-w-0 break-words text-foreground">{l.text}</span>
                  </li>
                ))
              ) : (
                <li className="text-muted-foreground">Use the controls or run a scenario.</li>
              )}
            </ol>
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <span className="text-sm font-bold">Scenarios</span>
            {done.length ? (
              <span className={cn('text-xs font-semibold', passed === done.length ? 'text-success' : 'text-destructive')}>
                {passed}/{scenarios.length} passed
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">{scenarios.length}</span>
            )}
            <button
              type="button"
              onClick={() => void runAll()}
              disabled={!!running}
              className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3 text-xs font-bold text-background transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <IconPlayerPlayFilled className="size-3" /> Run all
            </button>
          </div>
          <ol className="divide-y divide-border">
            {scenarios.map((sc) => {
              const r = results[sc.id]
              const on = running === sc.id
              return (
                <li key={sc.id} className={cn('flex gap-3 px-4 py-3 transition-colors', on && 'bg-accent')}>
                  <button
                    type="button"
                    onClick={() => run(sc)}
                    disabled={!!running && !on}
                    aria-label={`Run: ${sc.title}`}
                    className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-accent disabled:opacity-40"
                  >
                    {on ? (
                      <span className="size-3.5 animate-spin rounded-full border-2 border-[color-mix(in_srgb,var(--foreground)_20%,transparent)] border-t-foreground" />
                    ) : (
                      <IconPlayerPlayFilled className="size-3" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold leading-5">
                      {sc.title}
                      {sc.spec ? (
                        <span
                          title="Behaviour for engineering to build: the demo has no real API"
                          className="rounded-full border border-border px-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-muted-foreground"
                        >
                          Spec
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-xs leading-[18px] text-muted-foreground">{sc.expect}</p>
                    {r ? (
                      <p className={cn('mt-1 flex items-start gap-1 text-xs font-semibold leading-[18px]', r.ok ? 'text-success' : 'text-destructive')}>
                        {r.ok ? <IconCheck className="mt-px size-3.5 shrink-0" stroke={3} /> : <IconX className="mt-px size-3.5 shrink-0" stroke={3} />}
                        {r.ok ? 'Passed' : r.msg}
                      </p>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </div>
  )
}

const fmtX = (m: number) => `x${m.toFixed((m * 100) % 10 === 0 ? 1 : 2)}`
const meterIn = (t: Runner) => t.root().querySelector('[role="meter"]')
const veilIn = (t: Runner) => t.root().querySelector('div[class*="backdrop-blur"]')

// ─── Combo boost meter ─────────────────────────────────────────

function MeterBench() {
  const log = useBenchLog()
  const pool = useMemo(() => sampleLegs(12), [])
  const shorts = useMemo(() => shortLegs(2), [])
  const [n, setN] = useState(2)
  const [short, setShort] = useState(0)
  const [compact, setCompact] = useState(false)
  const picks = useMemo(() => [...pool.slice(0, n), ...shorts.slice(0, short)], [pool, shorts, n, short])

  const q = qualifyingLegs(picks)
  const boost = comboBoostFor(q)
  const prev = useRef({ len: picks.length, q, boost })
  const push = log.push
  useEffect(() => {
    const p = prev.current
    if (p.len === picks.length) return
    prev.current = { len: picks.length, q, boost }
    const what = picks.length > p.len ? 'Leg added' : 'Leg removed'
    if (boost !== p.boost) push(`${what} · ${q} qualifying → ${boost > 1 ? `${fmtX(boost)} on` : 'boost off'}`, boost > p.boost ? 'success' : 'warn')
    else if (q === p.q) push(`${what} · under 1.50x, doesn’t count (${q} qualifying)`, 'warn')
    else push(`${what} · ${q} qualifying`)
  }, [picks.length, q, boost, push])

  const reset = () => {
    setN(2)
    setShort(0)
    setCompact(false)
  }

  const scenarios: Scenario[] = [
    {
      id: 'fill',
      title: 'Add legs one by one',
      expect: 'Segments fill left to right. x1.05 at 4, x1.15 at 6, x1.25 at 8, “max” at 12. Edge turns green at 4.',
      run: async (t) => {
        setN(0)
        for (let i = 1; i <= 12; i++) {
          await t.wait(380)
          setN(i)
        }
        await t.wait(400)
        t.expect(meterIn(t)?.getAttribute('aria-valuenow') === '12', 'Meter didn’t reach 12')
        t.expect(t.text().includes('max'), 'No “max” at 12 legs')
      },
    },
    {
      id: 'unlock',
      title: 'The 4th leg unlocks the first boost',
      expect: '“1 leg to x1.05”, then “x1.05 on”; the edge and the x1.05 label turn green.',
      run: async (t) => {
        setN(3)
        await t.wait(700)
        t.expect(t.text().includes('1 leg to'), 'At 3 legs it should say “1 leg to x1.05”')
        setN(4)
        await t.wait(500)
        t.expect(t.text().includes('x1.05 on'), 'No “x1.05 on” at 4 legs')
      },
    },
    {
      id: 'short',
      title: 'A short price doesn’t count',
      expect: 'Adding a leg under 1.50x leaves the meter where it was.',
      run: async (t) => {
        if (!shorts.length) {
          t.expect(false, 'No favourite under 1.50x in today’s games')
          return
        }
        setN(3)
        await t.wait(500)
        setShort(1)
        await t.wait(500)
        t.expect(meterIn(t)?.getAttribute('aria-valuenow') === '3', 'The short price moved the meter')
      },
    },
    {
      id: 'drop',
      title: 'Removing a leg drops a tier',
      expect: 'From 6 legs (x1.15) to 5: back to x1.05, “1 leg to x1.15”.',
      run: async (t) => {
        setN(6)
        await t.wait(600)
        setN(5)
        await t.wait(500)
        t.expect(t.text().includes('x1.05 on'), 'Didn’t fall back to x1.05')
        t.expect(t.text().includes('1 leg to'), 'Missing “1 leg to x1.15”')
      },
    },
    {
      id: 'compact',
      title: 'Betslip size',
      expect: 'Smaller meter, no explainer line; same numbers.',
      run: async (t) => {
        setN(5)
        setCompact(true)
        await t.wait(400)
        t.expect(!t.text().includes('Legs at 1.50x or more'), 'Explainer still showing in the compact meter')
      },
    },
  ]

  return (
    <Bench
      log={log}
      reset={reset}
      scenarios={scenarios}
      controls={
        <>
          <Ctl label="Legs">
            <Stepper label="legs" value={n} min={0} max={12} onChange={setN} />
          </Ctl>
          <Act
            onClick={() => setShort((s) => Math.min(shorts.length, s + 1))}
            disabled={!shorts.length || short >= shorts.length}
            title={shorts.length ? undefined : 'No favourite under 1.50x in today’s games'}
          >
            <IconPlus className="size-3.5" stroke={2.25} /> Leg under 1.50x
          </Act>
          <Ctl label="Betslip size">
            <Switch label="Betslip size" on={compact} onChange={setCompact} />
          </Ctl>
        </>
      }
    >
      <div className="mx-auto max-w-[420px]">
        <ComboBoostMeter picks={picks} compact={compact} />
      </div>
    </Bench>
  )
}

// ─── Stake field ───────────────────────────────────────────────

function StakeBench() {
  const log = useBenchLog()
  const [value, setValue] = useState('0.00')
  const [error, setError] = useState(false)
  const stake = Number(value) || 0
  const reset = () => {
    setValue('0.00')
    setError(false)
  }
  const change = (v: string) => {
    setValue(v)
    log.push(`Stake ${v ? `$${v}` : 'cleared'} · to win $${((Number(v) || 0) * 6.95).toFixed(2)}`)
  }
  const label = (t: Runner) => t.root().querySelector('label')
  const input = (t: Runner) => t.root().querySelector('input')

  const scenarios: Scenario[] = [
    {
      id: 'idle',
      title: 'Empty field asks for a stake',
      expect: 'The edge sweeps, the caret blinks and “Enter stake” shimmers.',
      run: async (t) => {
        await t.wait(300)
        t.expect(!!label(t)?.classList.contains('v5-stake-attn'), 'No attention animation on the empty field')
      },
    },
    {
      id: 'type',
      title: 'Typing a stake',
      expect: 'The animation stops; “$ 25” in white; To win updates as you type.',
      run: async (t) => {
        t.type(input(t), '2')
        await t.wait(250)
        t.type(input(t), '25')
        await t.wait(350)
        t.expect(input(t)?.value === '25', `Field shows “${input(t)?.value}”`)
        t.expect(!label(t)?.classList.contains('v5-stake-attn'), 'Still animating with a stake in')
        t.expect(t.text().includes('173.75'), 'To win didn’t update ($173.75 expected)')
      },
    },
    {
      id: 'chip',
      title: 'Quick stake chip',
      expect: '$10 fills, the field shows 10.00, To win updates.',
      run: async (t) => {
        t.expect(t.tap(/^\$10$/), 'No $10 chip')
        await t.wait(350)
        t.expect(input(t)?.value === '10.00', `Field shows “${input(t)?.value}”`)
        t.expect(t.text().includes('69.50'), 'To win didn’t update ($69.50 expected)')
      },
    },
    {
      id: 'focus',
      title: 'Focus stops the animation',
      expect: 'Tapping into the field stops the sweep; leaving it empty starts it again.',
      run: async (t) => {
        /* focusin/focusout too: a background tab doesn't fire focus events for .focus(). */
        input(t)?.focus()
        input(t)?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
        await t.wait(300)
        t.expect(!label(t)?.classList.contains('v5-stake-attn'), 'Animating while focused')
        input(t)?.blur()
        input(t)?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
        await t.wait(300)
        t.expect(!!label(t)?.classList.contains('v5-stake-attn'), 'Didn’t start again after leaving it empty')
      },
    },
    {
      id: 'min',
      title: 'Below the minimum',
      expect: 'Red edge, no animation, “Minimum risk is $1.00.” under the field.',
      run: async (t) => {
        t.type(input(t), '0.50')
        await t.wait(200)
        setError(true)
        log.push('Place → rejected: minimum risk', 'error')
        await t.wait(350)
        t.expect(input(t)?.getAttribute('aria-invalid') === 'true', 'Field not marked invalid')
        t.expect(t.text().includes('Minimum risk is $1.00.'), 'No reason under the field')
      },
    },
  ]

  return (
    <Bench
      log={log}
      reset={reset}
      scenarios={scenarios}
      controls={
        <>
          <Act onClick={() => change('10.00')}>Tap $10</Act>
          <Act onClick={() => change('0.00')}>Clear</Act>
          <Ctl label="Error">
            <Switch label="Error" on={error} onChange={setError} />
          </Ctl>
        </>
      }
    >
      <div className="dark mx-auto max-w-[380px] rounded-[14px] border border-border bg-popover px-4 pb-4 pt-1 text-popover-foreground">
        <V5StakeBox value={value} onChange={change} toWin={stake * 6.95} ariaLabel="Combo stake" error={error} chance={14} note="If all 3 legs win" />
        <RejectNote reason={error ? 'Minimum risk is $1.00.' : undefined} />
      </div>
    </Bench>
  )
}

// ─── Combo builder slip ────────────────────────────────────────

function SlipBench() {
  const log = useBenchLog()
  const { net, setNet, request } = useNet(log.push)
  /* Pre-match legs, so a price only moves when a scenario adds a live leg on purpose. */
  const pool = useMemo(() => sampleLegs(12).map((p) => ({ ...p, live: false })), [])
  const live = useMemo(() => liveLeg(pool), [pool])
  const [picks, setPicks] = useState<SoccerSlipPick[]>(() => pool.slice(0, 3))
  const picksRef = useRef(picks)
  picksRef.current = picks
  const [k, setK] = useState(0)
  const handed = useRef(false)

  const add = () => {
    const now = picksRef.current
    const next = pool.find((x) => !now.some((y) => y.id === x.id))
    if (!next) return
    picksRef.current = [...now, next]
    log.push(`Leg added · ${now.length + 1} legs`)
    setPicks(picksRef.current)
  }
  const removeLast = () => {
    const now = picksRef.current
    if (!now.length) return
    picksRef.current = now.slice(0, -1)
    log.push(`Leg removed · ${now.length - 1} legs`, 'warn')
    setPicks(picksRef.current)
  }
  const addLive = () => {
    const now = picksRef.current
    if (!live || now.some((x) => x.id === live.id)) return
    picksRef.current = [...now, live]
    log.push('Live leg added (its price can move)')
    setPicks(picksRef.current)
  }
  const sandbox = useMemo(() => ({ place: () => request('POST /bets', 800) }), [request])

  const reset = () => {
    picksRef.current = pool.slice(0, 3)
    setPicks(picksRef.current)
    setNet('ok')
    handed.current = false
    setK((n) => n + 1)
  }

  const stakeIn = (t: Runner) => t.root().querySelector<HTMLInputElement>('input[aria-label="Combo stake"]')
  const stake10AndPlace = async (t: Runner) => {
    t.expect(t.tap(/^\$10$/), 'No $10 chip')
    await t.wait(250)
    t.expect(t.tap(/^Place combo/), 'No “Place combo” button')
  }

  const scenarios: Scenario[] = [
    {
      id: 'add',
      title: 'Add legs: price and boost climb',
      expect: 'Title multiplier rises with each leg; legs numbered; boost turns on at 4 (x1.05) and x1.15 at 6.',
      run: async (t) => {
        picksRef.current = pool.slice(0, 2)
        setPicks(picksRef.current)
        await t.wait(400)
        for (let i = 0; i < 4; i++) {
          add()
          await t.wait(450)
        }
        t.expect(/6 legs/.test(t.text()), 'Header doesn’t say 6 legs')
        t.expect(t.text().includes('x1.15 on'), 'Boost not at x1.15 with 6 legs')
      },
    },
    {
      id: 'ok',
      title: 'Place: success',
      expect: '“Placing…” with a spinner, then the ticket and confetti.',
      run: async (t) => {
        await stake10AndPlace(t)
        await t.wait(250)
        t.expect(t.text().includes('Placing'), 'No “Placing…” state')
        await t.wait(1100)
        t.expect(t.text().includes('Bet placed'), 'No ticket after a 200')
      },
    },
    {
      id: 'slow',
      title: 'Place: slow network',
      expect: '“Placing…” holds for the whole 3s and the button can’t be pressed twice.',
      run: async (t) => {
        setNet('slow')
        await stake10AndPlace(t)
        await t.wait(1500)
        t.expect(t.text().includes('Placing'), '“Placing…” gone before the answer')
        t.expect(!!t.button(/^Placing/)?.disabled, 'Place button still pressable while placing')
        await t.wait(2300)
        t.expect(t.text().includes('Bet placed'), 'No ticket after the slow answer')
      },
    },
    {
      id: 'fail',
      title: 'Place: the API fails',
      spec: true,
      expect: 'No ticket. Red note: we couldn’t place it and nothing was taken. Button says “Try again”; legs and stake stay.',
      run: async (t) => {
        setNet('fail')
        await stake10AndPlace(t)
        await t.wait(1300)
        t.expect(t.text().includes('couldn’t place your bet'), 'No failure note')
        t.expect(!!t.button(/^Try again/), 'No “Try again”')
        t.expect(/3 legs/.test(t.text()), 'Legs were lost')
        t.expect(!t.text().includes('Bet placed'), 'Showed a ticket for a failed bet')
      },
    },
    {
      id: 'offline',
      title: 'Place: offline',
      spec: true,
      expect: 'Note says you’re offline and the bet wasn’t placed; nothing else changes.',
      run: async (t) => {
        setNet('offline')
        await stake10AndPlace(t)
        await t.wait(700)
        t.expect(t.text().includes('offline'), 'No offline note')
        t.expect(!t.text().includes('Bet placed'), 'Showed a ticket while offline')
      },
    },
    {
      id: 'retry',
      title: 'Try again after a failure',
      spec: true,
      expect: 'First try fails; back online, “Try again” places it.',
      run: async (t) => {
        setNet('fail')
        await stake10AndPlace(t)
        await t.wait(1300)
        setNet('ok')
        t.expect(t.tap(/^Try again/), 'No “Try again” to tap')
        await t.wait(1300)
        t.expect(t.text().includes('Bet placed'), 'Retry didn’t place the bet')
      },
    },
    {
      id: 'odds',
      title: 'Odds change before placing',
      expect: 'A live leg re-prices: amber “Odds changed” note and “Accept odds & place”; accepting places it.',
      run: async (t) => {
        if (!live) {
          t.expect(false, 'No game to use as a live leg')
          return
        }
        addLive()
        await t.wait(400)
        await stake10AndPlace(t)
        await t.wait(300)
        t.expect(t.text().includes('Odds changed'), 'No odds-changed note')
        t.expect(t.tap(/^Accept odds/), 'No “Accept odds & place”')
        await t.wait(1300)
        t.expect(t.text().includes('Bet placed'), 'Accepting didn’t place the bet')
      },
    },
    {
      id: 'min',
      title: 'Stake under the minimum',
      expect: 'Nothing is sent; red edge and “Minimum risk is $1.00.”',
      run: async (t) => {
        t.type(stakeIn(t), '0.50')
        await t.wait(300)
        t.expect(t.tap(/^Place combo/), 'No “Place combo” button')
        await t.wait(500)
        t.expect(t.text().includes('Minimum risk'), 'No minimum note')
      },
    },
    {
      id: 'stack',
      title: 'After placing, More picks',
      expect: 'The ticket hands over to the bet stack once.',
      run: async (t) => {
        await stake10AndPlace(t)
        await t.wait(1300)
        handed.current = false
        t.expect(t.tap(/More picks/), 'No “More picks”')
        await t.wait(300)
        t.expect(handed.current, 'Ticket wasn’t handed to the bet stack')
      },
    },
    {
      id: 'empty',
      title: 'Remove every leg',
      expect: '“No selections yet” with the combo mark.',
      run: async (t) => {
        picksRef.current = []
        setPicks([])
        await t.wait(400)
        t.expect(t.text().includes('No selections yet'), 'No empty state')
      },
    },
  ]

  return (
    <Bench
      log={log}
      reset={reset}
      scenarios={scenarios}
      controls={
        <>
          <Ctl label="Legs">
            <Stepper label="legs" value={picks.length} min={0} max={12} onChange={(n) => (n > picks.length ? add() : removeLast())} />
          </Ctl>
          <Act onClick={addLive} disabled={!live}>
            <IconPlus className="size-3.5" stroke={2.25} /> Live leg
          </Act>
          <NetControl net={net} setNet={setNet} />
        </>
      }
    >
      <div key={k} className="mx-auto flex h-[640px] max-w-[400px] flex-col [&>aside]:!max-h-none [&>aside]:flex-1">
        <SoccerBetslip
          inline
          variant="v5"
          picks={picks}
          onRemove={(id) => {
            log.push('Leg removed', 'warn')
            setPicks((p) => p.filter((x) => x.id !== id))
          }}
          onClear={() => setPicks([])}
          onChange={setPicks}
          sandbox={sandbox}
          onClosedAfterPlace={(placed) => {
            handed.current = true
            log.push(`Ticket handed to the bet stack (${placed.length})`, 'success')
          }}
        />
      </div>
    </Bench>
  )
}

// ─── Market card press ─────────────────────────────────────────

function CardBench() {
  const log = useBenchLog()
  const { net, setNet, request } = useNet(log.push)
  const card = useMemo(() => ladderCards('basketball', 'spread')[0] ?? gamePropCards('soccer')[0], [])
  const [sel, setSel] = useState<Set<string>>(new Set())
  const selRef = useRef(sel)
  selRef.current = sel
  const [loading, setLoading] = useState(false)
  const busy = useRef(false)
  const [k, setK] = useState(0)

  const open = async (href: string) => {
    if (busy.current) {
      log.push('Second tap ignored: already opening', 'warn')
      return
    }
    busy.current = true
    setLoading(true)
    log.push(`Card pressed → ${href}`)
    try {
      await request(`GET ${href}`, 900)
      log.push('Event view opens', 'success')
    } catch {
      toast.error('Couldn’t open this match. Try again.')
      log.push('Toast: “Couldn’t open this match”', 'error')
    } finally {
      busy.current = false
      setLoading(false)
    }
  }
  const reset = () => {
    setSel(new Set())
    setNet('ok')
    busy.current = false
    setLoading(false)
    setK((n) => n + 1)
  }
  const press = (t: Runner) => {
    const a = (card?.href ? t.root().querySelector<HTMLAnchorElement>(`a[href="${card.href}"]`) : null) ?? t.root().querySelector('a[href]')
    a?.click()
    return !!a
  }

  if (!card) return <p className="p-6 text-sm text-muted-foreground">No market card in today’s data.</p>

  const scenarios: Scenario[] = [
    {
      id: 'pick',
      title: 'Tap Yes',
      expect: 'Yes lights up; the card doesn’t open.',
      run: async (t) => {
        t.expect(t.tap(/^Yes/), 'No Yes chip')
        await t.wait(350)
        t.expect(selRef.current.size === 1, 'Pick not selected')
        t.expect(!veilIn(t), 'Tapping Yes opened the card')
      },
    },
    {
      id: 'press',
      title: 'Press the card',
      expect: 'Whole card blurs with a centred spinner, then the event view opens.',
      run: async (t) => {
        t.expect(press(t), 'Card has no link')
        await t.wait(300)
        t.expect(!!veilIn(t), 'No loader over the card')
        await t.wait(1000)
        t.expect(!veilIn(t), 'Loader stuck after the event view opened')
      },
    },
    {
      id: 'slow',
      title: 'Slow network',
      expect: 'The loader stays the whole time; a second tap does nothing.',
      run: async (t) => {
        setNet('slow')
        press(t)
        await t.wait(1500)
        t.expect(!!veilIn(t), 'Loader gone before the page answered')
        press(t)
        await t.wait(2000)
        t.expect(!veilIn(t), 'Loader stuck after the page answered')
      },
    },
    {
      id: 'fail',
      title: 'Opening fails',
      spec: true,
      expect: 'Loader clears and a toast says the match couldn’t open; the card stays usable.',
      run: async (t) => {
        setNet('fail')
        press(t)
        await t.wait(1300)
        t.expect(!veilIn(t), 'Loader stuck after a failure')
        t.expect((document.body.textContent ?? '').includes('Couldn’t open this match'), 'No toast')
      },
    },
    {
      id: 'phone',
      title: 'Phone width',
      expect: 'Rows lead with the line; the team sits on the second line; nothing clipped.',
      run: async (t) => {
        t.width('phone')
        await t.wait(500)
        t.expect(t.root().getBoundingClientRect().width <= 376, 'Not at phone width')
        t.expect(t.root().scrollWidth <= t.root().clientWidth + 1, 'Card overflows at 375px')
      },
    },
  ]

  return (
    <Bench log={log} reset={reset} scenarios={scenarios} controls={<NetControl net={net} setNet={setNet} />}>
      <div
        key={k}
        className="relative mx-auto max-w-[420px] rounded-[14px]"
        onClickCapture={(e) => {
          const a = (e.target as HTMLElement).closest('a[href]')
          if (!a) return
          e.preventDefault()
          e.stopPropagation()
          void open(a.getAttribute('href') ?? '')
        }}
      >
        <KMarketCard
          card={card}
          selected={sel}
          onPick={(p) => {
            log.push(`Picked ${p.label}`)
            setSel((s) => {
              const n = new Set(s)
              if (n.has(p.id)) n.delete(p.id)
              else n.add(p.id)
              return n
            })
          }}
        />
        <PendingVeil on={loading} />
      </div>
    </Bench>
  )
}

// ─── League menu ───────────────────────────────────────────────

function LeagueBench() {
  const log = useBenchLog()
  const { net, setNet, request } = useNet(log.push)
  const leagues = useMemo(() => v5Leagues('soccer').map((l) => ({ name: l.name, logo: l.logo, count: l.count })), [])
  const [active, setActive] = useState('all')
  const activeRef = useRef(active)
  const [resetKey, setResetKey] = useState(0)
  const [k, setK] = useState(0)

  const onChange = async (id: string) => {
    if (id === activeRef.current) return
    try {
      await request(`GET league ${id}`, 600)
      activeRef.current = id
      setActive(id)
    } catch {
      toast.error(`Couldn’t load ${id === 'all' ? 'all leagues' : id}. Try again.`)
      setResetKey((n) => n + 1)
      log.push(`Stays on ${activeRef.current === 'all' ? 'All' : activeRef.current}`, 'error')
    }
  }
  const reset = () => {
    activeRef.current = 'all'
    setActive('all')
    setNet('ok')
    setK((n) => n + 1)
  }
  const chips = (t: Runner) => [...t.root().querySelectorAll<HTMLButtonElement>('[role="tab"]')]

  const scenarios: Scenario[] = [
    {
      id: 'tap',
      title: 'Tap a league',
      expect: 'The chip lights up with a spinner straight away, then becomes the active league.',
      run: async (t) => {
        const chip = chips(t)[1]
        t.expect(!!chip, 'No league chips')
        chip?.click()
        await t.wait(150)
        t.expect(chip?.getAttribute('aria-busy') === 'true', 'No spinner on the tapped chip')
        await t.wait(900)
        t.expect(chip?.getAttribute('aria-selected') === 'true', 'League didn’t become active')
      },
    },
    {
      id: 'slow',
      title: 'Slow network',
      expect: 'The spinner holds until the league arrives; the old league stays underneath.',
      run: async (t) => {
        setNet('slow')
        const chip = chips(t)[2]
        chip?.click()
        await t.wait(1500)
        t.expect(chip?.getAttribute('aria-busy') === 'true', 'Spinner gone before the league loaded')
        await t.wait(2000)
        t.expect(chip?.getAttribute('aria-selected') === 'true', 'League didn’t load')
      },
    },
    {
      id: 'fail',
      title: 'League fails to load',
      spec: true,
      expect: 'Spinner clears, a toast explains, the previous league stays active.',
      run: async (t) => {
        setNet('fail')
        const chip = chips(t)[1]
        chip?.click()
        await t.wait(1300)
        t.expect(chip?.getAttribute('aria-busy') !== 'true', 'Spinner stuck after the failure')
        t.expect(activeRef.current === 'all', 'Active league changed on failure')
        t.expect((document.body.textContent ?? '').includes('Couldn’t load'), 'No toast')
      },
    },
    {
      id: 'menu',
      title: 'All leagues: search and close',
      expect: 'Dropdown opens with search; typing filters; Escape closes it.',
      run: async (t) => {
        t.expect(t.tap(/^All leagues/), 'No “All leagues” button')
        await t.wait(350)
        const dialog = t.root().querySelector('[role="dialog"]')
        t.expect(!!dialog, 'Dropdown didn’t open')
        const before = dialog?.querySelectorAll('button').length ?? 0
        t.type(dialog?.querySelector('input'), 'ser')
        await t.wait(350)
        const after = t.root().querySelector('[role="dialog"]')?.querySelectorAll('button').length ?? 0
        t.expect(after < before, 'Search didn’t filter the list')
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        await t.wait(350)
        t.expect(!t.root().querySelector('[role="dialog"]'), 'Escape didn’t close it')
      },
    },
  ]

  return (
    <Bench log={log} reset={reset} scenarios={scenarios} controls={<NetControl net={net} setNet={setNet} />}>
      <div key={k} className="px-4 md:px-0">
        <LeagueMenu leagues={leagues} active={active} onChange={(id) => void onChange(id)} pendingResetKey={resetKey} />
      </div>
    </Bench>
  )
}

// ─── Market views pill track ───────────────────────────────────

const MODES = [
  { id: 'games', label: 'Games' },
  { id: 'live', label: 'Live' },
  { id: 'spreads', label: 'Spreads' },
  { id: 'totals', label: 'Totals' },
  { id: 'props', label: 'Game props' },
  { id: 'futures', label: 'Futures' },
]

function PillBench() {
  const log = useBenchLog()
  const [active, setActive] = useState('games')
  const reset = () => setActive('games')
  const tabs = (t: Runner) => [...t.root().querySelectorAll<HTMLButtonElement>('[role="tab"]')]
  const scenarios: Scenario[] = [
    {
      id: 'cycle',
      title: 'Step through every view',
      expect: 'The red thumb slides to each view in turn; only one is ever selected.',
      run: async (t) => {
        for (const tab of tabs(t)) {
          tab.click()
          await t.wait(420)
        }
        const all = tabs(t)
        const on = all.filter((x) => x.getAttribute('aria-selected') === 'true')
        t.expect(on.length === 1 && on[0] === all[all.length - 1], 'Last view isn’t the only one selected')
      },
    },
    {
      id: 'phone',
      title: 'Phone width',
      expect: 'The row scrolls sideways; nothing wraps or clips.',
      run: async (t) => {
        t.width('phone')
        await t.wait(500)
        const list = t.root().querySelector('[role="tablist"]')
        t.expect(!!list && list.getBoundingClientRect().height < 60, 'Pills wrapped onto two lines')
      },
    },
  ]
  return (
    <Bench log={log} reset={reset} scenarios={scenarios} controls={<span className="text-xs text-muted-foreground">Tap a view, or run a scenario.</span>}>
      <V5PillTrack
        active={active}
        onChange={(id) => {
          log.push(`View → ${MODES.find((m) => m.id === id)?.label}`)
          setActive(id)
        }}
        modes={MODES}
        ariaLabel="Market views"
      />
    </Bench>
  )
}

// ─── Ticket receipt ────────────────────────────────────────────

function ReceiptBench() {
  const log = useBenchLog()
  const [legs, setLegs] = useState<'1' | '3' | '8'>('3')
  const [k, setK] = useState(0)
  const bet = useMemo(() => sampleBet(Number(legs)), [legs])
  const reset = () => {
    setLegs('3')
    setK((n) => n + 1)
  }
  const scenarios: Scenario[] = (['1', '3', '8'] as const).map((n) => ({
    id: `legs-${n}`,
    title: n === '1' ? 'Single' : n === '3' ? '3-leg combo' : 'Long combo (8 legs)',
    expect: n === '8' ? 'Every leg listed; the ticket grows, nothing is cut off.' : 'Legs on top, stake and to-win below the notch.',
    run: async (t) => {
      setLegs(n)
      await t.wait(400)
      const missing = sampleBet(Number(n)).legs.filter((l) => !t.text().includes(l.label))
      t.expect(!missing.length, `${missing.length} leg(s) missing from the ticket`)
    },
  }))
  return (
    <Bench
      log={log}
      reset={reset}
      scenarios={scenarios}
      controls={
        <>
          <Ctl label="Legs">
            <Seg label="Legs" value={legs} onChange={(v) => setLegs(v)} options={[{ id: '1', label: '1' }, { id: '3', label: '3' }, { id: '8', label: '8' }]} />
          </Ctl>
          <Act onClick={() => setK((n) => n + 1)}>
            <IconRefresh className="size-3.5" stroke={2.25} /> Replay
          </Act>
        </>
      }
    >
      <div key={k} className="dark mx-auto max-w-[380px] rounded-[14px] bg-popover p-4">
        <TicketReceipt bet={bet} />
      </div>
    </Bench>
  )
}

/** Scenario sets, with their counts for the tab label (keep counts in step with the lists above). */
/** The whole bench (its controls and the canvas) — t.root() is only the canvas. */
const benchOf = (t: Runner) => (t.root().closest('[data-bench]') ?? t.root()) as HTMLElement
const pressControl = (t: Runner, label: string) => {
  const b = [...benchOf(t).querySelectorAll('button')].find((x) => (x.textContent ?? '').trim() === label)
  t.expect(!!b, `No “${label}” control`)
  b?.click()
}

// ─── DS-0029 · Search: no results ──────────────────────────────

function SearchBench() {
  const log = useBenchLog()
  const [query, setQuery] = useState('dhdhh')
  const suggestion = suggestFor(query)
  const reset = () => setQuery('dhdhh')
  const onSearch = (term: string) => {
    setQuery(term)
    searchGames(term)
      .then((p) => log.push(`Search → “${term}” · ${p.total} ${p.total === 1 ? 'game' : 'games'}`, p.total ? 'success' : 'error'))
      .catch(() => log.push(`Search → “${term}” failed`, 'error'))
  }
  const input = (t: Runner) => benchOf(t).querySelector<HTMLInputElement>('input[aria-label="Search games"]')
  const scenarios: Scenario[] = [
    {
      id: 'typo',
      title: 'A typo gets “Did you mean”',
      expect: 'Typing “blakjack” offers Blackjack; tapping it searches for Blackjack.',
      run: async (t) => {
        t.type(input(t), 'blakjack')
        await t.wait(300)
        t.expect(/Did you mean Blackjack\?/.test(t.text()), 'No “Did you mean Blackjack?”')
        t.tap(/^Blackjack$/)
        await t.wait(300)
        t.expect(input(t)?.value === 'Blackjack', 'Tapping the suggestion didn’t search for it')
      },
    },
    {
      id: 'nonsense',
      title: 'No guess when it isn’t close',
      expect: '“dhdhh” gets “Check the spelling or try fewer letters.” and no suggestion.',
      run: async (t) => {
        t.type(input(t), 'dhdhh')
        await t.wait(300)
        t.expect(!/Did you mean/.test(t.text()), 'Suggested a game for nonsense')
        t.expect(/Check the spelling/.test(t.text()), 'No hint to check the spelling')
      },
    },
    {
      id: 'popular',
      title: 'Every popular search finds games',
      expect: 'Each pill searches for its term, and each term returns at least one game.',
      spec: true,
      run: async (t) => {
        for (const term of POPULAR_SEARCHES) {
          const page = await searchGames(term)
          t.log(`${term}: ${page.total}`, page.total ? 'success' : 'error')
          t.expect(page.total > 0, `“${term}” returns no games`)
        }
        t.tap(/^Roulette$/)
        await t.wait(300)
        t.expect(input(t)?.value === 'Roulette', 'The Roulette pill didn’t search for Roulette')
      },
    },
    {
      id: 'phone',
      title: 'Phone width',
      expect: 'The pills wrap onto more lines; nothing runs off the side.',
      run: async (t) => {
        t.width('phone')
        await t.wait(500)
        const el = t.root().querySelector<HTMLElement>('[data-name="search-no-results"]')
        t.expect(!!el && el.scrollWidth <= el.clientWidth + 1, 'Something runs off the side at phone width')
      },
    },
  ]
  return (
    <Bench
      log={log}
      reset={reset}
      scenarios={scenarios}
      controls={
        <Ctl label="Query">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search games"
            className="h-8 w-44 border-border bg-background shadow-none"
          />
        </Ctl>
      }
    >
      <SearchNoResults suggestion={suggestion} onSearch={onSearch} />
    </Bench>
  )
}

// ─── DS-0030 · V5 casino: several games at once ────────────────

function MiniBench() {
  const log = useBenchLog()
  const games = useMemo(() => ORIGINALS_GAMES.slice(0, 5), [])
  useEffect(() => () => closeMiniPlayer(), [])
  const reset = () => closeMiniPlayer()
  const windows = () => [...document.querySelectorAll<HTMLElement>('[data-name="mini-window"]')]
  const windowFor = (id: string) => document.querySelector<HTMLElement>(`[data-name="mini-window"][data-game-id="${id}"]`)
  const pullOut = (t: Runner, i: number) => {
    const b = t.root().querySelectorAll<HTMLButtonElement>('[data-name="tile-pop-out"]')[i]
    t.expect(!!b, 'No pull-out button on the tile (it needs a mouse)')
    b?.click()
  }
  const fresh = async (t: Runner) => {
    closeMiniPlayer()
    await t.wait(350)
  }
  const scenarios: Scenario[] = [
    {
      id: 'three',
      title: 'Pull out three games',
      expect: 'Three mini players open side by side from the bottom right.',
      run: async (t) => {
        await fresh(t)
        for (const i of [0, 1, 2]) {
          pullOut(t, i)
          await t.wait(250)
        }
        await t.wait(300)
        const w = windows()
        t.expect(w.length === 3, `${w.length} mini players open, expected 3`)
        const spots = new Set(w.map((el) => `${el.style.right}|${el.style.bottom}`))
        t.expect(spots.size === 3, 'Mini players open on top of each other')
      },
    },
    {
      id: 'twice',
      title: 'The same game twice',
      expect: 'The open player comes to the front with a pulse; no second copy.',
      run: async (t) => {
        await fresh(t)
        pullOut(t, 0)
        await t.wait(250)
        pullOut(t, 1)
        await t.wait(250)
        pullOut(t, 0)
        await t.wait(450)
        const same = windows().filter((el) => el.dataset.gameId === games[0].id)
        t.expect(same.length === 1, `${same.length} copies of ${games[0].title}`)
        const a = Number(windowFor(games[0].id)?.style.zIndex)
        const b = Number(windowFor(games[1].id)?.style.zIndex)
        t.expect(a > b, `${games[0].title} didn’t come to the front`)
      },
    },
    {
      id: 'limit',
      title: 'A fifth game',
      expect: 'Four at most. The fifth shows “4 games are open. Close one to open another.”',
      run: async (t) => {
        await fresh(t)
        for (const i of [0, 1, 2, 3, 4]) {
          pullOut(t, i)
          await t.wait(220)
        }
        await t.wait(300)
        t.expect(windows().length === MAX_MINI, `${windows().length} open, expected ${MAX_MINI}`)
        t.expect(!windowFor(games[4].id), 'The fifth game opened anyway')
      },
    },
    {
      id: 'close',
      title: 'Close one',
      expect: 'The others stay where they are; the next game takes the free spot.',
      run: async (t) => {
        await fresh(t)
        for (const i of [0, 1, 2]) {
          pullOut(t, i)
          await t.wait(250)
        }
        await t.wait(300)
        const gap = windowFor(games[1].id)
        const gapSpot = gap ? `${gap.style.right}|${gap.style.bottom}` : ''
        const keep = windowFor(games[2].id)?.style.right
        gap?.querySelector<HTMLButtonElement>('button[aria-label="Close game"]')?.click()
        await t.wait(450)
        t.expect(windows().length === 2, `${windows().length} open after closing one, expected 2`)
        t.expect(windowFor(games[2].id)?.style.right === keep, 'Another player moved when one closed')
        pullOut(t, 3)
        await t.wait(450)
        const next = windowFor(games[3].id)
        t.expect(!!next && `${next.style.right}|${next.style.bottom}` === gapSpot, 'The next game didn’t take the free spot')
      },
    },
  ]
  return (
    <Bench
      log={log}
      reset={reset}
      scenarios={scenarios}
      controls={<span className="text-xs text-muted-foreground">Hover a tile and use its pull-out (bottom right), or run a scenario.</span>}
    >
      <div className="flex flex-wrap gap-3">
        {games.map((g) => (
          <CasinoGameTile
            key={g.id}
            game={g}
            onPopOut={(game) => {
              const r = openMiniPlayer(game)
              log.push(`${game.title} → ${r === 'opened' ? 'opened' : r === 'focused' ? 'brought to the front' : r === 'full' ? 'refused: 4 are open' : 'replaced the open one'}`, r === 'full' ? 'warn' : 'success')
            }}
          />
        ))}
      </div>
      <CasinoMiniPlayer />
    </Bench>
  )
}

// ─── DS-0031 · User stories ────────────────────────────────────

function StoriesBench() {
  const log = useBenchLog()
  const [version, setVersion] = useState<StoryVersion>('v1')
  const [section, setSection] = useState<'all' | StorySection>('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | undefined>()
  const list = filterStories(STORIES, { version, section, q })
  const reset = () => {
    setVersion('v1')
    setSection('all')
    setQ('')
    setOpen(undefined)
  }
  const rows = (t: Runner) => [...t.root().querySelectorAll<HTMLElement>('[data-name="story-row"]')]
  const input = (t: Runner) => benchOf(t).querySelector<HTMLInputElement>('input[aria-label="Search stories"]')
  const scenarios: Scenario[] = [
    {
      id: 'sections',
      title: 'Every section has stories',
      expect: 'Each of the sections lists at least one story.',
      spec: true,
      run: async (t) => {
        for (const s of SECTIONS) {
          const n = STORIES.filter((x) => x.section === s.id).length
          t.log(`${s.label}: ${n}`, n ? 'success' : 'error')
          t.expect(n > 0, `${s.label} has no stories`)
        }
      },
    },
    {
      id: 'version',
      title: 'V1 first, later versions behind a tab',
      expect: 'The list opens on V1 stories only; V5 shows only V5 stories; back to V1 restores it.',
      run: async (t) => {
        const v1 = rows(t)
        t.expect(v1.length === filterStories(STORIES, { version: 'v1' }).length, `${v1.length} V1 rows`)
        t.expect(v1.every((x) => x.dataset.version === 'v1'), 'A later-version story is in the V1 list')
        pressControl(t, 'V5')
        await t.wait(300)
        const v5 = rows(t)
        t.expect(v5.length > 0 && v5.every((x) => x.dataset.version === 'v5'), 'V5 tab shows other versions')
        t.log(`V1 ${v1.length} · V5 ${v5.length}`, 'success')
        pressControl(t, 'V1')
        await t.wait(300)
      },
    },
    {
      id: 'filter',
      title: 'Filter to Sports',
      expect: 'Only Sports stories are listed, all of them.',
      run: async (t) => {
        pressControl(t, 'Sports')
        await t.wait(300)
        const r = rows(t)
        const want = filterStories(STORIES, { version: 'v1', section: 'sports' }).length
        t.expect(r.length === want, `${r.length} rows, expected ${want}`)
        t.expect(r.every((x) => x.dataset.section === 'sports'), 'A story from another section is listed')
      },
    },
    {
      id: 'search',
      title: 'Search “deposit”',
      expect: 'Stories that mention deposits, from any section, and nothing else.',
      run: async (t) => {
        pressControl(t, 'All')
        await t.wait(200)
        t.type(input(t), 'deposit')
        await t.wait(300)
        const ids = rows(t).map((x) => x.dataset.storyId)
        const want = filterStories(STORIES, { version: 'v1', q: 'deposit' }).map((x) => x.id)
        t.expect(ids.length > 0, 'Nothing found for “deposit”')
        t.expect(ids.join() === want.join(), 'The list doesn’t match the search')
      },
    },
    {
      id: 'links',
      title: 'Ids and links hold',
      expect: 'Ids are unique US-####; every journey step and DS change a story points to exists.',
      spec: true,
      run: async (t) => {
        const ids = STORIES.map((s) => s.id)
        t.expect(new Set(ids).size === ids.length, 'Two stories share an id')
        t.expect(ids.every((id) => /^US-\d{4}$/.test(id)), 'An id isn’t US-####')
        for (const s of STORIES) {
          for (const j of s.journeys ?? []) {
            const journey = journeyById(j.id)
            t.expect(!!journey, `${s.id}: no journey “${j.id}”`)
            if (journey && j.step) t.expect(j.step <= journey.steps.length, `${s.id}: ${j.id} has no step ${j.step}`)
          }
          for (const c of s.changes ?? []) t.expect(!!changeById(c), `${s.id}: no change ${c}`)
        }
        t.log(`${STORIES.length} stories checked`, 'success')
      },
    },
  ]
  const opts: { id: 'all' | StorySection; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'casino', label: 'Casino' },
    { id: 'sports', label: 'Sports' },
    { id: 'account', label: 'My account' },
  ]
  return (
    <Bench
      log={log}
      reset={reset}
      scenarios={scenarios}
      controls={
        <>
          <Seg
            label="Version"
            value={version}
            options={SITE_VERSIONS.map((v) => ({ id: v.id as StoryVersion, label: v.label }))}
            onChange={(v) => setVersion(v)}
          />
          <Seg label="Section" value={section} options={opts} onChange={(v) => setSection(v)} />
          <Ctl label="Search">
            <Input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search stories" className="h-8 w-40 border-border bg-background shadow-none" />
          </Ctl>
        </>
      }
    >
      <div className="max-h-[520px] overflow-y-auto">
        <StoryListView
          stories={list}
          bySection={section === 'all'}
          openId={open}
          onOpen={(id) => {
            setOpen(id)
            log.push(`Open ${id}`)
          }}
        />
      </div>
    </Bench>
  )
}

export const SCENARIOS = {
  meter: { count: 5, render: () => <MeterBench /> },
  stake: { count: 5, render: () => <StakeBench /> },
  slip: { count: 10, render: () => <SlipBench /> },
  card: { count: 5, render: () => <CardBench /> },
  league: { count: 4, render: () => <LeagueBench /> },
  pills: { count: 2, render: () => <PillBench /> },
  receipt: { count: 3, render: () => <ReceiptBench /> },
  search: { count: 4, render: () => <SearchBench /> },
  mini: { count: 4, render: () => <MiniBench /> },
  stories: { count: 5, render: () => <StoriesBench /> },
} as const

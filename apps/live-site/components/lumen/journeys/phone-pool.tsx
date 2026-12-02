'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { IconArrowUpRight, IconRefresh } from '@tabler/icons-react'
import { LIVE_BASES, type Journey, type JourneyLive, type LiveAction } from '@/lib/journeys/journeys'
import { cn } from '@/lib/utils'

/**
 * The phones of the journeys platform. They live with the platform (not each journey page), so they can be
 * prepared before you open a journey:
 * - As soon as /journeys opens, spare phones prepare a player with $50 in the background (the slow part:
 *   sign up + the demo's 8s crypto deposit). Opening a journey that starts from that player takes one at once.
 * - In a journey, two phones leapfrog: the one you see is at your step; the other drives ahead to the next
 *   live step and swaps in when you scroll. A `{ moment }` in a step holds the hidden phone there and plays the
 *   rest when it comes into view.
 * - A third phone stays spare, preparing the next player.
 */

export const PHONE_W = 390
export const PHONE_H = 780
export const SHOWN_W = 300
export const SCALE = SHOWN_W / PHONE_W
const FRAME_H = PHONE_H * SCALE + 16
/** The space a journey page keeps for the phone: the frame and the status row under it. */
export const PHONE_SLOT = { width: SHOWN_W + 16, height: FRAME_H + 12 + 36 }

// ─── Keep the demo as it was: the phones sign up, log in and deposit in this browser ───

const LOGGED_IN_KEY = 'lumen-shell-demo-logged-in'
const VERSION_COOKIE = 'lumen-site-version'
const KEEP = new Set(['journeys:feedback-local'])
type Snapshot = { local: Record<string, string>; session: Record<string, string>; version: string | null }

function takeSnapshot(): Snapshot {
  const dump = (st: Storage) => Object.fromEntries(Array.from({ length: st.length }, (_, i) => st.key(i)!).map((k) => [k, st.getItem(k) ?? '']))
  const m = document.cookie.match(new RegExp(`(?:^|; )${VERSION_COOKIE}=([^;]*)`))
  return { local: dump(localStorage), session: dump(sessionStorage), version: m ? decodeURIComponent(m[1]!) : null }
}

function restoreSnapshot(s: Snapshot) {
  const put = (st: Storage, data: Record<string, string>) => {
    for (const k of Array.from({ length: st.length }, (_, i) => st.key(i)!)) if (!(k in data) && !KEEP.has(k)) st.removeItem(k)
    for (const [k, v] of Object.entries(data)) if (!KEEP.has(k)) st.setItem(k, v)
  }
  try {
    put(localStorage, s.local)
    put(sessionStorage, s.session)
    document.cookie = s.version ? `${VERSION_COOKIE}=${s.version}; path=/; max-age=31536000; samesite=lax` : `${VERSION_COOKIE}=; path=/; max-age=0`
  } catch {
    /* storage off */
  }
}

// ─── The driver ────────────────────────────────────────────────

class Stop extends Error {}
const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

export type LiveState =
  | { kind: 'loading'; text: string }
  | { kind: 'driving'; text: string }
  | { kind: 'ready' }
  | { kind: 'not-live' }
  | { kind: 'failed'; text: string }

const POOL = 3

/** How a phone gets its starting player: a page to open, then actions behind the cover. */
type Prep = { key: string; start: string; text: string; actions: LiveAction[]; loggedOut: boolean }

function prepFor(live: JourneyLive): Prep {
  if (live.base) {
    const b = LIVE_BASES[live.base]
    return { key: `base:${live.base}`, start: b.start, text: b.text, actions: b.actions, loggedOut: true }
  }
  const out = live.loggedOut !== false
  return { key: `page:${live.start}:${out ? 'out' : 'keep'}`, start: live.start, text: 'Opening the demo…', actions: [], loggedOut: out }
}
/** What spare phones prepare: the most used — and slowest — starting player. */
const WARM = prepFor({ start: LIVE_BASES.funded.start, base: 'funded', steps: [] })

/** A journey with no live script still shows its page, without driving it. */
const liveFor = (j: Journey): JourneyLive => j.live ?? { start: j.start, loggedOut: false, steps: j.steps.map(() => null) }

function lastLive(live: JourneyLive, goal: number) {
  let n = Math.min(goal, live.steps.length - 1)
  while (n >= 0 && !live.steps[n]) n--
  return n
}
function nextLive(live: JourneyLive, from: number) {
  for (let n = from + 1; n < live.steps.length; n++) if (live.steps[n]) return n
  return -1
}

type Lane = {
  /** What its page was prepared with (null: nothing usable). */
  key: string | null
  /** Prepared and untouched since — any journey with the same key can take it as is. */
  fresh: boolean
  /** The journey using it; null = spare. */
  owner: string | null
  live: JourneyLive | null
  /** The journey's own setup has run. */
  setupDone: boolean
  /** Last step it shows; -1 at the start; -2 unusable mid-way. */
  reached: number
  moving: number | null
  goal: number
  run: number
  running: boolean
  restart: boolean
  /** Actions after a { moment }, held until this phone is the one you see. */
  pending: LiveAction[] | null
  failedGoal: number | null
  token: string
  state: LiveState
}

const newLane = (): Lane => ({
  key: null,
  fresh: false,
  owner: null,
  live: null,
  setupDone: false,
  reached: -2,
  moving: null,
  goal: -1,
  run: 0,
  running: false,
  restart: false,
  pending: null,
  failedGoal: null,
  token: '',
  state: { kind: 'loading', text: 'Opening the demo…' },
})

type Driver = { mount: () => () => void; setJourney: (j: Journey | null) => void; target: (n: number) => void; replay: () => void }

function createDriver(frames: { current: (HTMLIFrameElement | null)[] }, setShown: (i: number) => void, setState: (s: LiveState) => void): Driver {
  const lanes: Lane[] = Array.from({ length: POOL }, newLane)
  let shownLane = 0
  let target = 0
  let journey: Journey | null = null
  let mounted = false
  let snapshot: Snapshot | null = null

  const report = (i: number, s: LiveState) => {
    const L = lanes[i]!
    const wasLoading = L.state.kind === 'loading'
    L.state = s
    frames.current[i]?.setAttribute(
      'data-lane-state',
      `${L.owner ?? 'spare'} · ${s.kind} · at ${L.moving ?? L.reached} → ${L.goal}${L.fresh ? ' · fresh ' + L.key : ''}${L.pending ? ' · moment held' : ''}`,
    )
    if (shownLane === i) setState(s)
    /* The phone you see gets the machine first; the others start once it's up. */
    if (i === shownLane && wasLoading && s.kind !== 'loading') window.setTimeout(schedule, 0)
  }
  const show = (i: number) => {
    if (shownLane === i) return
    shownLane = i
    setShown(i)
    setState(lanes[i]!.state)
  }
  const stopIf = (i: number, run: number) => {
    if (!mounted || lanes[i]!.run !== run) throw new Stop()
  }
  const doc = (i: number) => frames.current[i]?.contentDocument ?? null
  const win = (i: number) => (frames.current[i]?.contentWindow as (Window & typeof globalThis) | null) ?? null
  const pos = (L: Lane) => L.moving ?? L.reached

  const load = async (i: number, path: string, run: number) => {
    const frame = frames.current[i]
    if (!frame) throw new Stop()
    await new Promise<void>((resolve) => {
      const done = () => {
        frame.removeEventListener('load', done)
        resolve()
      }
      frame.addEventListener('load', done)
      frame.src = `${path}${path.includes('?') ? '&' : '?'}journey=${Date.now()}-${i}`
    })
    /* The arrival logo (≥ 4.8s) is for real visitors — the phone skips it, then waits only until the page is up. */
    for (let k = 0; k < 120; k++) {
      stopIf(i, run)
      const d = doc(i)
      d?.getElementById('site-boot-loader')?.remove()
      if (d?.querySelector('button') && !d.querySelector('[data-name="full-page-loader"]')) break
      await sleep(100)
    }
    try {
      const d = doc(i)
      const st = d?.createElement('style')
      if (d && st) {
        /* Next's dev error badge isn't part of the site. */
        st.textContent = 'nextjs-portal{display:none!important}'
        d.head.appendChild(st)
      }
      /* The frame isn't focused, so the real clipboard would refuse — copying still works on the page. */
      Object.defineProperty(win(i)!.navigator, 'clipboard', { value: { writeText: async () => {}, readText: async () => '' }, configurable: true })
    } catch {
      /* not ready / already stubbed */
    }
    await sleep(300)
  }

  const act = async (i: number, a: LiveAction, run: number) => {
    stopIf(i, run)
    const d = doc(i)
    const w = win(i)
    if (!d || !w) throw new Stop()
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0
    }
    if ('moment' in a) return
    if ('wait' in a) return sleep(a.wait)
    if ('cover' in a) {
      report(i, a.cover ? { kind: 'loading', text: a.cover } : { kind: 'driving', text: 'Almost there…' })
      return
    }
    if ('open' in a) {
      /* A reload reads the log-in from storage, which another phone may have reset: this player is logged in. */
      if (lanes[i]!.key?.startsWith('base:')) {
        try {
          localStorage.setItem(LOGGED_IN_KEY, '1')
        } catch {
          /* storage off */
        }
      }
      return load(i, a.open, run)
    }
    if ('until' in a) {
      const needle = a.until.toLowerCase()
      const end = Date.now() + (a.timeout ?? 9000)
      while (Date.now() < end) {
        stopIf(i, run)
        const page = doc(i)
        /* Visible text, or a button's label (e.g. the launcher's “Close game” is an icon). */
        const labels = [...(page?.querySelectorAll('[aria-label]') ?? [])].filter(visible).map((e) => e.getAttribute('aria-label') ?? '')
        if (`${page?.body.innerText ?? ''} ${labels.join(' ')}`.toLowerCase().includes(needle)) return
        await sleep(120)
      }
      throw new Error(`didn’t see “${a.until}”`)
    }
    if ('show' in a) {
      d.querySelector(`[data-name="${a.show}"], [aria-label="${a.show}"]`)?.scrollIntoView({ block: 'center' })
      return sleep(150)
    }
    if ('tap' in a) {
      const re = new RegExp(a.tap, 'i')
      const el = [...d.querySelectorAll<HTMLElement>('button, a, [role="button"], [role="tab"]')]
        .filter(visible)
        .filter((e) => re.test((e.innerText || '').trim().replace(/\s+/g, ' ')) || re.test(e.getAttribute('aria-label') ?? ''))
        .pop()
      if (!el) throw new Error(`couldn’t find “${a.tap.replace(/[\^$\\]/g, '')}”`)
      el.click()
      return sleep(150)
    }
    if ('fill' in a) {
      const input = [...d.querySelectorAll<HTMLInputElement>(`input[aria-label="${a.fill}"]`)].filter(visible).pop()
      if (!input) throw new Error(`couldn’t find the “${a.fill}” field`)
      const set = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value')?.set
      set?.call(input, a.value.replace('{rand}', lanes[i]!.token))
      input.dispatchEvent(new w.Event('input', { bubbles: true }))
      return sleep(120)
    }
    if ('check' in a) {
      const box = [...d.querySelectorAll<HTMLElement>('[role="checkbox"][aria-checked="false"]')].filter(visible)[0]
      box?.click()
      return sleep(150)
    }
    if ('tile' in a) {
      const tiles = [...d.querySelectorAll<HTMLElement>('[data-name="game-tile"]')].filter(visible)
      const tile = a.tile === 'last' ? tiles[tiles.length - 1] : tiles[0]
      if (!tile) throw new Error('no game tile on screen')
      const r = tile.getBoundingClientRect()
      const opts = { bubbles: true, clientX: r.x + 20, clientY: r.y + 20, pointerId: 1, pointerType: 'mouse', isPrimary: true }
      tile.dispatchEvent(new w.PointerEvent('pointerdown', opts))
      tile.dispatchEvent(new w.PointerEvent('pointerup', opts))
      tile.dispatchEvent(new w.MouseEvent('click', { bubbles: true }))
      return sleep(150)
    }
  }

  /** A clean page and the starting player, behind the cover. */
  const prepare = async (i: number, prep: Prep, run: number) => {
    const L = lanes[i]!
    L.key = null
    L.fresh = false
    L.setupDone = false
    L.pending = null
    L.reached = -2
    L.moving = -1
    report(i, { kind: 'loading', text: 'Opening the demo…' })
    /* Reset the demo's storage — unless another phone is mid-run on it. */
    if (!lanes.some((x, k) => k !== i && x.running) && snapshot) restoreSnapshot(snapshot)
    if (prep.loggedOut) {
      try {
        localStorage.setItem(LOGGED_IN_KEY, '0')
      } catch {
        /* storage off */
      }
    }
    L.token = `${Date.now().toString(36)}${i}`
    await load(i, prep.start, run)
    if (prep.actions.length) {
      report(i, { kind: 'loading', text: prep.text })
      for (const a of prep.actions) await act(i, a, run)
    }
    L.key = prep.key
    L.fresh = true
    L.reached = -1
    L.moving = null
  }

  const needsWork = (i: number) => {
    const L = lanes[i]!
    if (L.running || !mounted) return false
    const busyElsewhere = lanes.some((x, k) => k !== i && x.running)
    if (!L.owner) {
      /* Spares prepare one at a time, and only while nothing else is driving. */
      if (L.key === WARM.key && L.fresh) return false
      return !busyElsewhere
    }
    if (L.goal < 0 || L.failedGoal === L.goal) return false
    const front = lanes[shownLane]!
    if (i !== shownLane && front.owner === L.owner && front.running && front.state.kind === 'loading') return false
    if (L.restart) return true
    if (L.pending) return shownLane === i || L.goal > L.reached
    const live = L.live!
    return !(L.setupDone && L.key === prepFor(live).key && L.reached === lastLive(live, L.goal))
  }

  const driveLane = async (i: number) => {
    const L = lanes[i]!
    if (L.running || !mounted) return
    L.running = true
    const run = L.run
    try {
      for (;;) {
        stopIf(i, run)
        const live = L.live
        if (!live) {
          /* A spare: get the next player ready. */
          if (L.key === WARM.key && L.fresh) break
          await prepare(i, WARM, run)
          report(i, { kind: 'ready' })
          continue
        }
        const goal = L.goal
        if (goal < 0) break
        const prep = prepFor(live)
        const last = lastLive(live, goal)
        if (L.pending && !L.restart) {
          if (goal > L.reached || shownLane === i) {
            const rest = L.pending
            const at = L.reached
            L.pending = null
            L.reached = -2
            L.moving = at
            report(i, { kind: 'driving', text: `Step ${at + 1}…` })
            for (const a of rest) await act(i, a, run)
            L.reached = at
            L.moving = null
            continue
          }
          report(i, { kind: 'ready' })
          break
        }
        if (L.restart || L.key !== prep.key || (!L.setupDone && !L.fresh) || L.reached < -1 || L.reached > last) {
          L.restart = false
          await prepare(i, prep, run)
          continue
        }
        if (!L.setupDone) {
          L.fresh = false
          if (live.setup) {
            L.reached = -2
            report(i, { kind: 'loading', text: live.setup.text })
            for (const a of live.setup.actions) await act(i, a, run)
            L.reached = -1
          }
          L.setupDone = true
          continue
        }
        if (L.reached === last) {
          report(i, last === goal ? { kind: 'ready' } : { kind: 'not-live' })
          break
        }
        const n = L.reached + 1
        const actions = live.steps[n]
        if (actions) {
          const cut = actions.findIndex((a) => 'moment' in a)
          const before = cut >= 0 ? actions.slice(0, cut) : actions
          const after = cut >= 0 ? actions.slice(cut + 1) : []
          report(i, { kind: 'driving', text: n === goal ? `Going to step ${n + 1}…` : `Passing step ${n + 1}…` })
          L.reached = -2
          L.moving = n
          for (const a of before) await act(i, a, run)
          if (after.length && n === goal && shownLane !== i) L.pending = after
          else for (const a of after) await act(i, a, run)
        }
        L.reached = n
        L.moving = null
      }
    } catch (e: unknown) {
      L.moving = null
      if (!(e instanceof Stop)) {
        L.reached = -2
        L.key = null
        L.fresh = false
        L.pending = null
        L.failedGoal = L.goal
        report(i, { kind: 'failed', text: e instanceof Error ? e.message : 'something went wrong' })
      }
    } finally {
      L.running = false
      if (mounted) window.setTimeout(schedule, 0)
    }
  }

  const setGoal = (i: number, goal: number) => {
    const L = lanes[i]!
    if (L.goal === goal) return
    L.goal = goal
    L.failedGoal = null
    /* Heading back past where it is: stop it — it starts again. */
    if (goal >= 0 && L.live && pos(L) > lastLive(L.live, goal)) L.run++
  }

  const schedule = () => {
    if (!mounted) return
    /* Hand back phones a journey no longer needs. */
    lanes.forEach((L) => {
      if (L.owner && L.owner !== journey?.id) {
        L.owner = null
        L.live = null
        L.goal = -1
        L.pending = null
        L.setupDone = false
        L.failedGoal = null
        if (L.running) L.run++
      }
    })
    if (journey) {
      const live = liveFor(journey)
      const key = prepFor(live).key
      const need = journey.live ? 2 : 1
      const mine = lanes.filter((L) => L.owner === journey!.id)
      while (mine.length < need) {
        const spare = lanes.filter((L) => !L.owner)
        /* Best: a phone already prepared for this journey's player; then any idle phone. */
        const take =
          spare.find((L) => L.key === key && L.fresh && !L.running) ??
          spare.find((L) => L.running && key === WARM.key) ??
          spare.find((L) => !L.running && !(L.key === WARM.key && L.fresh)) ??
          spare.find((L) => !L.running) ??
          spare[0]
        if (!take) break
        if (take.running && key !== WARM.key) take.run++
        take.owner = journey.id
        take.live = live
        take.setupDone = false
        take.goal = -1
        take.failedGoal = null
        mine.push(take)
      }
      const index = (L: Lane) => lanes.indexOf(L)
      const reach = lastLive(live, target)
      /* The phone for your step: one that can get there going forward, furthest along (ties: the one you see). */
      let pick: Lane | null = null
      for (const L of mine) {
        if (L.setupDone && pos(L) > reach) continue
        const p = L.setupDone ? pos(L) : -1
        const best = pick ? (pick.setupDone ? pos(pick) : -1) : -99
        if (!pick || p > best || (p === best && index(L) === shownLane)) pick = L
      }
      pick ??= mine.find((L) => index(L) === shownLane) ?? mine[0] ?? null
      if (pick) {
        setGoal(index(pick), target)
        show(index(pick))
        const ahead = nextLive(live, target)
        for (const L of mine) if (L !== pick) setGoal(index(L), ahead)
      }
    }
    lanes.forEach((_, i) => {
      if (needsWork(i)) void driveLane(i)
    })
  }

  return {
    mount: () => {
      mounted = true
      snapshot = takeSnapshot()
      window.setTimeout(schedule, 0)
      return () => {
        mounted = false
        lanes.forEach((L) => L.run++)
        if (snapshot) restoreSnapshot(snapshot)
      }
    },
    setJourney: (j) => {
      if (journey?.id === j?.id) return
      journey = j
      target = 0
      schedule()
    },
    target: (n) => {
      if (target === n) return
      target = n
      schedule()
    },
    replay: () => {
      lanes.forEach((L) => {
        if (!journey || L.owner !== journey.id) return
        L.run++
        L.restart = true
        L.pending = null
        L.failedGoal = null
      })
      schedule()
    },
  }
}

// ─── The phone on screen ───────────────────────────────────────

/**
 * Mounted once by the journeys platform. On a journey page it sits over the page's phone slot (and follows it
 * as you scroll); elsewhere it stays out of sight, getting phones ready.
 */
export function PhonePool({
  journey,
  step,
  slot,
  scroller,
  onBusy,
}: {
  journey: Journey | null
  step: number
  slot: HTMLElement | null
  scroller: HTMLElement | null
  /** The phone is still getting to the step (text says where it is), or null once it's there. */
  onBusy?: (text: string | null) => void
}) {
  const frames = useRef<(HTMLIFrameElement | null)[]>([])
  const host = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(0)
  const [state, setState] = useState<LiveState>({ kind: 'loading', text: 'Opening the demo…' })
  const driver = useRef<Driver | null>(null)
  driver.current ??= createDriver(frames, setShown, setState)

  useEffect(() => driver.current!.mount(), [])
  useEffect(() => {
    driver.current!.setJourney(journey)
  }, [journey])
  useEffect(() => {
    driver.current!.target(step)
  }, [step])

  const visible = Boolean(journey && slot)
  const busy = visible && (state.kind === 'loading' || state.kind === 'driving')
  const busyText = busy && 'text' in state ? state.text : null
  useEffect(() => {
    onBusy?.(busyText)
  }, [busyText, onBusy])

  /* Sit over the slot; clip under the header when the page scrolls the slot up. */
  useLayoutEffect(() => {
    const el = host.current
    if (!el) return
    if (!slot) {
      el.style.transform = 'translate(0px, 0px)'
      el.style.clipPath = ''
      return
    }
    const place = () => {
      const r = slot.getBoundingClientRect()
      el.style.transform = `translate(${Math.round(r.left)}px, ${Math.round(r.top)}px)`
      const top = scroller ? Math.max(0, scroller.getBoundingClientRect().top - r.top) : 0
      el.style.clipPath = top ? `inset(${top}px 0 0 0)` : ''
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(slot)
    scroller?.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place)
    return () => {
      ro.disconnect()
      scroller?.removeEventListener('scroll', place)
      window.removeEventListener('resize', place)
    }
  }, [slot, scroller])

  return (
    <div
      ref={host}
      data-name="phone-pool"
      aria-hidden={!visible}
      className={cn('fixed left-0 top-0 flex flex-col items-center gap-3', visible ? 'z-20' : 'pointer-events-none -z-10 opacity-0')}
      style={{ width: PHONE_SLOT.width }}
    >
      <div
        data-name="live-phone"
        className="relative overflow-hidden rounded-[40px] border-[8px] border-secondary bg-background shadow-[0_30px_80px_rgba(0,0,0,0.45)]"
        style={{ width: SHOWN_W + 16, height: FRAME_H }}
      >
        {Array.from({ length: POOL }, (_, i) => (
          <iframe
            key={i}
            ref={(el) => {
              frames.current[i] = el
            }}
            title={i === shown && visible ? 'The demo, live' : 'A demo phone, getting ready'}
            aria-hidden={!(i === shown && visible)}
            tabIndex={i === shown && visible ? 0 : -1}
            data-lane={i}
            data-shown={i === shown ? '' : undefined}
            className={cn('absolute left-0 top-0 origin-top-left border-0', i === shown ? 'z-[1] opacity-100' : 'pointer-events-none z-0 opacity-0')}
            style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${SCALE})` }}
          />
        ))}
        {/* Only a fresh page gets a cover; while driving you watch the real site move, with a small pill. */}
        {state.kind === 'loading' ? (
          <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-3 bg-background px-6 text-center">
            <span className="size-7 animate-spin rounded-full border-[2.5px] border-[color-mix(in_srgb,var(--foreground)_18%,transparent)] border-t-foreground" />
            <span className="rounded-full bg-popover px-3 py-1 text-xs font-semibold shadow">{state.text}</span>
          </div>
        ) : state.kind === 'driving' ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[2] flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-popover/95 px-3 py-1.5 text-xs font-semibold shadow-lg">
              <span className="size-3 animate-spin rounded-full border-[1.5px] border-[color-mix(in_srgb,var(--foreground)_20%,transparent)] border-t-foreground" />
              {state.text}
            </span>
          </div>
        ) : null}
      </div>
      <div className="flex min-h-9 flex-wrap items-center justify-center gap-2 text-xs">
        {state.kind === 'ready' ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-success">
            <span className="size-1.5 rounded-full bg-success" /> The real site, live
          </span>
        ) : state.kind === 'not-live' ? (
          <span className="text-muted-foreground">{journey?.live ? 'No live view for this step yet' : 'This journey isn’t driven live yet'}</span>
        ) : state.kind === 'failed' ? (
          <span className="text-destructive">Stopped: {state.text}</span>
        ) : (
          <span className="text-muted-foreground">Driving the real site…</span>
        )}
        {!busy && visible ? (
          <button
            type="button"
            onClick={() => driver.current!.replay()}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-border px-3 font-semibold transition-colors hover:bg-accent"
          >
            <IconRefresh className="size-3.5" stroke={2.25} /> Replay
          </button>
        ) : null}
        {journey ? (
          <a
            href={journey.live?.start ?? journey.start}
            target="_blank"
            rel="noreferrer"
            aria-label="Open the demo in a new tab"
            className="inline-flex size-8 items-center justify-center rounded-full border border-border transition-colors hover:bg-accent"
          >
            <IconArrowUpRight className="size-3.5" stroke={2.25} />
          </a>
        ) : null}
      </div>
    </div>
  )
}

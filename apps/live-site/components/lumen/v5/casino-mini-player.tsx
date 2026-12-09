'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useAnimationControls, useDragControls, useMotionValue } from 'framer-motion'
import { IconArrowsDiagonal, IconArrowsDiagonalMinimize2, IconGripHorizontal, IconMaximize, IconX } from '@tabler/icons-react'
import { toast } from 'sonner'
import { useShellOptional } from '@/components/site/shell-context'
import type { CasinoLobbyGame } from '@/lib/lumen/casino-lobby-catalog'
import { cn } from '@/lib/utils'

/**
 * V5 · Casino mini player — games open in small floating players you can drag anywhere, blow up to a
 * centred theatre view, or hand to the full-screen launcher. Several run at once (DS-0030): casino
 * tiles pull a game out on hover, and the sports rail opens one too.
 *
 * Guardrails: up to MAX_MINI games at once on desktop (each one is a live game session); one on phones,
 * where a new game replaces the open one. A game that's already open comes to the front instead of
 * opening twice. New players fill a row from the bottom right, then a second row, then cascade.
 * A player pulled out of a tile flies out of that tile to its spot, so the eye follows it.
 */

export const MAX_MINI = 4
const PHONE_MQ = '(max-width: 767px)'
const W = 360
const GAP = 12
const EDGE = 24
/** Clears the mobile dock / betslip bar at the bottom. */
const BOTTOM = 112
const H = 44 + Math.round((W * 9) / 16)

type Mode = 'mini' | 'theater'
export type MiniSession = {
  id: string
  game: CasinoLobbyGame
  mode: Mode
  /** Where it opened: 0 = bottom right, then leftwards, then a row above. */
  slot: number
  /** Where it was dragged to, relative to its slot. */
  x: number
  y: number
  /** Stacking order — the last one touched is on top. */
  z: number
  /** Bumped when the same game is opened again, to flash it. */
  nudge: number
  /** The tile it was pulled out of (viewport rect), for the fly-out; cleared once it has landed. */
  from?: { x: number; y: number; w: number; h: number }
}

type Store = { sessions: MiniSession[]; topZ: number; seq: number; subs: Set<() => void>; hosts: symbol[] }
/**
 * On globalThis so every copy of this module shares the same players. A live reload can leave the tile
 * and the frame holding different copies; without this, a pull-out would open a player nobody draws.
 */
const store: Store = ((globalThis as unknown as { __v5MiniPlayers?: Store }).__v5MiniPlayers ??= {
  sessions: [],
  topZ: 1,
  seq: 0,
  subs: new Set(),
  hosts: [],
})
const commit = (next: MiniSession[]) => {
  store.sessions = next
  store.subs.forEach((f) => f())
}
const subscribe = (f: () => void) => {
  store.subs.add(f)
  return () => {
    store.subs.delete(f)
  }
}
/** Only one mounted CasinoMiniPlayer draws the windows, however many are mounted (site frame, library). */
function useIsHost() {
  const [me] = useState(() => Symbol('mini-player-host'))
  useEffect(() => {
    store.hosts.push(me)
    store.subs.forEach((f) => f())
    return () => {
      store.hosts.splice(store.hosts.indexOf(me), 1)
      store.subs.forEach((f) => f())
    }
  }, [me])
  return useSyncExternalStore(subscribe, () => store.hosts[0] === me, () => false)
}
const update = (id: string, patch: Partial<MiniSession>) => commit(store.sessions.map((s) => (s.id === id ? { ...s, ...patch } : s)))

export function miniSessions(): readonly MiniSession[] {
  return store.sessions
}

export type OpenResult = 'opened' | 'focused' | 'replaced' | 'full'

/**
 * Open a game in a mini player. Pass the tile (or its rect) to fly the player out of it.
 * Returns what happened (for scenarios and callers that care).
 */
export function openMiniPlayer(game: CasinoLobbyGame, origin?: HTMLElement | DOMRect | null): OpenResult {
  const sessions = store.sessions
  const r = origin instanceof HTMLElement ? origin.getBoundingClientRect() : origin ?? null
  const from = r && r.width > 0 ? { x: r.left, y: r.top, w: r.width, h: r.height } : undefined
  /* The same game sits on several shelves under different ids (continue-diamonds, diamonds): match the game. */
  const sameGame = (a: CasinoLobbyGame) => a.id === game.id || a.title.toLowerCase() === game.title.toLowerCase()
  const existing = sessions.find((s) => sameGame(s.game))
  if (existing) {
    update(existing.id, { z: ++store.topZ, nudge: existing.nudge + 1 })
    return 'focused'
  }
  const fresh = (slot: number): MiniSession => ({ id: `${game.id}-${++store.seq}`, game, mode: 'mini', slot, x: 0, y: 0, z: ++store.topZ, nudge: 0, from })
  const phone = typeof window !== 'undefined' && window.matchMedia(PHONE_MQ).matches
  if (phone && sessions.length) {
    commit([fresh(0)])
    return 'replaced'
  }
  if (sessions.length >= MAX_MINI) {
    toast(`${MAX_MINI} games are open. Close one to open another.`)
    return 'full'
  }
  const used = new Set(sessions.map((s) => s.slot))
  let slot = 0
  while (used.has(slot)) slot++
  commit([...sessions, fresh(slot)])
  return 'opened'
}

/** Close one mini player, or every one when no id is given. */
export function closeMiniPlayer(id?: string) {
  commit(id ? store.sessions.filter((s) => s.id !== id) : [])
}

const focus = (id: string) => {
  const s = store.sessions.find((x) => x.id === id)
  if (s && s.z !== store.topZ) update(id, { z: ++store.topZ })
}
/** One theatre at a time: the others go back to mini. */
const setMode = (id: string, mode: Mode) =>
  commit(store.sessions.map((s) => (s.id === id ? { ...s, mode, z: ++store.topZ } : mode === 'theater' ? { ...s, mode: 'mini' } : s)))

function useViewport() {
  const [vp, setVp] = useState({ w: 1440, h: 900, phone: false })
  useEffect(() => {
    const sync = () => setVp({ w: window.innerWidth, h: window.innerHeight, phone: window.matchMedia(PHONE_MQ).matches })
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [])
  return vp
}

/** Bottom-right anchor for a slot: a row leftwards, then a row above, then a cascade if neither fits. */
function slotPosition(slot: number, vp: { w: number; h: number; phone: boolean }) {
  if (vp.phone) return { right: 16, bottom: BOTTOM }
  const cols = Math.max(1, Math.floor((vp.w - 2 * EDGE + GAP) / (W + GAP)))
  const col = slot % cols
  const row = Math.floor(slot / cols)
  const bottom = BOTTOM + row * (H + GAP)
  if (bottom + H <= vp.h - 72) return { right: EDGE + col * (W + GAP), bottom }
  return { right: EDGE + slot * 28, bottom: BOTTOM + slot * 28 }
}

const SPRING = { type: 'spring' as const, stiffness: 380, damping: 34 }

export function CasinoMiniPlayer() {
  const open = useSyncExternalStore(subscribe, () => store.sessions, () => store.sessions)
  const isHost = useIsHost()
  const boundsRef = useRef<HTMLDivElement>(null)
  const vp = useViewport()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const theater = open.find((s) => s.mode === 'theater')
  useEffect(() => {
    if (!theater) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMode(theater.id, 'mini')
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [theater])

  if (!mounted || !isHost) return null

  return createPortal(
    <div ref={boundsRef} data-trade-sheet-root data-name="v5-casino-mini-player" data-count={open.length} className="pointer-events-none fixed inset-0 z-[70]">
      <AnimatePresence>
        {theater ? (
          <motion.button
            key="scrim"
            type="button"
            aria-label="Back to mini player"
            onClick={() => setMode(theater.id, 'mini')}
            className="pointer-events-auto absolute inset-0 bg-black/60 backdrop-blur-sm"
            style={{ zIndex: store.topZ + 1 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {open.map((s) => (
          <MiniWindow key={s.id} session={s} position={slotPosition(s.slot, vp)} vp={vp} boundsRef={boundsRef} onTop={s.mode === 'theater' ? store.topZ + 2 : s.z} />
        ))}
      </AnimatePresence>
    </div>,
    document.body,
  )
}

function MiniWindow({
  session: s,
  position,
  vp,
  boundsRef,
  onTop,
}: {
  session: MiniSession
  position: { right: number; bottom: number }
  vp: { w: number; h: number }
  boundsRef: React.RefObject<HTMLDivElement>
  onTop: number
}) {
  const shell = useShellOptional()
  const drag = useDragControls()
  const controls = useAnimationControls()
  const x = useMotionValue(s.x)
  const y = useMotionValue(s.y)
  const theater = s.mode === 'theater'
  const { game } = s

  /* Pulled out of a tile: start on the tile (its centre and size), then fly to the spot. */
  const [fly] = useState(() => {
    if (!s.from || s.mode === 'theater') return null
    const w = Math.min(W, vp.w - 32)
    const h = 44 + Math.round((w * 9) / 16)
    const toX = vp.w - position.right - w / 2
    const toY = vp.h - position.bottom - h / 2
    return {
      x: s.x + s.from.x + s.from.w / 2 - toX,
      y: s.y + s.from.y + s.from.h / 2 - toY,
      scale: Math.max(0.3, Math.min(1, s.from.w / w)),
    }
  })
  useEffect(() => {
    controls.start({ opacity: 1, scale: 1, x: s.x, y: s.y, transition: SPRING }).then(() => {
      if (s.from) update(s.id, { from: undefined })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on open
  }, [controls])
  /* Opened again while open: a quick pulse so the eye finds it. */
  useEffect(() => {
    if (s.nudge) controls.start({ scale: [1, 1.04, 1], transition: { duration: 0.35 } })
  }, [s.nudge, controls])

  return (
    <div
      data-name="mini-window"
      data-game-id={game.id}
      className={cn('absolute', theater ? 'inset-0 flex items-center justify-center p-6' : '')}
      style={theater ? { zIndex: onTop } : { right: position.right, bottom: position.bottom, zIndex: onTop }}
      onPointerDownCapture={() => focus(s.id)}
    >
      <motion.div
        role="dialog"
        aria-label={`${game.title} — ${theater ? 'theatre view' : 'mini player'}`}
        drag={!theater}
        dragControls={drag}
        dragListener={false}
        dragConstraints={boundsRef}
        dragMomentum={false}
        dragElastic={0.06}
        onDragEnd={() => update(s.id, { x: x.get(), y: y.get() })}
        style={theater ? undefined : { x, y }}
        initial={fly ? { opacity: 0.4, ...fly } : { opacity: 0, scale: 0.9 }}
        animate={controls}
        exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
        className={cn(
          'pointer-events-auto flex flex-col overflow-hidden rounded-[14px] border border-border bg-popover text-popover-foreground shadow-[0_24px_64px_rgba(0,0,0,0.55)]',
          theater ? 'w-[min(1040px,100%)]' : 'w-[360px] max-w-[calc(100vw-32px)]',
        )}
      >
        <div
          onPointerDown={(e) => {
            if (!theater && !(e.target as HTMLElement).closest('button')) drag.start(e)
          }}
          className={cn('flex h-11 items-center gap-2 border-b border-border pl-3 pr-1.5', !theater && 'cursor-grab touch-none active:cursor-grabbing')}
        >
          {!theater ? <IconGripHorizontal className="size-4 shrink-0 text-muted-foreground" stroke={2} aria-hidden /> : null}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold leading-4 text-foreground">{game.title}</span>
            <span className="block truncate text-[11px] leading-4 text-muted-foreground">{game.vendor}</span>
          </span>
          <div className="flex shrink-0 items-center gap-1">
            <ControlButton label={theater ? 'Back to mini player' : 'Theatre view'} onClick={() => setMode(s.id, theater ? 'mini' : 'theater')}>
              {theater ? <IconArrowsDiagonalMinimize2 className="size-4" stroke={2} /> : <IconArrowsDiagonal className="size-4" stroke={2} />}
            </ControlButton>
            {shell ? (
              <ControlButton
                label="Full screen"
                onClick={(el) => {
                  closeMiniPlayer(s.id)
                  shell.launchGame(game, el, { skipFunds: true })
                }}
              >
                <IconMaximize className="size-4" stroke={2} />
              </ControlButton>
            ) : null}
            <ControlButton label="Close game" onClick={() => closeMiniPlayer(s.id)}>
              <IconX className="size-4" stroke={2} />
            </ControlButton>
          </div>
        </div>
        <div className="relative aspect-video bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={game.imageSrc} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <p className="rounded-full border border-white/20 bg-black/50 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
              Click to continue
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: (el: HTMLElement) => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => onClick(e.currentTarget)}
      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {children}
    </button>
  )
}

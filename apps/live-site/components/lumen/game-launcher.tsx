'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import NumberFlow from '@number-flow/react'
import { IconMaximize, IconMinimize, IconSettings, IconX } from '@tabler/icons-react'
import { Favorite } from '@/components/lumen/favorite'
import { JACKPOT_TIERS, type CasinoLobbyGame, type JackpotTierId } from '@/lib/lumen/casino-lobby-catalog'
import { useJackpotAmounts } from '@/lib/lumen/use-jackpot-amounts'
import { cn } from '@/lib/utils'

const LAUNCHER_EASE = [0.22, 1, 0.36, 1] as const
/** Header slides down from above the viewport. */
const HEADER_DROP = { type: 'spring' as const, stiffness: 320, damping: 30, mass: 0.85 }
/** Game stage pops in from center — enough damping to avoid bounce flicker. */
const GAME_POP = { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.85 }

/** Ticker colors — Figma 130:436517. Mega is the gradient; Must Drop is vip-rewards. */
const TICKER_TIER_CLASS: Record<(typeof JACKPOT_TIERS)[number]['tone'], string> = {
  must: 'text-[#edc555]',
  mini: 'text-[#22c55e]',
  minor: 'text-[#06b6d4]',
  major: 'text-[#ec4899]',
  mega: 'bg-gradient-to-r from-[#ed9a63] via-[#eca545] to-[#d36913] bg-clip-text text-transparent',
}

/** Dropdown tier colors — Must Drop is the gradient; Mega is vip-level-1. */
const DROPDOWN_TIER_CLASS: Record<(typeof JACKPOT_TIERS)[number]['tone'], string> = {
  must: 'bg-gradient-to-r from-[#ed9a63] via-[#eca545] to-[#d36913] bg-clip-text text-transparent',
  mini: 'text-[#22c55e]',
  minor: 'text-[#06b6d4]',
  major: 'text-[#ec4899]',
  mega: 'text-[#eaaf6d]',
}

const MUST_DROP_BG =
  'bg-[linear-gradient(90deg,#792400_0%,#a66336_25%,#a65615_50%,#c48633_75%,#792f00_100%)]'

const MUST_DROP_START = JACKPOT_TIERS.find((tier) => tier.tone === 'must')?.countdown ?? '00:38:18'

function parseHms(value: string) {
  const [hours = 0, minutes = 0, seconds = 0] = value.split(':').map((part) => Number(part) || 0)
  return hours * 3600 + minutes * 60 + seconds
}

function formatHms(total: number) {
  const safe = Math.max(0, total)
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
}

function useMustDropCountdown(start = MUST_DROP_START) {
  const [left, setLeft] = useState(() => parseHms(start))

  useEffect(() => {
    const id = window.setInterval(() => {
      setLeft((current) => (current <= 0 ? 0 : current - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  return formatHms(left)
}

/** Dropdown notes — same order as ticker. */
const INFO_NOTES: Record<JackpotTierId, { noteName: string; description: string }> = {
  must: {
    noteName: 'Must Drop (time)',
    description:
      'A shared pool that is guaranteed to drop before the countdown ends. Any opted-in player on a qualifying spin can win it when it drops.',
  },
  mini: {
    noteName: 'Mini',
    description: 'Hits often — keeps the action going. Won randomly on opted-in spins. Most frequent tier.',
  },
  minor: {
    noteName: 'Minor',
    description:
      'Regular wins across the lobby. Won randomly on opted-in spins. Mid-frequency wins with a larger pool than Mini.',
  },
  major: {
    noteName: 'Major',
    description:
      'Bigger pools, bigger moments. Won randomly on opted-in spins. Less common than Mini/Minor; higher payout.',
  },
  mega: {
    noteName: 'Mega',
    description:
      'Life-changing top tier. Won randomly on opted-in spins. Rarest tier with the largest shared pool.',
  },
}

const INFO_TIERS = JACKPOT_TIERS.map((tier) => ({
  ...tier,
  ...INFO_NOTES[tier.id],
}))

function SwitchControl({
  checked,
  onCheckedChange,
  ariaLabel,
  size = 'md',
}: {
  checked: boolean
  onCheckedChange: (next: boolean) => void
  ariaLabel: string
  size?: 'sm' | 'md'
}) {
  const track = size === 'sm' ? 'h-[18px] w-8' : 'h-5 w-10'
  const thumb = size === 'sm' ? 'size-4' : 'size-[18px]'
  const onLeft = size === 'sm' ? 'left-[14px]' : 'left-[21px]'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onCheckedChange(!checked)}
      className="shrink-0 outline-none"
    >
      <span
        className={cn(
          'relative block rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors',
          track,
          checked ? 'bg-[#ee3536]' : 'bg-[rgba(255,255,255,0.24)]',
        )}
      >
        <span
          className={cn(
            'absolute top-px rounded-full bg-white transition-transform',
            thumb,
            checked ? onLeft : 'left-px',
          )}
        />
      </span>
    </button>
  )
}

function LauncherAmount({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center tabular-nums leading-none', className)}>
      <span>$</span>
      <NumberFlow
        value={value}
        isolate
        format={{ minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: true }}
        transformTiming={{ duration: 550, easing: 'ease-out' }}
        className="inline-flex items-center leading-none"
      />
    </span>
  )
}

const OTHER_JACKPOT_TIERS = JACKPOT_TIERS.filter((tier) => tier.tone !== 'must')

function JackpotTierContent({
  item,
  amount,
  countdown,
}: {
  item: (typeof JACKPOT_TIERS)[number]
  amount: number
  countdown: string
}) {
  const isMust = item.tone === 'must'
  return (
    <>
      {isMust ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/casino/jackpot-fire.svg" alt="" width={16} height={16} className="size-4 shrink-0" />
          <span className={cn(TICKER_TIER_CLASS.must, 'shrink-0 whitespace-nowrap')}>
            {item.label.toUpperCase()}
          </span>
          <LauncherAmount value={amount} className="shrink-0 text-white" />
          <span className="shrink-0 text-[10px] font-semibold leading-none text-[#edc555] tabular-nums">
            in {countdown}
          </span>
        </>
      ) : (
        <>
          <span className={cn(TICKER_TIER_CLASS[item.tone], 'shrink-0 whitespace-nowrap')}>
            {item.label.toUpperCase()}
          </span>
          <LauncherAmount value={amount} className="shrink-0 text-[rgba(255,255,255,0.87)]" />
        </>
      )}
    </>
  )
}

/** Mobile — unchanged: one tier at a time, reel-spin Must Drop → Mini → Minor → Major → Mega. */
function JackpotRowMobile({
  countdown,
  amounts,
}: {
  countdown: string
  amounts: Record<JackpotTierId, number>
}) {
  const [index, setIndex] = useState(0)
  const item = JACKPOT_TIERS[index] ?? JACKPOT_TIERS[0]!
  const isMust = item.tone === 'must'

  const advance = useCallback(() => {
    setIndex((i) => (i + 1) % JACKPOT_TIERS.length)
  }, [])

  useEffect(() => {
    const tick = window.setInterval(advance, 3600)
    return () => window.clearInterval(tick)
  }, [advance])

  return (
    <button
      type="button"
      data-name="jackpot-row"
      aria-label={`${item.label} $${amounts[item.id].toFixed(2)}`}
      onClick={advance}
      className={cn(
        'flex h-8 w-full shrink-0 items-center justify-center overflow-hidden',
        isMust ? MUST_DROP_BG : 'bg-[#212121]',
      )}
    >
      <span className="relative flex h-full w-full items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={item.id}
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -28, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'absolute inset-x-0 top-0 flex h-8 items-center justify-center gap-1 px-2 text-sm font-bold leading-none',
              isMust && 'jackpot-must-drop-shake',
            )}
          >
            <JackpotTierContent item={item} amount={amounts[item.id]} countdown={countdown} />
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  )
}

function MustDropCell({
  amount,
  countdown,
}: {
  amount: number
  countdown: string
}) {
  const must = JACKPOT_TIERS.find((tier) => tier.tone === 'must')!
  return (
    <div
      data-name="jackpot-label"
      role="listitem"
      className={cn(
        'flex h-full shrink-0 items-center justify-center gap-1 px-2.5 text-sm font-bold leading-none',
        MUST_DROP_BG,
      )}
    >
      <span className="jackpot-must-drop-shake jackpot-must-drop-shake--free inline-flex items-center justify-center gap-1 whitespace-nowrap">
        <JackpotTierContent item={must} amount={amount} countdown={countdown} />
      </span>
    </div>
  )
}

function OtherTierStatic({
  amounts,
  countdown,
  rowRef,
}: {
  amounts: Record<JackpotTierId, number>
  countdown: string
  rowRef: React.RefObject<HTMLDivElement | null>
}) {
  return (
    <div ref={rowRef} className="flex h-full min-w-0 flex-1 items-stretch overflow-hidden">
      {OTHER_JACKPOT_TIERS.map((item) => (
        <div key={item.id} className="flex h-full min-w-0 flex-1 items-stretch">
          <span className="w-px shrink-0 self-stretch bg-white/[0.08]" aria-hidden />
          <div
            data-name="jackpot-label"
            role="listitem"
            className="flex h-full w-full items-center justify-center gap-1 overflow-hidden px-1.5 text-xs font-bold leading-none sm:px-2 sm:text-sm"
          >
            <span className="inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap">
              <JackpotTierContent item={item} amount={amounts[item.id]} countdown={countdown} />
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Desktop only — Mini→Mega marquee in leftover; Must Drop stays pinned. */
function OtherTierMarquee({
  amounts,
  countdown,
}: {
  amounts: Record<JackpotTierId, number>
  countdown: string
}) {
  const track = (
    <>
      {OTHER_JACKPOT_TIERS.map((item) => (
        <span
          key={item.id}
          className="inline-flex h-8 shrink-0 items-center gap-1 px-3 text-sm font-bold leading-none whitespace-nowrap"
        >
          <JackpotTierContent item={item} amount={amounts[item.id]} countdown={countdown} />
          <span className="ml-2 h-4 w-px shrink-0 bg-white/[0.08]" aria-hidden />
        </span>
      ))}
    </>
  )

  return (
    <div className="relative flex h-full min-w-0 flex-1 items-center overflow-hidden bg-[#212121]">
      <span className="w-px shrink-0 self-stretch bg-white/[0.08]" aria-hidden />
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="jackpot-tier-marquee">
          <span className="inline-flex items-center">{track}</span>
          <span className="inline-flex items-center" aria-hidden>
            {track}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Desktop only — Must Drop pinned; Mini→Mega static when they fit, else marquee.
 * Never crush amounts into overlapping digits.
 */
function JackpotRowDesktop({
  className,
  countdown,
  amounts,
}: {
  className?: string
  countdown: string
  amounts: Record<JackpotTierId, number>
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const mustRef = useRef<HTMLDivElement>(null)
  const othersRef = useRef<HTMLDivElement>(null)
  // Start marquee until measure proves static fits — avoids clipped flash.
  const [marquee, setMarquee] = useState(true)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const measure = () => {
      const hostW = host.clientWidth
      const mustW = mustRef.current?.offsetWidth ?? 0
      if (hostW <= 0 || mustW <= 0) return
      const leftover = hostW - mustW

      // Desktop floor — below this, Mini→Mega can't share equal cells without clip.
      if (leftover < 640) {
        setMarquee(true)
        return
      }

      const others = othersRef.current
      if (!others) {
        // Leftover is wide enough — try static; overflow check runs after mount.
        setMarquee(false)
        return
      }

      const overflowing = Array.from(others.querySelectorAll('[data-name="jackpot-label"]')).some(
        (el) => el instanceof HTMLElement && el.scrollWidth > el.clientWidth + 1,
      )
      setMarquee(overflowing)
    }

    measure()
    const ro = new ResizeObserver(() => requestAnimationFrame(measure))
    ro.observe(host)
    return () => ro.disconnect()
  }, [amounts])

  // After switching to static, re-check cell overflow once painted.
  useEffect(() => {
    if (marquee) return
    const id = requestAnimationFrame(() => {
      const others = othersRef.current
      if (!others) return
      const overflowing = Array.from(others.querySelectorAll('[data-name="jackpot-label"]')).some(
        (el) => el instanceof HTMLElement && el.scrollWidth > el.clientWidth + 1,
      )
      if (overflowing) setMarquee(true)
    })
    return () => cancelAnimationFrame(id)
  }, [marquee, amounts])

  const must = JACKPOT_TIERS.find((tier) => tier.tone === 'must')!

  return (
    <div
      ref={hostRef}
      data-name="jackpot-row"
      className={cn('flex h-8 w-full shrink-0 items-center overflow-hidden', className)}
      role="list"
      aria-label="Jackpot tiers"
    >
      <div ref={mustRef} className="flex h-full shrink-0 items-stretch">
        <MustDropCell amount={amounts[must.id]} countdown={countdown} />
      </div>
      {marquee ? (
        <OtherTierMarquee amounts={amounts} countdown={countdown} />
      ) : (
        <OtherTierStatic amounts={amounts} countdown={countdown} rowRef={othersRef} />
      )}
    </div>
  )
}

function JackpotRow({
  className,
  countdown,
  amounts,
}: {
  className?: string
  countdown: string
  amounts: Record<JackpotTierId, number>
}) {
  return (
    <>
      <div className="w-full md:hidden">
        <JackpotRowMobile countdown={countdown} amounts={amounts} />
      </div>
      <div className="hidden w-full md:block">
        <JackpotRowDesktop className={className} countdown={countdown} amounts={amounts} />
      </div>
    </>
  )
}

/** Figma Jackpot Info panel — opt-in, ticker, live amounts. */
function JackpotInfoPanel({
  optIn,
  onOptInChange,
  ticker,
  onTickerChange,
  countdown,
  amounts,
  spinCost = '$0.35',
}: {
  optIn: boolean
  onOptInChange: (next: boolean) => void
  ticker: boolean
  onTickerChange: (next: boolean) => void
  countdown: string
  amounts: Record<JackpotTierId, number>
  spinCost?: string
}) {
  return (
    <div
      data-name="Jackpot Info"
      className="shell-scroll flex max-h-[min(460px,70vh)] w-full flex-col overflow-y-auto overscroll-contain rounded-lg border border-white/[0.08] bg-[#2c2c2c] px-1 py-2 text-[rgba(255,255,255,0.87)] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]"
    >
      <div className="flex items-center gap-2 px-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-normal leading-5">Jackpot opt-in</p>
          <p className="text-xs leading-4 text-[rgba(255,255,255,0.6)]">
            Opt in to all tiers at once. Each adds <span className="font-bold">{spinCost}</span> to your stake per spin
          </p>
        </div>
        <SwitchControl checked={optIn} onCheckedChange={onOptInChange} ariaLabel="Jackpot opt-in" />
      </div>
      <div className="my-2 h-px w-full bg-white/[0.08]" aria-hidden />

      <div className="flex items-center gap-2 px-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-normal leading-5">Jackpot Ticker</p>
          <p className="text-xs leading-4 text-[rgba(255,255,255,0.6)]">Hide the live amounts below the header</p>
        </div>
        <SwitchControl checked={ticker} onCheckedChange={onTickerChange} ariaLabel="Jackpot ticker" />
      </div>
      <div className="my-2 h-px w-full bg-white/[0.08]" aria-hidden />

      <div className="flex flex-col gap-2 px-2">
        <p className="text-sm font-normal leading-5">Live Jackpots</p>
        <ul className="flex flex-col gap-2">
          {INFO_TIERS.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-[10px] border border-white/[0.08] bg-[rgba(250,250,250,0.05)] px-4 py-3"
            >
              <div className="min-w-0">
                <p className={cn('text-xs font-medium leading-4', DROPDOWN_TIER_CLASS[item.tone])}>{item.label}</p>
                {item.tone === 'must' ? (
                  <p className="text-xs font-normal leading-4 text-[rgba(255,255,255,0.6)] tabular-nums">in {countdown}</p>
                ) : null}
              </div>
              <LauncherAmount
                value={amounts[item.id]}
                className="shrink-0 text-xs font-medium leading-4 text-[rgba(255,255,255,0.87)]"
              />
            </li>
          ))}
        </ul>
      </div>
      <div className="my-2 h-px w-full bg-white/[0.08]" aria-hidden />

      <div className="flex flex-col gap-2 px-2">
        <p className="text-sm font-normal leading-5">Jackpot Info</p>
        <ul className="flex flex-col gap-2">
          {INFO_TIERS.map((item) => (
            <li key={`${item.id}-note`} className="flex flex-col gap-1">
              <p className={cn('text-xs font-medium leading-4', DROPDOWN_TIER_CLASS[item.tone])}>{item.noteName}</p>
              <p className="text-xs font-normal leading-4 text-[rgba(255,255,255,0.6)]">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function OptInPill({
  enabled,
  onToggle,
  label = '+$0.35/spin',
  infoOpen,
  onInfoOpenChange,
  ticker,
  onTickerChange,
  countdown,
  amounts,
}: {
  enabled: boolean
  onToggle: (next: boolean) => void
  label?: string
  infoOpen: boolean
  onInfoOpenChange: (open: boolean) => void
  ticker: boolean
  onTickerChange: (next: boolean) => void
  countdown: string
  amounts: Record<JackpotTierId, number>
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ top: number; left: number; width: number } | null>(null)

  useEffect(() => {
    if (!infoOpen) {
      setBox(null)
      return
    }
    const place = () => {
      const anchor = rootRef.current
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const width = Math.min(320, window.innerWidth - 16)
      const left = Math.min(Math.max(8, rect.right - width), window.innerWidth - width - 8)
      const top = rect.bottom + 8
      setBox({ top, left, width })
    }
    place()
    const onPointer = (event: MouseEvent | TouchEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return
      onInfoOpenChange(false)
    }
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('touchstart', onPointer)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('touchstart', onPointer)
    }
  }, [infoOpen, onInfoOpenChange])

  return (
    <div
      ref={rootRef}
      data-name="button-optin"
      className={cn(
        'relative z-20 flex items-center overflow-visible rounded-full border border-white/[0.08] bg-[rgba(250,250,250,0.05)] py-px',
        infoOpen && 'shadow-[0_0_0_3px_rgba(163,163,163,0.3)]',
      )}
    >
      <button
        type="button"
        className="inline-flex h-6 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-[rgba(255,255,255,0.87)] transition-colors hover:bg-white/5"
        aria-label="Jackpot Info"
        aria-expanded={infoOpen}
        aria-haspopup="dialog"
        onClick={() => onInfoOpenChange(!infoOpen)}
      >
        {label}
        <IconSettings className="size-3.5 opacity-70" aria-hidden />
      </button>
      <span className="h-4 w-px shrink-0 bg-white/[0.08]" aria-hidden />
      <div className="flex items-center px-2">
        <SwitchControl checked={enabled} onCheckedChange={onToggle} ariaLabel="Opt into jackpot" size="sm" />
      </div>

      {infoOpen && box
        ? createPortal(
            <div
              ref={menuRef}
              data-jackpot-dropdown=""
              data-name="jackpot-info-dropdown"
              role="dialog"
              aria-label="Jackpot Info"
              className="fixed z-[400] w-[min(320px,calc(100vw-1rem))]"
              style={{ top: box.top, left: box.left, width: box.width }}
            >
              <JackpotInfoPanel
                optIn={enabled}
                onOptInChange={onToggle}
                ticker={ticker}
                onTickerChange={onTickerChange}
                countdown={countdown}
                amounts={amounts}
              />
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}

type FullscreenCapableElement = HTMLElement & { webkitRequestFullscreen?: () => void }
type FullscreenCapableDocument = Document & {
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => void
}

function getFullscreenElement() {
  const doc = document as FullscreenCapableDocument
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null
}

function exitFullscreen() {
  const doc = document as FullscreenCapableDocument
  if (doc.exitFullscreen) void doc.exitFullscreen().catch(() => {})
  else doc.webkitExitFullscreen?.()
}

/**
 * Full-viewport game launcher — portaled to `document.body` with `data-casino-game-root`.
 * Always dark. Header: centered title, opt-in + Jackpot Info, fullscreen, favourite, close.
 */
function DemoPill({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium leading-4 text-[rgba(255,255,255,0.87)]',
        className,
      )}
    >
      Demo
    </span>
  )
}

export function GameLauncher({
  open,
  game,
  spinLabel = 'Jackpot opt-in',
  demo = false,
  onClose,
  onFavoriteChange,
}: {
  open: boolean
  game: CasinoLobbyGame | null
  /** Demo Play: fun money — no jackpot opt-in or ticker, no favourite. */
  demo?: boolean
  spinLabel?: string
  onClose: () => void
  onFavoriteChange?: (next: boolean) => void
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const [optIn, setOptIn] = useState(false)
  const [ticker, setTicker] = useState(true)
  const [infoOpen, setInfoOpen] = useState(false)
  const mustDropCountdown = useMustDropCountdown()
  const amounts = useJackpotAmounts()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const sync = () => setFullscreen(getFullscreenElement() === rootRef.current)
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('webkitfullscreenchange', sync)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      document.removeEventListener('webkitfullscreenchange', sync)
    }
  }, [])

  useEffect(() => {
    if (!open) setImmersive(false)
  }, [open])

  /* iPhone Safari has no element fullscreen — fall back to hiding launcher chrome. */
  const toggleFullscreen = () => {
    const el = rootRef.current as FullscreenCapableElement | null
    if (!el) return
    if (immersive) {
      setImmersive(false)
      return
    }
    if (getFullscreenElement()) {
      exitFullscreen()
      return
    }
    const request = el.requestFullscreen ?? el.webkitRequestFullscreen
    if (!request) {
      setImmersive(true)
      return
    }
    try {
      const result = request.call(el)
      if (result instanceof Promise) result.catch(() => setImmersive(true))
    } catch {
      setImmersive(true)
    }
  }

  useEffect(() => {
    if (!open) {
      setInfoOpen(false)
      return
    }
    const scroll = document.getElementById('shell-scroll')
    const prevBody = document.body.style.overflow
    const prevScroll = scroll instanceof HTMLElement ? scroll.style.overflow : ''
    document.body.style.overflow = 'hidden'
    if (scroll instanceof HTMLElement) scroll.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (getFullscreenElement()) return
      if (immersive) setImmersive(false)
      else if (infoOpen) setInfoOpen(false)
      else onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevBody
      if (scroll instanceof HTMLElement) scroll.style.overflow = prevScroll
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, infoOpen, immersive])

  if (!mounted) return null

  /* Instant unmount on close — no exit animation. */
  if (!open || !game) return null

  return createPortal(
    <motion.div
      key={game.id}
      ref={rootRef}
      data-casino-game-root=""
      data-name="game-launcher"
      data-testid="game-launcher"
      data-brand="betonline"
      role="dialog"
      aria-modal="true"
      aria-label={game.title}
      data-immersive={immersive ? 'true' : undefined}
      className={cn(
        'dark fixed inset-0 z-[320] flex flex-col bg-[#0a0a0a] text-[rgba(255,255,255,0.87)]',
        immersive ? 'p-0' : 'p-3 sm:p-4',
      )}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: LAUNCHER_EASE }}
    >
      {immersive ? (
        <button
          type="button"
          aria-label="Exit fullscreen"
          onClick={toggleFullscreen}
          className="absolute right-[max(0.75rem,env(safe-area-inset-right,0px))] top-[max(0.75rem,env(safe-area-inset-top,0px))] z-20 inline-flex size-9 items-center justify-center rounded-full border border-white/[0.12] bg-black/60 text-[rgba(255,255,255,0.87)] backdrop-blur-sm"
        >
          <IconMinimize className="size-4" />
        </button>
      ) : (
      <motion.div
        data-name="jackpot-header"
        className="relative z-10 flex w-full shrink-0 flex-col overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#212121]"
        initial={{ opacity: 0, y: '-120%' }}
        animate={{ opacity: 1, y: 0 }}
        transition={HEADER_DROP}
      >
            {/*
              Desktop: 3-col grid keeps the title truly centered.
              Mobile: favourite + title left, controls right.
            */}
            <div className="relative z-20 grid grid-cols-[1fr_auto] items-center gap-2 p-2 md:grid-cols-[1fr_auto_1fr]">
              <div className="flex min-w-0 items-center gap-2 md:justify-start">
                {demo ? null : (
                  <Favorite
                    inline
                    title={game.title}
                    onFavoriteChange={onFavoriteChange}
                    className="md:hidden"
                  />
                )}
                <p className="min-w-0 truncate text-xs font-medium leading-4 text-[rgba(255,255,255,0.87)] md:hidden">
                  {game.title}
                </p>
                {demo ? <DemoPill className="md:hidden" /> : null}
                <span className="hidden md:block" aria-hidden />
              </div>

              <p className="hidden items-center justify-center gap-2 text-center text-sm font-medium leading-5 text-[rgba(255,255,255,0.87)] md:flex">
                {game.title}
                {demo ? <DemoPill /> : null}
              </p>

              <div className="flex items-center justify-end gap-6">
                {demo ? null : (
                <OptInPill
                  enabled={optIn}
                  onToggle={setOptIn}
                  label={spinLabel}
                  infoOpen={infoOpen}
                  onInfoOpenChange={setInfoOpen}
                  ticker={ticker}
                  onTickerChange={setTicker}
                  countdown={mustDropCountdown}
                  amounts={amounts}
                />
                )}
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                    aria-pressed={fullscreen}
                    onClick={toggleFullscreen}
                    className="inline-flex size-7 items-center justify-center rounded-lg p-1.5 text-[rgba(255,255,255,0.87)] transition-colors hover:bg-white/10"
                  >
                    {fullscreen ? <IconMinimize className="size-4" /> : <IconMaximize className="size-4" />}
                  </button>
                  {demo ? null : (
                    <Favorite
                      inline
                      title={game.title}
                      onFavoriteChange={onFavoriteChange}
                      className="hidden md:inline-flex"
                    />
                  )}
                  <button
                    type="button"
                    aria-label="Close game"
                    onClick={onClose}
                    className="inline-flex size-7 items-center justify-center rounded-lg p-1.5 text-[rgba(255,255,255,0.87)] transition-colors hover:bg-white/10"
                  >
                    <IconX className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            {ticker && !demo ? (
              <>
                <div className="h-px w-full bg-white/[0.08]" aria-hidden />
                <JackpotRow countdown={mustDropCountdown} amounts={amounts} />
              </>
            ) : null}
          </motion.div>
      )}

      {/* Game stage — single pop; no layered overlay fade (that read as a wipe). */}
      <motion.div
        data-name="game-viewport"
        className={cn(
          'relative min-h-0 flex-1 origin-center overflow-hidden bg-black',
          immersive ? 'rounded-none' : 'mt-3 rounded-[14px] sm:mt-4',
        )}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...GAME_POP, delay: 0.1 }}
      >
        {game.imageSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={game.imageSrc}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 flex items-center justify-center bg-black/45">
          <p className="rounded-full border border-white/20 bg-black/50 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
            Click to continue
          </p>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

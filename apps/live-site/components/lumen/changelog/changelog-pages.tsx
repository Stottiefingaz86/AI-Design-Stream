'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowUpRight,
  IconBallFootball,
  IconCards,
  IconChartLine,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconComponents,
  IconDeviceMobile,
  IconHome,
  IconLayersSubtract,
  IconLayoutKanban,
  IconLink,
  IconListDetails,
  IconMenu2,
  IconPlayerPlay,
  IconSearch,
  IconStack2,
  IconTicket,
  IconTool,
  IconX,
} from '@tabler/icons-react'
import { CHANGES, STATUS_LABEL, VERSION_LABEL, changeById, type ChangeEntry, type ChangeStatus } from '@/lib/changelog/entries'
import type { SiteVersionId } from '@/lib/lumen/site-versions-list'
import { cn } from '@/lib/utils'
import { ChangeComponents, changeComponentCount, changeScenarioCount } from './change-components'
import { ComponentBlock } from './component-block'
import { DemoFrame } from './demo-frame'
import { ELEMENTS, VERSIONS, changesFor, elementById, elementsFor, groupsFor, homeVersion } from './library'
import type { LibElement } from './library-types'

const elementName = (id: string) => elementById(id)?.preview.name

/**
 * Demo library — every site version broken into Elements (each component isolated, with states and
 * scenarios) and Changes (DS ids: why, before → after, user cases, the components, the live demo).
 * One page: index on the left, the open item on the right; phones get the list, then the item.
 */

type Section = 'elements' | 'changes' | 'board'
type GroupBy = 'week' | 'area' | 'status' | 'none'

const STATUSES: ChangeStatus[] = ['exploring', 'review', 'signed-off', 'with-engineering', 'parked']
const STATUS_DOT: Record<ChangeStatus, string> = {
  exploring: 'bg-muted-foreground',
  review: 'bg-warning',
  'signed-off': 'bg-success',
  'with-engineering': 'bg-foreground',
  parked: 'border border-muted-foreground bg-transparent',
}
const STATUS_TEXT: Record<ChangeStatus, string> = {
  exploring: 'text-muted-foreground',
  review: 'text-warning',
  'signed-off': 'text-success',
  'with-engineering': 'text-foreground',
  parked: 'text-muted-foreground',
}

const AREA_ICON: Record<string, typeof IconHome> = {
  Sportsbook: IconBallFootball,
  Betslip: IconTicket,
  Combos: IconStack2,
  'Event page': IconChartLine,
  Casino: IconCards,
  Homepage: IconHome,
  Navigation: IconMenu2,
  Search: IconSearch,
  Mobile: IconDeviceMobile,
  Tooling: IconTool,
}
const AreaIcon = ({ area, className }: { area: string; className?: string }) => {
  const I = AREA_ICON[area] ?? IconLayersSubtract
  return <I className={cn('size-4 shrink-0', className)} stroke={1.75} aria-hidden />
}

const fmtDay = (iso: string, year = false) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}), timeZone: 'UTC' })

/** Monday of the ISO week, and the ISO week number. */
function weekOf(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`)
  const day = (d.getUTCDay() + 6) % 7
  const mon = new Date(d)
  mon.setUTCDate(d.getUTCDate() - day)
  const thu = new Date(mon)
  thu.setUTCDate(mon.getUTCDate() + 3)
  const jan4 = new Date(Date.UTC(thu.getUTCFullYear(), 0, 4))
  const week = 1 + Math.round(((thu.getTime() - jan4.getTime()) / 864e5 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7)
  const sun = new Date(mon)
  sun.setUTCDate(mon.getUTCDate() + 6)
  const key = mon.toISOString().slice(0, 10)
  return { key, label: `Week ${week} · ${fmtDay(key)} – ${fmtDay(sun.toISOString().slice(0, 10), true)}` }
}

function useStored<T extends string>(key: string, initial: T, allowed: readonly T[]) {
  const [v, setV] = useState<T>(initial)
  useEffect(() => {
    try {
      const s = window.localStorage.getItem(key) as T | null
      if (s && allowed.includes(s)) setV(s)
    } catch {
      /* storage off */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  /* Functional updates apply after the stored value loads, so a link's version always wins. */
  const set = (next: T | ((prev: T) => T)) =>
    setV((prev) => {
      const value = typeof next === 'function' ? next(prev) : next
      try {
        window.localStorage.setItem(key, value)
      } catch {
        /* storage off */
      }
      return value
    })
  return [v, set] as const
}

// ─── Small pieces ──────────────────────────────────────────────

function StatusChip({ status, className }: { status: ChangeStatus; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold', STATUS_TEXT[status], className)}>
      <span className={cn('size-2 rounded-full', STATUS_DOT[status])} />
      {STATUS_LABEL[status]}
    </span>
  )
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex h-6 items-center gap-1 rounded-full bg-secondary px-2 text-[11px] font-semibold text-muted-foreground', className)}>
      {children}
    </span>
  )
}

/** Copies the page's own URL (it carries the version, section and item), or a given path. */
export function CopyLink({ path }: { path?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(path ? `${window.location.origin}${path}` : window.location.href)
          setDone(true)
          window.setTimeout(() => setDone(false), 1500)
        } catch {
          /* clipboard blocked */
        }
      }}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm font-semibold transition-colors hover:bg-accent"
    >
      {done ? <IconCheck className="size-4 text-success" stroke={2.5} /> : <IconLink className="size-4" stroke={2} />}
      <span className="hidden sm:inline">{done ? 'Copied' : 'Copy link'}</span>
    </button>
  )
}

/** Dropdown with checkable options — rendered inline (no portal), fixed under its button. */
export function Menu({
  label,
  value,
  options,
  onToggle,
  single,
}: {
  label: string
  value: string[]
  options: { id: string; label: ReactNode; count?: number }[]
  onToggle: (id: string) => void
  single?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const off = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', off)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', off)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  const active = !single && value.length > 0
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors',
          active ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground hover:bg-accent',
        )}
      >
        {label}
        {active ? <span className="tabular-nums">· {value.length}</span> : null}
        <IconChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} stroke={2.5} />
      </button>
      {open ? (
        <div className="absolute left-0 top-10 z-40 min-w-[220px] rounded-xl border border-border bg-popover p-1 shadow-xl">
          {options.map((o) => {
            const on = value.includes(o.id)
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  onToggle(o.id)
                  if (single) setOpen(false)
                }}
                className="flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm transition-colors hover:bg-accent"
              >
                <span className={cn('flex size-4 shrink-0 items-center justify-center rounded', on ? 'bg-foreground text-background' : 'border border-border')}>
                  {on ? <IconCheck className="size-3" stroke={3} /> : null}
                </span>
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                {o.count != null ? <span className="text-xs tabular-nums text-muted-foreground">{o.count}</span> : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

export function SideLabel({ children }: { children: ReactNode }) {
  return <p className="px-3 pb-1.5 pt-5 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{children}</p>
}

export function SideItem({
  active,
  onClick,
  icon,
  label,
  count,
  badge,
}: {
  active?: boolean
  onClick: () => void
  icon?: ReactNode
  label: ReactNode
  count?: number
  badge?: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm transition-colors',
        active ? 'bg-accent font-semibold text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
      )}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge}
      {count != null ? <span className="text-xs tabular-nums text-muted-foreground">{count}</span> : null}
    </button>
  )
}

function VersionMark({ id, active }: { id: SiteVersionId; active?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 min-w-8 items-center justify-center rounded-md px-1.5 font-mono text-[11px] font-bold',
        active ? 'bg-foreground text-background' : 'bg-secondary text-foreground',
      )}
    >
      {id.toUpperCase()}
    </span>
  )
}

/** Status mix as one bar — how far the version's changes have travelled. */
function Pipeline({ changes }: { changes: ChangeEntry[] }) {
  if (!changes.length) return null
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex h-1.5 overflow-hidden rounded-full bg-secondary">
        {STATUSES.map((s) => {
          const n = changes.filter((c) => c.status === s).length
          return n ? <span key={s} className={cn('h-full', STATUS_DOT[s])} style={{ width: `${(n / changes.length) * 100}%` }} /> : null
        })}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {STATUSES.map((s) => {
          const n = changes.filter((c) => c.status === s).length
          return n ? (
            <span key={s} className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <span className={cn('size-1.5 rounded-full', STATUS_DOT[s])} />
              {STATUS_LABEL[s]} <span className="font-semibold tabular-nums text-foreground">{n}</span>
            </span>
          ) : null
        })}
      </div>
    </div>
  )
}

// ─── The app ───────────────────────────────────────────────────

const VERSION_SLUGS: readonly string[] = ['v1', 'v2', 'v3', 'v5']
const SECTION_SLUGS: readonly string[] = ['elements', 'changes', 'board']
/** The library's URLs: /changelog/<version>/<section>/<item?> — copy one and it opens the same view. */
const libraryUrl = (v: SiteVersionId, s: Section, item?: string | null) => `/changelog/${v}/${s}${item ? `/${item}` : ''}`
function storedValue(key: string) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function LibraryApp() {
  const params = useParams<{ id?: string; section?: string; item?: string }>()
  const router = useRouter()
  const p1 = params?.id ? decodeURIComponent(String(params.id)) : null
  const p2 = params?.section ? decodeURIComponent(String(params.section)) : null
  const p3 = params?.item ? decodeURIComponent(String(params.item)) : null
  const urlVersion = p1 && VERSION_SLUGS.includes(p1.toLowerCase()) ? (p1.toLowerCase() as SiteVersionId) : null
  const urlSection = urlVersion && p2 && SECTION_SLUGS.includes(p2) ? (p2 as Section) : null
  /* The item: /changelog/v5/changes/DS-0026, or an older /changelog/DS-0026 link. */
  const raw = urlVersion ? p3 : p1
  const routeChange = raw && /^ds-\d+$/i.test(raw) ? changeById(raw) : undefined
  const routeElement = raw && !routeChange ? elementById(raw) : undefined
  const missing = !!raw && !routeChange && !routeElement

  const [version, setVersion] = useStored<SiteVersionId>('library:version', 'v1', ['v1', 'v2', 'v3', 'v5'])
  const [section, setSection] = useStored<Section>('library:section', 'elements', ['elements', 'changes', 'board'])
  const [groupBy, setGroupBy] = useStored<GroupBy>('library:group', 'week', ['week', 'area', 'status', 'none'])
  const [q, setQ] = useState('')
  const [statusF, setStatusF] = useState<string[]>([])
  const [areaF, setAreaF] = useState<string[]>([])
  const [groupF, setGroupF] = useState<string>('all')
  const [scenariosOnly, setScenariosOnly] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const detailRef = useRef<HTMLDivElement>(null)

  /* The URL decides the version and section. */
  useEffect(() => {
    if (urlVersion) setVersion(urlVersion)
    if (urlSection) setSection(urlSection)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlVersion, urlSection])

  /* A URL without a version (/changelog, or an older /changelog/DS-0026 link) is rewritten to the full one. */
  useEffect(() => {
    if (urlVersion || missing) return
    const storedV = storedValue('library:version')
    const storedS = storedValue('library:section')
    const v: SiteVersionId = routeElement
      ? routeElement.version
      : routeChange && routeChange.version !== 'all'
        ? homeVersion(routeChange)
        : storedV && VERSION_SLUGS.includes(storedV)
          ? (storedV as SiteVersionId)
          : 'v1'
    const s: Section = routeElement
      ? 'elements'
      : routeChange
        ? storedS === 'board'
          ? 'board'
          : 'changes'
        : storedS && SECTION_SLUGS.includes(storedS)
          ? (storedS as Section)
          : 'elements'
    router.replace(libraryUrl(v, s, raw), { scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p1, p2, p3])

  /* Opening a link to a change or an element brings its version (and section) along. */
  useEffect(() => {
    if (urlVersion) {
      detailRef.current?.scrollTo({ top: 0 })
      return
    }
    if (routeChange) {
      /* "All versions" changes stay in whichever version you're browsing. */
      if (routeChange.version !== 'all') setVersion(homeVersion(routeChange))
      setSection((s) => (s === 'board' ? 'board' : 'changes'))
    } else if (routeElement) {
      setVersion(routeElement.version)
      setSection('elements')
    }
    detailRef.current?.scrollTo({ top: 0 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw])

  const go = (id: string) => {
    const change = /^ds-\d+$/i.test(id) ? changeById(id) : undefined
    const element = change ? undefined : elementById(id)
    const v: SiteVersionId = element ? element.version : change && change.version !== 'all' ? homeVersion(change) : version
    const s: Section = element ? 'elements' : section === 'board' ? 'board' : 'changes'
    router.push(libraryUrl(v, s, id), { scroll: false })
  }
  const home = () => router.push(libraryUrl(version, section), { scroll: false })
  const pickVersion = (v: SiteVersionId) => {
    setVersion(v)
    setGroupF('all')
    setAreaF([])
    setStatusF([])
    router.push(libraryUrl(v, section), { scroll: false })
  }
  const pickSection = (s: Section) => {
    setSection(s)
    const kind = routeChange ? 'change' : routeElement ? 'element' : null
    const fits = (kind === 'change' && (s === 'changes' || s === 'board')) || (kind === 'element' && s === 'elements')
    router.push(libraryUrl(version, s, raw && fits ? raw : null), { scroll: false })
  }

  // Lists for this version
  const allChanges = useMemo(() => changesFor(version), [version])
  const allElements = useMemo(() => elementsFor(version), [version])
  const groups = useMemo(() => groupsFor(version), [version])
  const needle = q.trim().toLowerCase()

  const changes = useMemo(
    () =>
      [...allChanges]
        .reverse()
        .filter((c) => !statusF.length || statusF.includes(c.status))
        .filter((c) => !areaF.length || areaF.includes(c.area))
        .filter(
          (c) =>
            !needle ||
            `${c.id} ${c.title} ${c.summary} ${c.area} ${(c.files ?? []).join(' ')}`.toLowerCase().includes(needle),
        ),
    [allChanges, statusF, areaF, needle],
  )
  const elements = useMemo(
    () =>
      allElements
        .filter((e) => groupF === 'all' || e.group === groupF)
        .filter((e) => !scenariosOnly || !!e.preview.scenarios)
        .filter((e) => !needle || `${e.preview.name} ${e.preview.file} ${e.group} ${e.preview.note}`.toLowerCase().includes(needle)),
    [allElements, groupF, scenariosOnly, needle],
  )

  const changeGroups = useMemo(() => {
    const map = new Map<string, { label: string; items: ChangeEntry[] }>()
    for (const c of changes) {
      const g =
        groupBy === 'week'
          ? weekOf(c.date)
          : groupBy === 'area'
            ? { key: c.area, label: c.area }
            : groupBy === 'status'
              ? { key: c.status, label: STATUS_LABEL[c.status] }
              : { key: 'all', label: '' }
      const entry = map.get(g.key) ?? { label: g.label, items: [] }
      entry.items.push(c)
      map.set(g.key, entry)
    }
    const list = [...map.entries()]
    if (groupBy === 'status') list.sort(([a], [b]) => STATUSES.indexOf(a as ChangeStatus) - STATUSES.indexOf(b as ChangeStatus))
    return list
  }, [changes, groupBy])

  const elementGroups = useMemo(
    () => groups.map((g) => [g, elements.filter((e) => e.group === g)] as const).filter(([, items]) => items.length),
    [groups, elements],
  )

  // What's open on the right (desktop shows the first item when nothing is picked)
  const openChange = routeChange ?? (section === 'changes' && !raw ? changes[0] : undefined)
  const openElement = routeElement ?? (section === 'elements' && !raw ? elements[0] : undefined)
  const order = section === 'elements' ? elements.map((e) => e.id) : changes.map((c) => c.id)
  const openId = section === 'elements' ? openElement?.id : openChange?.id

  /* Keyboard: / search · j k (or ↓ ↑) next and previous · Esc back. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea, [contenteditable="true"]')
      if (e.key === '/' && !typing) {
        e.preventDefault()
        searchRef.current?.focus()
        return
      }
      if (typing || e.metaKey || e.ctrlKey || section === 'board') return
      if (e.key === 'j' || e.key === 'k') {
        const i = openId ? order.indexOf(openId) : -1
        const next = order[Math.max(0, Math.min(order.length - 1, i + (e.key === 'j' ? 1 : -1)))]
        if (next && next !== openId) {
          e.preventDefault()
          go(next)
        }
      }
      if (e.key === 'Escape' && raw) home()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const v = VERSIONS.find((x) => x.id === version) ?? VERSIONS[0]!
  const areas = useMemo(() => [...new Set(allChanges.map((c) => c.area))], [allChanges])
  const filtersOn = statusF.length + areaF.length + (q ? 1 : 0) + (groupF !== 'all' ? 1 : 0) + (scenariosOnly ? 1 : 0)
  const clearFilters = () => {
    setStatusF([])
    setAreaF([])
    setQ('')
    setGroupF('all')
    setScenariosOnly(false)
  }
  const toggle = (list: string[], set: (v: string[]) => void, id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

  // ── Sidebar (desktop) ──
  const sidebar = (
    <aside className="hidden w-[256px] shrink-0 flex-col border-r border-border lg:flex">
      <div className="flex items-center gap-3 px-4 pb-2 pt-5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-foreground font-mono text-[13px] font-bold text-background">DS</span>
        <div className="min-w-0">
          <p className="text-sm font-bold leading-5">Demo library</p>
          <p className="text-xs text-muted-foreground">Elements · changes · scenarios</p>
        </div>
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        <SideLabel>Versions</SideLabel>
        {VERSIONS.map((x) => (
          <SideItem
            key={x.id}
            active={x.id === version}
            onClick={() => pickVersion(x.id)}
            icon={<VersionMark id={x.id} active={x.id === version} />}
            label={x.name}
            badge={
              x.id === 'v1' ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em] text-success">
                  <span className="size-1.5 rounded-full bg-success" /> Live
                </span>
              ) : null
            }
            count={elementsFor(x.id).length || undefined}
          />
        ))}

        <SideLabel>{v.label} · {v.name}</SideLabel>
        <SideItem active={section === 'elements'} onClick={() => pickSection('elements')} icon={<IconComponents className="size-4" stroke={1.75} />} label="Elements" count={allElements.length} />
        <SideItem active={section === 'changes'} onClick={() => pickSection('changes')} icon={<IconListDetails className="size-4" stroke={1.75} />} label="Changes" count={allChanges.length} />
        <SideItem active={section === 'board'} onClick={() => pickSection('board')} icon={<IconLayoutKanban className="size-4" stroke={1.75} />} label="Board" />

        {section === 'elements' ? (
          <>
            <SideLabel>Groups</SideLabel>
            <SideItem active={groupF === 'all'} onClick={() => setGroupF('all')} label="All elements" count={allElements.length} />
            {groups.map((g) => (
              <SideItem key={g} active={groupF === g} onClick={() => setGroupF(groupF === g ? 'all' : g)} label={g} count={allElements.filter((e) => e.group === g).length} />
            ))}
          </>
        ) : (
          <>
            <SideLabel>Status</SideLabel>
            {STATUSES.map((s) => (
              <SideItem
                key={s}
                active={statusF.includes(s)}
                onClick={() => toggle(statusF, setStatusF, s)}
                icon={<span className={cn('mx-1 size-2 rounded-full', STATUS_DOT[s])} />}
                label={STATUS_LABEL[s]}
                count={allChanges.filter((c) => c.status === s).length}
              />
            ))}
            <SideLabel>Area</SideLabel>
            {areas.map((a) => (
              <SideItem
                key={a}
                active={areaF.includes(a)}
                onClick={() => toggle(areaF, setAreaF, a)}
                icon={<AreaIcon area={a} />}
                label={a}
                count={allChanges.filter((c) => c.area === a).length}
              />
            ))}
          </>
        )}
      </nav>
      <p className="border-t border-border px-4 py-3 text-[11px] leading-4 text-muted-foreground">
        Every change gets a DS id. Press <kbd className="rounded border border-border px-1 font-mono">/</kbd> to search,{' '}
        <kbd className="rounded border border-border px-1 font-mono">j</kbd> <kbd className="rounded border border-border px-1 font-mono">k</kbd> to move.
      </p>
    </aside>
  )

  // ── Index pane ──
  const searchBox = (
    <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 focus-within:border-foreground">
      <IconSearch className="size-4 shrink-0 text-muted-foreground" stroke={1.75} aria-hidden />
      <input
        ref={searchRef}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={section === 'elements' ? `Search ${v.label} elements` : 'Search id, title, area, file'}
        aria-label="Search"
        className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
      {q ? (
        <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="text-muted-foreground hover:text-foreground">
          <IconX className="size-4" stroke={2} />
        </button>
      ) : (
        <kbd className="hidden rounded border border-border px-1.5 font-mono text-[11px] text-muted-foreground lg:inline">/</kbd>
      )}
    </label>
  )

  const mobileTop = (
    <div className="flex flex-col gap-3 px-4 pt-4 lg:hidden">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-foreground font-mono text-xs font-bold text-background">DS</span>
        <p className="text-base font-bold">Demo library</p>
      </div>
      <div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4">
        {VERSIONS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => pickVersion(x.id)}
            className={cn(
              'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-semibold',
              x.id === version ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground',
            )}
          >
            {x.label} <span className={cn('font-normal', x.id === version ? 'opacity-70' : 'text-muted-foreground')}>{x.name}</span>
          </button>
        ))}
      </div>
      <div className="flex gap-1 rounded-full bg-secondary p-0.5">
        {(['elements', 'changes', 'board'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => pickSection(s)}
            className={cn('h-8 flex-1 rounded-full text-xs font-semibold capitalize', section === s ? 'bg-foreground text-background' : 'text-muted-foreground')}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )

  const changeRow = (c: ChangeEntry) => {
    const n = changeComponentCount(c.id)
    const sc = changeScenarioCount(c.id)
    const on = c.id === openChange?.id
    return (
      <li key={c.id}>
        <button
          type="button"
          onClick={() => go(c.id)}
          className={cn(
            'relative flex w-full gap-3 rounded-xl px-3 py-3 text-left transition-colors',
            on ? 'bg-accent' : 'hover:bg-accent/60',
          )}
        >
          {on ? <span className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-foreground" /> : null}
          <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', STATUS_DOT[c.status])} title={STATUS_LABEL[c.status]} />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline gap-2">
              <span className="font-mono text-xs font-semibold text-muted-foreground">{c.id}</span>
              <span className="ml-auto shrink-0 text-xs text-muted-foreground">{fmtDay(c.date)}</span>
            </span>
            <span className="mt-0.5 block text-[15px] font-semibold leading-5 text-foreground">{c.title}</span>
            <span className="mt-1 line-clamp-1 text-xs leading-[18px] text-muted-foreground">{c.summary}</span>
            <span className="mt-2 flex flex-wrap items-center gap-1.5">
              <Tag>
                <AreaIcon area={c.area} className="size-3.5" /> {c.area}
              </Tag>
              {c.version === 'all' ? <Tag>All versions</Tag> : null}
              {n ? (
                <Tag>
                  <IconComponents className="size-3.5" stroke={1.75} /> {n}
                </Tag>
              ) : null}
              {sc ? (
                <Tag>
                  <IconPlayerPlay className="size-3.5" stroke={1.75} /> {sc}
                </Tag>
              ) : null}
            </span>
          </span>
        </button>
      </li>
    )
  }

  const elementRow = (e: LibElement) => {
    const on = e.id === openElement?.id
    return (
      <li key={e.id}>
        <button
          type="button"
          onClick={() => go(e.id)}
          className={cn('relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors', on ? 'bg-accent' : 'hover:bg-accent/60')}
        >
          {on ? <span className="absolute inset-y-2.5 left-0 w-0.5 rounded-full bg-foreground" /> : null}
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-xs font-bold text-muted-foreground">
            {e.preview.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">{e.preview.name}</span>
            <span className="block truncate font-mono text-[11px] text-muted-foreground">{e.preview.file}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            {e.preview.overlay ? <Tag>Overlay</Tag> : null}
            {e.preview.scenarios ? (
              <Tag>
                <IconPlayerPlay className="size-3.5" stroke={1.75} /> {e.preview.scenarios.count}
              </Tag>
            ) : null}
          </span>
        </button>
      </li>
    )
  }

  const indexPane = (
    <section className={cn('min-h-0 w-full flex-col border-r border-border lg:w-[380px] xl:w-[420px]', raw && section !== 'board' ? 'hidden lg:flex' : 'flex')}>
      {mobileTop}
      <div className="flex flex-col gap-3 border-b border-border px-4 pb-3 pt-4">
        <div className="hidden items-baseline justify-between lg:flex">
          <h1 className="text-lg font-bold tracking-tight">
            {section === 'elements' ? 'Elements' : 'Changes'} <span className="font-normal text-muted-foreground">· {v.label}</span>
          </h1>
          <span className="text-xs text-muted-foreground">{v.stage}</span>
        </div>
        {searchBox}
        {section === 'elements' ? (
          <div className="flex flex-wrap items-center gap-2">
            <Menu
              label={groupF === 'all' ? 'All groups' : groupF}
              value={[groupF]}
              single
              options={[{ id: 'all', label: 'All groups', count: allElements.length }, ...groups.map((g) => ({ id: g, label: g, count: allElements.filter((e) => e.group === g).length }))]}
              onToggle={(id) => setGroupF(id)}
            />
            <button
              type="button"
              onClick={() => setScenariosOnly((x) => !x)}
              className={cn(
                'inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold transition-colors',
                scenariosOnly ? 'border-foreground bg-foreground text-background' : 'border-border hover:bg-accent',
              )}
            >
              <IconPlayerPlay className="size-3.5" stroke={2} /> With scenarios
            </button>
            {filtersOn ? (
              <button type="button" onClick={clearFilters} className="ml-auto text-xs font-semibold text-muted-foreground hover:text-foreground">
                Clear
              </button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Menu
                label="Status"
                value={statusF}
                options={STATUSES.map((s) => ({ id: s, label: STATUS_LABEL[s], count: allChanges.filter((c) => c.status === s).length }))}
                onToggle={(id) => toggle(statusF, setStatusF, id)}
              />
              <Menu
                label="Area"
                value={areaF}
                options={areas.map((a) => ({ id: a, label: a, count: allChanges.filter((c) => c.area === a).length }))}
                onToggle={(id) => toggle(areaF, setAreaF, id)}
              />
              <Menu
                label={`Group: ${groupBy === 'none' ? 'none' : groupBy}`}
                value={[groupBy]}
                single
                options={(['week', 'area', 'status', 'none'] as const).map((g) => ({ id: g, label: g === 'none' ? 'No grouping' : `By ${g}` }))}
                onToggle={(id) => setGroupBy(id as GroupBy)}
              />
              {filtersOn ? (
                <button type="button" onClick={clearFilters} className="ml-auto text-xs font-semibold text-muted-foreground hover:text-foreground">
                  Clear
                </button>
              ) : null}
            </div>
            <Pipeline changes={allChanges} />
          </>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
        {section === 'elements' ? (
          elementGroups.length ? (
            elementGroups.map(([g, items]) => (
              <section key={g}>
                <h2 className="sticky top-0 z-10 flex items-center justify-between bg-background/95 px-3 pb-1.5 pt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground backdrop-blur">
                  {g} <span className="tabular-nums">{items.length}</span>
                </h2>
                <ul className="flex flex-col gap-0.5">{items.map(elementRow)}</ul>
              </section>
            ))
          ) : (
            <EmptyList version={v} kind="elements" filtered={filtersOn > 0} onClear={clearFilters} />
          )
        ) : changeGroups.length ? (
          changeGroups.map(([key, g]) => (
            <section key={key}>
              {g.label ? (
                <h2 className="sticky top-0 z-10 flex items-center justify-between bg-background/95 px-3 pb-1.5 pt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground backdrop-blur">
                  {g.label} <span className="tabular-nums">{g.items.length}</span>
                </h2>
              ) : (
                <div className="h-2" />
              )}
              <ul className="flex flex-col gap-0.5">{g.items.map(changeRow)}</ul>
            </section>
          ))
        ) : (
          <EmptyList version={v} kind="changes" filtered={filtersOn > 0} onClear={clearFilters} />
        )}
      </div>
    </section>
  )

  // ── Detail pane ──
  const detail = missing ? (
    <NotFound id={raw!} onBack={home} />
  ) : section === 'elements' && openElement ? (
    <ElementDetail el={openElement} onBack={raw ? home : undefined} go={go} />
  ) : (section === 'changes' || section === 'board') && openChange ? (
    <ChangeDetail change={openChange} onBack={raw ? home : undefined} go={go} order={order} />
  ) : (
    <div className="flex h-full items-center justify-center p-10 text-sm text-muted-foreground">Nothing to show here yet.</div>
  )

  return (
    <main data-name="demo-library" className="fixed inset-0 flex bg-background text-foreground">
      {sidebar}
      {section === 'board' ? (
        <>
          <section className={cn('min-w-0 flex-1 flex-col', raw ? 'hidden lg:flex' : 'flex')}>
            <div className="lg:hidden">{mobileTop}</div>
            <Board changes={changes} onOpen={go} openId={routeChange?.id} searchBox={searchBox} version={v} />
          </section>
          {routeChange || missing ? (
            <div className="fixed inset-0 z-30 flex justify-end">
              <button type="button" aria-label="Close" onClick={home} className="absolute inset-0 hidden bg-black/50 lg:block" />
              <div ref={detailRef} className="relative h-full w-full overflow-y-auto border-l border-border bg-background shadow-2xl lg:w-[min(1000px,85vw)]">
                {detail}
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <>
          {indexPane}
          <section ref={detailRef} className={cn('min-w-0 flex-1 overflow-y-auto', raw ? 'block' : 'hidden lg:block')}>
            {detail}
          </section>
        </>
      )}
    </main>
  )
}

function EmptyList({ version, kind, filtered, onClear }: { version: (typeof VERSIONS)[number]; kind: 'elements' | 'changes'; filtered: boolean; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <IconLayersSubtract className="size-8 text-muted-foreground" stroke={1.5} />
      <p className="text-sm font-semibold">{filtered ? 'Nothing matches' : `No ${kind} for ${version.label} yet`}</p>
      <p className="max-w-[260px] text-xs text-muted-foreground">
        {filtered
          ? 'Try another search or clear the filters.'
          : kind === 'elements'
            ? `${version.label} · ${version.name} isn’t broken into elements yet.`
            : `Changes made only in ${version.label} will show here.`}
      </p>
      {filtered ? (
        <button type="button" onClick={onClear} className="mt-1 text-xs font-semibold underline">
          Clear filters
        </button>
      ) : null}
    </div>
  )
}

function NotFound({ id, onBack }: { id: string; onBack: () => void }) {
  return (
    <div className="mx-auto max-w-[640px] px-6 py-16">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <IconArrowLeft className="size-4" stroke={2} /> Library
      </button>
      <h1 className="mt-6 text-2xl font-bold">Nothing called {id}</h1>
      <p className="mt-2 text-muted-foreground">Check the id, or search the library.</p>
    </div>
  )
}

// ─── Board ─────────────────────────────────────────────────────

function Board({
  changes,
  onOpen,
  openId,
  searchBox,
  version,
}: {
  changes: ChangeEntry[]
  onOpen: (id: string) => void
  openId?: string
  searchBox: ReactNode
  version: (typeof VERSIONS)[number]
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-4 md:px-6">
        <h1 className="hidden text-lg font-bold tracking-tight lg:block">
          Board <span className="font-normal text-muted-foreground">· {version.label}</span>
        </h1>
        <div className="w-full max-w-[360px] lg:ml-auto">{searchBox}</div>
      </div>
      <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto p-4 md:p-6">
        {STATUSES.map((s) => {
          const items = changes.filter((c) => c.status === s)
          return (
            <div key={s} className="flex w-[300px] shrink-0 flex-col rounded-2xl bg-card">
              <div className="flex items-center gap-2 px-4 pb-2 pt-3.5">
                <span className={cn('size-2 rounded-full', STATUS_DOT[s])} />
                <span className="text-sm font-bold">{STATUS_LABEL[s]}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{items.length}</span>
              </div>
              <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
                {items.length ? (
                  items.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onOpen(c.id)}
                      className={cn(
                        'flex flex-col gap-1.5 rounded-xl border bg-background p-3 text-left transition-colors hover:border-foreground/40',
                        openId === c.id ? 'border-foreground' : 'border-border',
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-muted-foreground">{c.id}</span>
                        <span className="ml-auto text-[11px] text-muted-foreground">{fmtDay(c.date)}</span>
                      </span>
                      <span className="text-sm font-semibold leading-5">{c.title}</span>
                      <span className="flex flex-wrap gap-1">
                        <Tag>
                          <AreaIcon area={c.area} className="size-3.5" /> {c.area}
                        </Tag>
                        {changeComponentCount(c.id) ? (
                          <Tag>
                            <IconComponents className="size-3.5" stroke={1.75} /> {changeComponentCount(c.id)}
                          </Tag>
                        ) : null}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">Nothing here</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Detail: shared bits ───────────────────────────────────────

export function DetailHeader({ onBack, crumbs, actions }: { onBack?: () => void; crumbs: ReactNode; actions: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background/90 px-3 backdrop-blur md:px-6">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to the list"
          className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:hidden"
        >
          <IconArrowLeft className="size-5" stroke={2} />
        </button>
      ) : null}
      <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">{crumbs}</div>
      <div className="ml-auto flex shrink-0 items-center gap-1.5">{actions}</div>
    </header>
  )
}

export function Block({ id, title, aside, children }: { id: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 pt-10">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function JumpNav({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="scrollbar-hide sticky top-14 z-10 -mx-4 mt-6 flex gap-1 overflow-x-auto border-b border-border bg-background/90 px-4 py-2 backdrop-blur md:-mx-8 md:px-8">
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} className="inline-flex h-8 shrink-0 items-center rounded-full px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
          {i.label}
        </a>
      ))}
    </nav>
  )
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0 px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-sm font-semibold">{value}</p>
    </div>
  )
}

const pageName = (href: string) => {
  const path = href.split('?')[0] ?? '/'
  if (path === '/') return 'Homepage'
  return path
    .split('/')
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).replace(/-/g, ' '))
    .join(' / ')
}

/** V5 links carry ?v=5 already; V1 elements open on V1 so the frame shows the live site. */
const withVersion = (href: string, version: SiteVersionId) =>
  /[?&]v=/.test(href) ? href : `${href}${href.includes('?') ? '&' : '?'}v=${version.replace('v', '')}`

// ─── Detail: change ────────────────────────────────────────────

function ChangeDetail({ change, onBack, go, order }: { change: ChangeEntry; onBack?: () => void; go: (id: string) => void; order: string[] }) {
  const n = changeComponentCount(change.id)
  const sc = changeScenarioCount(change.id)
  const i = order.indexOf(change.id)
  const prev = i > 0 ? order[i - 1] : undefined
  const next = i >= 0 && i < order.length - 1 ? order[i + 1] : undefined
  const jump = [
    ...(n ? [{ id: 'components', label: `Components · ${n}` }] : []),
    ...(change.links.length ? [{ id: 'live', label: 'Live demo' }] : []),
    { id: 'delta', label: 'What changed' },
    { id: 'why', label: 'Why & user cases' },
    ...(change.states?.length ? [{ id: 'states', label: 'Edge cases' }] : []),
    { id: 'eng', label: 'Engineering' },
  ]
  return (
    <article data-name="library-change">
      <DetailHeader
        onBack={onBack}
        crumbs={
          <>
            <AreaIcon area={change.area} />
            <span className="hidden truncate sm:inline">{change.area}</span>
            <span className="hidden sm:inline">/</span>
            <span className="font-mono font-semibold text-foreground">{change.id}</span>
          </>
        }
        actions={
          <>
            <button
              type="button"
              disabled={!prev}
              onClick={() => prev && go(prev)}
              aria-label="Previous (k)"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-accent disabled:opacity-35"
            >
              <IconChevronUp className="size-4" stroke={2.25} />
            </button>
            <button
              type="button"
              disabled={!next}
              onClick={() => next && go(next)}
              aria-label="Next (j)"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-accent disabled:opacity-35"
            >
              <IconChevronDown className="size-4" stroke={2.25} />
            </button>
            <CopyLink />
          </>
        }
      />
      <div className="mx-auto max-w-[1100px] px-4 pb-16 pt-6 md:px-8 md:pt-8">
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip status={change.status} />
          <Tag>{VERSION_LABEL[change.version]}</Tag>
          <Tag>{fmtDay(change.date, true)}</Tag>
        </div>
        <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight md:text-[34px]">{change.title}</h1>
        <p className="mt-2 max-w-[760px] text-base leading-7 text-muted-foreground">{change.summary}</p>

        <div className="mt-6 grid grid-cols-2 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-4 [&>*:nth-child(3)]:border-l-0 sm:[&>*:nth-child(3)]:border-l">
          <Stat label="Components" value={n || '—'} />
          <Stat label="Scenarios" value={sc || '—'} />
          <Stat label="Files" value={change.files?.length ?? '—'} />
          <Stat label="Commits" value={change.commits?.length ? change.commits.join(' · ') : 'Not committed'} />
        </div>

        <JumpNav items={jump} />

        {n ? (
          <Block id="components" title="Components">
            <ChangeComponents id={change.id} onOpenElement={go} />
          </Block>
        ) : null}

        {change.links.length ? (
          <Block id="live" title={n ? 'Live in the demo' : 'See it live'} aside={<span className="text-xs text-muted-foreground">Runs here, no new tab</span>}>
            <DemoFrame links={change.links} />
          </Block>
        ) : null}

        <Block id="delta" title="What changed">
          <ol className="flex flex-col gap-3">
            {change.delta.map((d, k) => (
              <li key={k} className="grid items-stretch gap-2 md:grid-cols-[1fr_auto_1fr]">
                <div className="rounded-2xl border border-border bg-card px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Before</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{d.before}</p>
                </div>
                <span className="hidden items-center text-muted-foreground md:flex">
                  <IconArrowRight className="size-4" stroke={2} />
                </span>
                <div className="rounded-2xl border border-[color-mix(in_srgb,var(--success)_40%,var(--border))] bg-card px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-success">After</p>
                  <p className="mt-1 text-sm leading-6 text-foreground">{d.after}</p>
                </div>
              </li>
            ))}
          </ol>
        </Block>

        <section id="why" className="scroll-mt-28 grid gap-8 pt-10 xl:grid-cols-2">
          <div>
            <h2 className="mb-3 text-lg font-bold tracking-tight">Why</h2>
            <p className="text-base leading-7">{change.why}</p>
          </div>
          <div>
            <h2 className="mb-3 text-lg font-bold tracking-tight">User cases</h2>
            <ul className="flex flex-col gap-2">
              {change.userCases.map((u) => (
                <li key={u} className="rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-6">
                  {u}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {change.states?.length ? (
          <Block id="states" title="States and edge cases">
            <ul className="grid gap-2 md:grid-cols-2">
              {change.states.map((s) => (
                <li key={s} className="flex gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-6">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-muted-foreground" />
                  {s}
                </li>
              ))}
            </ul>
          </Block>
        ) : null}

        <Block id="eng" title="For engineering">
          <dl className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card text-sm">
            {change.files?.length ? (
              <div className="grid gap-1 px-4 py-3 md:grid-cols-[140px_1fr]">
                <dt className="text-muted-foreground">Files</dt>
                <dd className="flex flex-col gap-1 font-mono text-xs leading-5">
                  {change.files.map((f) => (
                    <span key={f} className="break-all">
                      {f}
                    </span>
                  ))}
                </dd>
              </div>
            ) : null}
            <div className="grid gap-1 px-4 py-3 md:grid-cols-[140px_1fr]">
              <dt className="text-muted-foreground">Commits</dt>
              <dd className="flex flex-wrap gap-1.5 font-mono text-xs">
                {change.commits?.length ? (
                  change.commits.map((c) => (
                    <span key={c} className="rounded-md bg-secondary px-2 py-1">
                      {c}
                    </span>
                  ))
                ) : (
                  <span className="font-sans text-muted-foreground">Not committed yet</span>
                )}
              </dd>
            </div>
            {change.related?.length ? (
              <div className="grid gap-1 px-4 py-3 md:grid-cols-[140px_1fr]">
                <dt className="text-muted-foreground">Related</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {change.related.map((r) => (
                    <button key={r} type="button" onClick={() => go(r)} className="rounded-md bg-secondary px-2 py-1 font-mono text-xs font-semibold hover:bg-accent">
                      {r}
                    </button>
                  ))}
                </dd>
              </div>
            ) : null}
            <div className="grid gap-1 px-4 py-3 md:grid-cols-[140px_1fr]">
              <dt className="text-muted-foreground">Version</dt>
              <dd>{change.version === 'v5' ? 'V5 only — demo links carry ?v=5' : 'All site versions'}</dd>
            </div>
            <div className="grid gap-1 px-4 py-3 md:grid-cols-[140px_1fr]">
              <dt className="text-muted-foreground">Demo links</dt>
              <dd className="flex flex-wrap gap-x-3 gap-y-1">
                {change.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold hover:underline">
                    {l.label} <IconArrowUpRight className="size-3.5" stroke={2} />
                  </a>
                ))}
              </dd>
            </div>
          </dl>
        </Block>
      </div>
    </article>
  )
}

// ─── Detail: element ───────────────────────────────────────────

function ElementDetail({ el, onBack, go }: { el: LibElement; onBack?: () => void; go: (id: string) => void }) {
  const history = el.changes.map((id) => changeById(id)).filter((c): c is ChangeEntry => !!c).reverse()
  const version = VERSIONS.find((x) => x.id === el.version)
  return (
    <article data-name="library-element">
      <DetailHeader
        onBack={onBack}
        crumbs={
          <>
            <VersionMark id={el.version} />
            <span className="truncate">{el.group}</span>
          </>
        }
        actions={<CopyLink />}
      />
      <div className="mx-auto max-w-[1100px] px-4 pb-16 pt-6 md:px-8 md:pt-8">
        <div className="flex flex-wrap items-center gap-2">
          <Tag>
            {version?.label} · {version?.name}
          </Tag>
          <Tag>{el.group}</Tag>
          {el.preview.overlay ? <Tag>Opens over the page</Tag> : null}
          {history.length ? <Tag>{history.length} change{history.length === 1 ? '' : 's'}</Tag> : null}
        </div>
        <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight md:text-[34px]">{el.preview.name}</h1>
        {el.preview.note ? <p className="mt-2 max-w-[760px] text-base leading-7 text-muted-foreground">{el.preview.note}</p> : null}

        <div className="pt-8">
          <ComponentBlock key={el.id} preview={{ ...el.preview, kind: undefined, note: '' }} />
        </div>

        {el.demoHref ? (
          <Block id="live" title="On the site" aside={<span className="text-xs text-muted-foreground">Runs here, no new tab</span>}>
            <DemoFrame links={[{ label: pageName(el.demoHref), href: withVersion(el.demoHref, el.version) }]} />
          </Block>
        ) : null}

        {history.length ? (
          <Block id="history" title="History">
            <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {history.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => go(c.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent">
                    <span className={cn('size-2 shrink-0 rounded-full', STATUS_DOT[c.status])} />
                    <span className="font-mono text-xs font-semibold text-muted-foreground">{c.id}</span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{c.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{fmtDay(c.date)}</span>
                    <IconArrowRight className="size-4 shrink-0 text-muted-foreground" stroke={2} />
                  </button>
                </li>
              ))}
            </ol>
          </Block>
        ) : null}
      </div>
    </article>
  )
}

/* For other modules that list counts (kept small on purpose). */
export const LIBRARY_COUNTS = { elements: ELEMENTS.length, changes: CHANGES.length }

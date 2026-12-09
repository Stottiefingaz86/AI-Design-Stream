'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  IconAlertTriangle,
  IconArrowUpRight,
  IconBallFootball,
  IconBook2,
  IconBulb,
  IconCards,
  IconChevronDown,
  IconChevronUp,
  IconCircleCheck,
  IconCircleDashed,
  IconCrown,
  IconGift,
  IconHome,
  IconLayoutList,
  IconListDetails,
  IconMenu2,
  IconMessageCircle,
  IconPlayCard,
  IconRoute,
  IconSearch,
  IconUser,
  IconUserPlus,
  IconWallet,
  IconX,
} from '@tabler/icons-react'
import { Block, CopyLink, DetailHeader, Menu, SideItem, SideLabel, Stat, Tag } from '@/components/lumen/changelog/changelog-pages'
import { DemoFrame } from '@/components/lumen/changelog/demo-frame'
import { changeById } from '@/lib/changelog/entries'
import { journeyById } from '@/lib/journeys/journeys'
import { SITE_VERSIONS } from '@/lib/lumen/site-versions-list'
import {
  SECTIONS,
  STORIES,
  STORY_STATUS_LABEL,
  sectionById,
  storyById,
  type StorySection,
  type StoryStatus,
  type UserStory,
} from '@/lib/user-stories/stories'
import { cn } from '@/lib/utils'

/**
 * User stories (DS-0031) — what players need from every section of the site, built like the changelog:
 * sections on the left, the list in the middle, the open story on the right; every view has a URL.
 *   /user-stories/all · /user-stories/casino · /user-stories/casino/US-0025
 * It opens on V1 (the live site). Later versions sit behind the version tabs, never mixed into the V1 list:
 *   /user-stories/all?ver=v5 · a story link opens the version the story belongs to.
 */

type SectionKey = StorySection | 'all'
export type StoryVersion = UserStory['version']
const isVersion = (v: string | null): v is StoryVersion => SITE_VERSIONS.some((x) => x.id === v)

export const STORY_STATUSES: StoryStatus[] = ['live', 'gap', 'idea']
const STATUS_DOT: Record<StoryStatus, string> = {
  live: 'bg-success',
  gap: 'bg-warning',
  idea: 'border border-muted-foreground bg-transparent',
}
const STATUS_TEXT: Record<StoryStatus, string> = { live: 'text-success', gap: 'text-warning', idea: 'text-muted-foreground' }

const SECTION_ICON: Record<StorySection, typeof IconHome> = {
  homepage: IconHome,
  join: IconUserPlus,
  cashier: IconWallet,
  casino: IconCards,
  sports: IconBallFootball,
  rewards: IconCrown,
  promotions: IconGift,
  poker: IconPlayCard,
  account: IconUser,
  messages: IconMessageCircle,
  navigation: IconMenu2,
}
export function SectionIcon({ section, className }: { section: StorySection; className?: string }) {
  const I = SECTION_ICON[section] ?? IconLayoutList
  return <I className={cn('size-4 shrink-0', className)} stroke={1.75} aria-hidden />
}

function StatusChip({ status }: { status: StoryStatus }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold', STATUS_TEXT[status])}>
      <span className={cn('size-2 rounded-full', STATUS_DOT[status])} />
      {STORY_STATUS_LABEL[status]}
    </span>
  )
}

const storyUrl = (section: SectionKey, id?: string | null, ver: StoryVersion = 'v1') =>
  `/user-stories/${section}${id ? `/${id}` : ''}${ver !== 'v1' ? `?ver=${ver}` : ''}`
const sentence = (s: UserStory) => `As a ${s.as}, I want ${s.want}, so that ${s.soThat}.`

/** The filter the page uses: version, section, statuses, and a search over id, title, story, page and criteria. */
export function filterStories(
  stories: UserStory[],
  { version, section = 'all', statuses = [], q = '' }: { version?: StoryVersion; section?: SectionKey; statuses?: string[]; q?: string },
) {
  const needle = q.trim().toLowerCase()
  return stories
    .filter((s) => !version || s.version === version)
    .filter((s) => section === 'all' || s.section === section)
    .filter((s) => !statuses.length || statuses.includes(s.status))
    .filter((s) => !needle || `${s.id} ${s.title} ${sentence(s)} ${s.page} ${s.criteria.join(' ')}`.toLowerCase().includes(needle))
}

/** Grouped list of stories: by section when showing all, by page inside one section. */
export function StoryListView({
  stories,
  bySection,
  openId,
  onOpen,
}: {
  stories: UserStory[]
  bySection: boolean
  openId?: string
  onOpen: (id: string) => void
}) {
  const groups = useMemo(() => {
    const map = new Map<string, { label: string; section?: StorySection; items: UserStory[] }>()
    for (const s of stories) {
      const key = bySection ? s.section : s.page
      const entry = map.get(key) ?? { label: bySection ? (sectionById(s.section)?.label ?? s.section) : s.page, section: bySection ? s.section : undefined, items: [] }
      entry.items.push(s)
      map.set(key, entry)
    }
    return [...map.entries()]
  }, [stories, bySection])

  if (!stories.length) return null
  return (
    <>
      {groups.map(([key, g]) => (
        <section key={key} data-name="story-group">
          <h2 className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-background/95 px-3 pb-1.5 pt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground backdrop-blur">
            <span className="flex min-w-0 items-center gap-1.5 truncate">
              {g.section ? <SectionIcon section={g.section} className="size-3.5" /> : null}
              {g.label}
            </span>
            <span className="tabular-nums">{g.items.length}</span>
          </h2>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((s) => {
              const on = s.id === openId
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    data-name="story-row"
                    data-story-id={s.id}
                    data-section={s.section}
                    data-version={s.version}
                    onClick={() => onOpen(s.id)}
                    className={cn('relative flex w-full gap-3 rounded-xl px-3 py-3 text-left transition-colors', on ? 'bg-accent' : 'hover:bg-accent/60')}
                  >
                    {on ? <span className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-foreground" /> : null}
                    <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', STATUS_DOT[s.status])} title={STORY_STATUS_LABEL[s.status]} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">{s.id}</span>
                        <span className={cn('ml-auto shrink-0 text-[11px] font-semibold', STATUS_TEXT[s.status])}>{STORY_STATUS_LABEL[s.status]}</span>
                      </span>
                      <span className="mt-0.5 block text-[15px] font-semibold leading-5 text-foreground">{s.title}</span>
                      <span className="mt-1 line-clamp-2 text-xs leading-[18px] text-muted-foreground">{sentence(s)}</span>
                      <span className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Tag>{s.page}</Tag>
                        {s.journeys?.length ? (
                          <Tag>
                            <IconRoute className="size-3.5" stroke={1.75} /> {s.journeys.length}
                          </Tag>
                        ) : null}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}

/** Status mix for the section — how much of it is live, broken or still an idea. */
function StatusBar({ stories }: { stories: UserStory[] }) {
  if (!stories.length) return null
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex h-1.5 overflow-hidden rounded-full bg-secondary">
        {STORY_STATUSES.map((st) => {
          const n = stories.filter((s) => s.status === st).length
          return n ? <span key={st} className={cn('h-full', st === 'idea' ? 'bg-muted-foreground/50' : STATUS_DOT[st])} style={{ width: `${(n / stories.length) * 100}%` }} /> : null
        })}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {STORY_STATUSES.map((st) => {
          const n = stories.filter((s) => s.status === st).length
          return n ? (
            <span key={st} className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <span className={cn('size-1.5 rounded-full', STATUS_DOT[st])} />
              {STORY_STATUS_LABEL[st]} <span className="font-semibold tabular-nums text-foreground">{n}</span>
            </span>
          ) : null
        })}
      </div>
    </div>
  )
}

export function UserStoriesApp() {
  const params = useParams<{ section?: string; story?: string }>()
  const router = useRouter()
  const p1 = params?.section ? decodeURIComponent(String(params.section)) : null
  const p2 = params?.story ? decodeURIComponent(String(params.story)) : null
  const urlSection: SectionKey | null = p1 === 'all' ? 'all' : p1 && sectionById(p1) ? (p1 as StorySection) : null
  /* The story: /user-stories/casino/US-0025, or a short /user-stories/US-0025 link. */
  const raw = urlSection ? p2 : p1
  const routeStory = raw ? storyById(raw) : undefined
  const missing = !!raw && !routeStory

  const section: SectionKey = urlSection ?? routeStory?.section ?? 'all'
  /* Version: the open story decides; otherwise ?ver= (read in an effect, so nothing suspends); otherwise V1. */
  const [verQ, setVerQ] = useState<StoryVersion | null>(null)
  useEffect(() => {
    const read = () => {
      const v = new URLSearchParams(window.location.search).get('ver')
      setVerQ(isVersion(v) ? v : null)
    }
    read()
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [p1, p2])
  const ver: StoryVersion = routeStory?.version ?? verQ ?? 'v1'
  const verInfo = SITE_VERSIONS.find((v) => v.id === ver)!
  const [q, setQ] = useState('')
  const [statusF, setStatusF] = useState<string[]>([])
  const searchRef = useRef<HTMLInputElement>(null)
  const detailRef = useRef<HTMLDivElement>(null)

  /* /user-stories, or a short story link, is rewritten to the full URL. */
  useEffect(() => {
    if (urlSection || missing) return
    router.replace(storyUrl(routeStory?.section ?? 'all', routeStory?.id, routeStory?.version ?? ver), { scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p1, p2])
  useEffect(() => {
    detailRef.current?.scrollTo({ top: 0 })
  }, [raw])

  const go = (id: string) => router.push(storyUrl(section, id, ver), { scroll: false })
  const home = () => router.push(storyUrl(section, null, ver), { scroll: false })
  const pickSection = (s: SectionKey) => {
    setQ('')
    router.push(storyUrl(s, null, ver), { scroll: false })
  }
  /* Switching version keeps the section when it has stories there; otherwise shows all of that version. */
  const pickVersion = (v: StoryVersion) => {
    if (v === ver && !raw) return
    setQ('')
    setStatusF([])
    setVerQ(v)
    const keep = section !== 'all' && STORIES.some((s) => s.version === v && s.section === section)
    router.push(storyUrl(keep ? section : 'all', null, v), { scroll: false })
  }

  const inVersion = useMemo(() => filterStories(STORIES, { version: ver }), [ver])
  const countIn = (id: StorySection) => inVersion.filter((x) => x.section === id).length
  /* Sections with no stories in this version are hidden, unless it's the one open. */
  const shownSections = SECTIONS.filter((s) => s.id === section || countIn(s.id) > 0)
  const inSection = useMemo(() => filterStories(STORIES, { version: ver, section }), [ver, section])
  const stories = useMemo(() => filterStories(STORIES, { version: ver, section, statuses: statusF, q }), [ver, section, statusF, q])
  const open = routeStory ?? (!raw ? stories[0] : undefined)
  const order = stories.map((s) => s.id)

  /* Keyboard: / search · j k (or ↓ ↑) next and previous · Esc back. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea, [contenteditable="true"]')
      if (e.key === '/' && !typing) {
        e.preventDefault()
        searchRef.current?.focus()
        return
      }
      if (typing || e.metaKey || e.ctrlKey) return
      if (e.key === 'j' || e.key === 'k') {
        const i = open ? order.indexOf(open.id) : -1
        const next = order[Math.max(0, Math.min(order.length - 1, i + (e.key === 'j' ? 1 : -1)))]
        if (next && next !== open?.id) {
          e.preventDefault()
          go(next)
        }
      }
      if (e.key === 'Escape' && raw) home()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const sec = section === 'all' ? null : sectionById(section)
  const filtersOn = statusF.length + (q ? 1 : 0)
  const toggleStatus = (id: string) => setStatusF((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))

  // ── Sidebar (desktop) ──
  const sidebar = (
    <aside className="hidden w-[256px] shrink-0 flex-col border-r border-border lg:flex">
      <div className="flex items-center gap-3 px-4 pb-2 pt-5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-foreground font-mono text-[13px] font-bold text-background">US</span>
        <div className="min-w-0">
          <p className="text-sm font-bold leading-5">User stories</p>
          <p className="text-xs text-muted-foreground">What players need, section by section</p>
        </div>
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        <SideLabel>Sections</SideLabel>
        <SideItem active={section === 'all'} onClick={() => pickSection('all')} icon={<IconLayoutList className="size-4" stroke={1.75} />} label="All sections" count={inVersion.length} />
        {shownSections.map((s) => (
          <SideItem key={s.id} active={section === s.id} onClick={() => pickSection(s.id)} icon={<SectionIcon section={s.id} />} label={s.label} count={countIn(s.id)} />
        ))}
        <SideLabel>Status</SideLabel>
        {STORY_STATUSES.map((st) => (
          <SideItem
            key={st}
            active={statusF.includes(st)}
            onClick={() => toggleStatus(st)}
            icon={<span className={cn('mx-1 size-2 rounded-full', STATUS_DOT[st])} />}
            label={STORY_STATUS_LABEL[st]}
            count={inSection.filter((x) => x.status === st).length}
          />
        ))}
        <SideLabel>Also in the library</SideLabel>
        <SideItem onClick={() => router.push('/changelog')} icon={<IconListDetails className="size-4" stroke={1.75} />} label="Changelog" />
        <SideItem onClick={() => router.push('/journeys')} icon={<IconRoute className="size-4" stroke={1.75} />} label="Journey maps" />
      </nav>
      <p className="border-t border-border px-4 py-3 text-[11px] leading-4 text-muted-foreground">
        Every story has a US id. Press <kbd className="rounded border border-border px-1 font-mono">/</kbd> to search,{' '}
        <kbd className="rounded border border-border px-1 font-mono">j</kbd> <kbd className="rounded border border-border px-1 font-mono">k</kbd> to move.
      </p>
    </aside>
  )

  /* Version tabs — V1 is the live site and the default; the others are proposals. */
  const versionTabs = (
    <div className="flex flex-col gap-1.5">
      <div role="tablist" aria-label="Site version" data-name="story-versions" className="grid grid-cols-4 gap-1 rounded-xl border border-border bg-card p-1">
        {SITE_VERSIONS.map((v) => {
          const on = v.id === ver
          const n = STORIES.filter((s) => s.version === v.id).length
          return (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={on}
              data-version={v.id}
              title={`${v.label} · ${v.name}`}
              onClick={() => pickVersion(v.id)}
              className={cn(
                'inline-flex h-8 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors',
                on ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
              )}
            >
              {v.label}
              <span className={cn('text-[11px] tabular-nums', on ? 'text-background/70' : 'text-muted-foreground')}>{n}</span>
            </button>
          )
        })}
      </div>
      <p className="text-[11px] leading-4 text-muted-foreground">
        {ver === 'v1' ? (
          <>
            <span className="font-semibold text-foreground">V1 · {verInfo.name}.</span> What the live site does, and where it falls short.
          </>
        ) : (
          <>
            <span className="font-semibold text-foreground">
              {verInfo.label} · {verInfo.name}.
            </span>{' '}
            {verInfo.description}. Proposed, not on the live site.
          </>
        )}
      </p>
    </div>
  )

  const searchBox = (
    <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 focus-within:border-foreground">
      <IconSearch className="size-4 shrink-0 text-muted-foreground" stroke={1.75} aria-hidden />
      <input
        ref={searchRef}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={sec ? `Search ${sec.label} stories` : 'Search id, story, page, criteria'}
        aria-label="Search stories"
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
        <span className="flex size-8 items-center justify-center rounded-lg bg-foreground font-mono text-xs font-bold text-background">US</span>
        <p className="text-base font-bold">User stories</p>
      </div>
      <div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4">
        {[{ id: 'all' as SectionKey, label: 'All' }, ...shownSections.map((s) => ({ id: s.id as SectionKey, label: s.label }))].map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => pickSection(x.id)}
            className={cn(
              'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold',
              x.id === section ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground',
            )}
          >
            {x.id !== 'all' ? <SectionIcon section={x.id as StorySection} className="size-3.5" /> : null}
            {x.label}
          </button>
        ))}
      </div>
    </div>
  )

  const indexPane = (
    <section className={cn('min-h-0 w-full flex-col border-r border-border lg:w-[380px] xl:w-[420px]', raw ? 'hidden lg:flex' : 'flex')}>
      {mobileTop}
      <div className="flex flex-col gap-3 border-b border-border px-4 pb-3 pt-4">
        {versionTabs}
        <div className="hidden items-baseline justify-between gap-3 lg:flex">
          <h1 className="text-lg font-bold tracking-tight">{sec ? sec.label : 'All sections'}</h1>
          <span className="truncate text-xs text-muted-foreground">{sec ? sec.blurb : `${SECTIONS.length} sections`}</span>
        </div>
        {searchBox}
        <div className="flex flex-wrap items-center gap-2">
          <Menu
            label="Section"
            value={[section]}
            single
            options={[{ id: 'all', label: 'All sections', count: inVersion.length }, ...shownSections.map((s) => ({ id: s.id, label: s.label, count: countIn(s.id) }))]}
            onToggle={(id) => pickSection(id as SectionKey)}
          />
          <Menu
            label="Status"
            value={statusF}
            options={STORY_STATUSES.map((st) => ({ id: st, label: STORY_STATUS_LABEL[st], count: inSection.filter((x) => x.status === st).length }))}
            onToggle={toggleStatus}
          />
          {filtersOn ? (
            <button
              type="button"
              onClick={() => {
                setStatusF([])
                setQ('')
              }}
              className="ml-auto text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          ) : null}
        </div>
        <StatusBar stories={inSection} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
        {stories.length ? (
          <StoryListView stories={stories} bySection={section === 'all'} openId={open?.id} onOpen={go} />
        ) : !inSection.length ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="text-sm font-semibold">
              No {verInfo.label} stories in {sec?.label ?? 'this section'}
            </p>
            <p className="text-xs text-muted-foreground">{verInfo.label} doesn’t change this part of the site.</p>
            <button
              type="button"
              onClick={() => pickSection('all')}
              className="inline-flex h-8 items-center rounded-full border border-border px-3 text-xs font-semibold hover:bg-accent"
            >
              See all {verInfo.label} stories
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="text-sm font-semibold">No stories match</p>
            <p className="text-xs text-muted-foreground">Try another word or clear the filters.</p>
            <button
              type="button"
              onClick={() => {
                setStatusF([])
                setQ('')
              }}
              className="inline-flex h-8 items-center rounded-full border border-border px-3 text-xs font-semibold hover:bg-accent"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  )

  const detail = missing ? (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-10 text-center">
      <p className="font-mono text-sm font-semibold">{raw}</p>
      <p className="text-sm text-muted-foreground">There’s no story with this id.</p>
      <button type="button" onClick={home} className="inline-flex h-9 items-center rounded-full border border-border px-4 text-sm font-semibold hover:bg-accent">
        Back to the list
      </button>
    </div>
  ) : open ? (
    <StoryDetail story={open} onBack={raw ? home : undefined} go={go} order={order} />
  ) : (
    <div className="flex h-full items-center justify-center p-10 text-sm text-muted-foreground">Nothing to show here yet.</div>
  )

  return (
    <main data-name="user-stories" className="fixed inset-0 flex bg-background text-foreground">
      {sidebar}
      {indexPane}
      <section ref={detailRef} className={cn('min-w-0 flex-1 overflow-y-auto', raw ? 'block' : 'hidden lg:block')}>
        {detail}
      </section>
    </main>
  )
}

// ─── Detail ────────────────────────────────────────────────────

function StoryDetail({ story: s, onBack, go, order }: { story: UserStory; onBack?: () => void; go: (id: string) => void; order: string[] }) {
  const sec = sectionById(s.section)
  const i = order.indexOf(s.id)
  const prev = i > 0 ? order[i - 1] : undefined
  const next = i >= 0 && i < order.length - 1 ? order[i + 1] : undefined
  const journeys = (s.journeys ?? []).map((j) => ({ ...j, journey: journeyById(j.id) })).filter((j) => j.journey)
  const changes = (s.changes ?? []).map((id) => changeById(id)).filter(Boolean)
  const done = s.status === 'live'
  return (
    <article data-name="user-story">
      <DetailHeader
        onBack={onBack}
        crumbs={
          <>
            <SectionIcon section={s.section} />
            <span className="hidden truncate sm:inline">{sec?.label}</span>
            <span className="hidden sm:inline">/</span>
            <span className="font-mono font-semibold text-foreground">{s.id}</span>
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
          <StatusChip status={s.status} />
          <Tag>{s.page}</Tag>
          {s.version !== 'v1' ? <Tag>{s.version.toUpperCase()}</Tag> : null}
          {s.brd ? <Tag>{s.brd}</Tag> : null}
        </div>
        <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight md:text-[34px]">{s.title}</h1>

        <p data-name="story-sentence" className="mt-5 max-w-[820px] rounded-2xl border border-border bg-card px-5 py-4 text-lg leading-8 text-muted-foreground">
          As a <span className="font-semibold text-foreground">{s.as}</span>, I want <span className="font-semibold text-foreground">{s.want}</span>, so that{' '}
          <span className="font-semibold text-foreground">{s.soThat}</span>.
        </p>

        {s.status === 'gap' && s.today ? (
          <div className="mt-4 flex max-w-[820px] gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--warning)_45%,var(--border))] bg-card px-5 py-4">
            <IconAlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" stroke={1.75} aria-hidden />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-warning">Today</p>
              <p className="mt-1 text-sm leading-6">{s.today}</p>
            </div>
          </div>
        ) : null}
        {s.status === 'idea' ? (
          <div className="mt-4 flex max-w-[820px] gap-3 rounded-2xl border border-border bg-card px-5 py-4">
            <IconBulb className="mt-0.5 size-5 shrink-0 text-muted-foreground" stroke={1.75} aria-hidden />
            <p className="text-sm leading-6 text-muted-foreground">
              Proposed in {s.version.toUpperCase()}; not on the live site. The demo link opens that version.
            </p>
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-2 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-4 [&>*:nth-child(3)]:border-l-0 sm:[&>*:nth-child(3)]:border-l">
          <Stat label="Section" value={sec?.label ?? s.section} />
          <Stat label="Page" value={s.page} />
          <Stat label="Criteria" value={s.criteria.length} />
          <Stat label="Journeys" value={journeys.length || '—'} />
        </div>

        <Block id="criteria" title="Acceptance criteria" aside={<span className="text-xs text-muted-foreground">{done ? 'What the site does today' : 'What it should do'}</span>}>
          <ol className="flex flex-col gap-2">
            {s.criteria.map((c, k) => (
              <li key={k} className="flex gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-6">
                {done ? (
                  <IconCircleCheck className="mt-0.5 size-5 shrink-0 text-success" stroke={1.75} aria-hidden />
                ) : (
                  <IconCircleDashed className="mt-0.5 size-5 shrink-0 text-muted-foreground" stroke={1.75} aria-hidden />
                )}
                <span>{c}</span>
              </li>
            ))}
          </ol>
        </Block>

        <Block id="live" title="See it live" aside={<span className="text-xs text-muted-foreground">Runs here, no new tab</span>}>
          <DemoFrame links={[{ label: s.page, href: s.href }]} />
        </Block>

        {journeys.length || changes.length ? (
          <Block id="related" title="Related">
            <div className="grid gap-3 md:grid-cols-2">
              {journeys.map(({ id, step, journey }) => (
                <a
                  key={`${id}-${step ?? 0}`}
                  href={`/journeys/${id}${step ? `/${step}` : ''}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 transition-colors hover:bg-accent"
                >
                  <IconRoute className="size-5 shrink-0 text-muted-foreground" stroke={1.75} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Journey{step ? ` · step ${step}` : ''}</span>
                    <span className="block truncate text-sm font-semibold">
                      {journey!.title}
                      {step && journey!.steps[step - 1] ? ` · ${journey!.steps[step - 1]!.title}` : ''}
                    </span>
                  </span>
                  <IconArrowUpRight className="size-4 shrink-0 text-muted-foreground" stroke={2} />
                </a>
              ))}
              {changes.map((c) => (
                <a key={c!.id} href={`/changelog/${c!.id}`} className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 transition-colors hover:bg-accent">
                  <IconListDetails className="size-5 shrink-0 text-muted-foreground" stroke={1.75} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[11px] font-bold text-muted-foreground">{c!.id}</span>
                    <span className="block truncate text-sm font-semibold">{c!.title}</span>
                  </span>
                  <IconArrowUpRight className="size-4 shrink-0 text-muted-foreground" stroke={2} />
                </a>
              ))}
            </div>
          </Block>
        ) : null}

        <p className="mt-10 flex items-center gap-2 text-xs text-muted-foreground">
          <IconBook2 className="size-4" stroke={1.75} aria-hidden />
          Written from what the demo does (its code and the journey maps). When a BRD covers this story, its id goes on it.
        </p>
      </div>
    </article>
  )
}

/** For the changelog component preview: a story's detail on its own. */
export function StoryDetailPreview({ id }: { id: string }) {
  const s = storyById(id)
  return s ? <StoryDetail story={s} go={() => {}} order={[s.id]} /> : null
}

export const USER_STORY_COUNT = STORIES.length
export const V1_STORY_COUNT = STORIES.filter((s) => s.version === 'v1').length

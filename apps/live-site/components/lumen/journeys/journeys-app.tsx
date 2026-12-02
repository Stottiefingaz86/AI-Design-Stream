'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import {
  IconAlertTriangle,
  IconAppWindow,
  IconBell,
  IconBrandIntercom,
  IconDeviceMobileMessage,
  IconMail,
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconClock,
  IconFlag,
  IconInbox,
  IconLink,
  IconListDetails,
  IconMessage2,
  IconRefresh,
  IconRoute,
} from '@tabler/icons-react'
import { FIRST_WEEK, JOURNEYS, STAGES, journeyById, journeyStats, type Journey } from '@/lib/journeys/journeys'
import type { FeedbackNote, FeedbackStatus } from '@/lib/journeys/feedback-store'
import { SITE_VERSIONS, type SiteVersionId } from '@/lib/lumen/site-versions-list'
import { cn } from '@/lib/utils'
import { PHONE_SLOT, PhonePool } from './phone-pool'
import { CHANNEL_LABEL, commsCount, commsFor, type CommsChannel, type JourneyComms } from '@/lib/journeys/comms'

/**
 * Journey maps (/journeys) — on their own, apart from the changelog.
 * Home: every journey in its stage. A journey: the real demo in a phone, driven to each step, beside the
 * steps — what the player does, what happens, the fields, what to watch, and feedback for the agent.
 */

const LABEL = 'text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground'
const versionsWithJourneys = SITE_VERSIONS.filter((v) => JOURNEYS.some((j) => j.version === v.id))

// ─── Feedback: kept as knowledge, researched, then accepted or declined ───

const FEEDBACK_LOCAL = 'journeys:feedback-local'
export type JourneyFeedback = FeedbackNote
type FeedbackKind = FeedbackNote['kind']
const KIND_LABEL: Record<FeedbackKind, string> = { issue: 'Issue', idea: 'Idea', good: 'Good' }
const KIND_TONE: Record<FeedbackKind, string> = { issue: 'text-destructive', idea: 'text-warning', good: 'text-success' }

/** What each status means, in Chris’s words. */
const STATUS: Record<FeedbackStatus, { label: string; tone: string; hint: string }> = {
  new: { label: 'With the agent', tone: 'bg-secondary text-muted-foreground', hint: 'Kept. The agent researches it and writes a suggestion — nothing changes on the site yet.' },
  suggested: { label: 'Suggestion ready', tone: 'bg-warning text-background', hint: 'Accept to have it built as a changelog entry, or decline.' },
  accepted: { label: 'Accepted · to build', tone: 'bg-success text-background', hint: 'The agent builds it next, with its own DS entry.' },
  declined: { label: 'Declined', tone: 'bg-secondary text-muted-foreground', hint: 'Kept as knowledge, not built.' },
  done: { label: 'Done', tone: 'bg-secondary text-success', hint: '' },
}

function readLocal(): JourneyFeedback[] {
  try {
    return (JSON.parse(localStorage.getItem(FEEDBACK_LOCAL) ?? '[]') as JourneyFeedback[]).map((n) => ({
      ...n,
      status: (n.status as string) === 'open' ? 'new' : n.status,
    }))
  } catch {
    return []
  }
}

/* One store for the header badge, the inbox and the journey pages. */
let feedbackCache: JourneyFeedback[] | null = null
let feedbackLoading: Promise<void> | null = null
const feedbackSubs = new Set<() => void>()
const emitFeedback = () => feedbackSubs.forEach((f) => f())

function refreshFeedback() {
  feedbackLoading ??= fetch('/api/journey-feedback', { cache: 'no-store' })
    .then((r) => r.json() as Promise<{ items: JourneyFeedback[] }>)
    .catch(() => ({ items: [] as JourneyFeedback[] }))
    .then(({ items }) => {
      const seen = new Set(items.map((i) => i.id))
      feedbackCache = [...items, ...readLocal().filter((i) => !seen.has(i.id))]
      emitFeedback()
    })
    .finally(() => {
      feedbackLoading = null
    })
  return feedbackLoading
}

export function useFeedback() {
  const [, bump] = useState(0)
  useEffect(() => {
    const f = () => bump((n) => n + 1)
    feedbackSubs.add(f)
    if (!feedbackCache) void refreshFeedback()
    return () => {
      feedbackSubs.delete(f)
    }
  }, [])

  const add = async (input: Pick<JourneyFeedback, 'journeyId' | 'step' | 'stepTitle' | 'kind' | 'text'>) => {
    const res = await fetch('/api/journey-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }).catch(() => null)
    const body = res ? ((await res.json().catch(() => null)) as { item?: JourneyFeedback; stored?: string } | null) : null
    const saved = body?.stored === 'blob' || body?.stored === 'file'
    const item: JourneyFeedback = body?.item ?? { id: `local-${Date.now()}`, at: new Date().toISOString(), status: 'new', ...input }
    if (!saved) {
      try {
        localStorage.setItem(FEEDBACK_LOCAL, JSON.stringify([...readLocal(), item]))
      } catch {
        /* storage off */
      }
    }
    feedbackCache = [...(feedbackCache ?? []), item]
    emitFeedback()
    return saved ? ('saved' as const) : ('browser' as const)
  }

  const decide = async (id: string, status: 'accepted' | 'declined') => {
    const res = await fetch('/api/journey-feedback', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    }).catch(() => null)
    const body = res?.ok ? ((await res.json().catch(() => null)) as { item?: JourneyFeedback } | null) : null
    if (!body?.item) return false
    feedbackCache = (feedbackCache ?? []).map((n) => (n.id === id ? body.item! : n))
    emitFeedback()
    return true
  }

  return { items: feedbackCache ?? [], loaded: feedbackCache !== null, add, decide, refresh: refreshFeedback }
}

const waitingForChris = (items: JourneyFeedback[]) => items.filter((n) => n.status === 'suggested').length

function StatusChip({ status }: { status: FeedbackStatus }) {
  const s = STATUS[status] ?? STATUS.new
  return (
    <span title={s.hint} className={cn('inline-flex h-5 items-center rounded-full px-2 text-[10px] font-bold uppercase tracking-[0.06em]', s.tone)}>
      {s.label}
    </span>
  )
}

function shortDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
  } catch {
    return ''
  }
}

/** One note: what was said, where it stands, and — once researched — the suggestion with Accept / Decline. */
function NoteCard({ note, decide, context }: { note: JourneyFeedback; decide: (id: string, s: 'accepted' | 'declined') => Promise<boolean>; context?: boolean }) {
  const [busy, setBusy] = useState<'accepted' | 'declined' | null>(null)
  const [failed, setFailed] = useState(false)
  const journey = context ? journeyById(note.journeyId) : undefined
  const choose = async (s: 'accepted' | 'declined') => {
    setBusy(s)
    setFailed(false)
    const ok = await decide(note.id, s)
    setBusy(null)
    if (!ok) setFailed(true)
  }
  return (
    <li data-name="feedback-note" className="rounded-xl border border-border bg-card px-3.5 py-3">
      {context ? (
        <Link
          href={`/journeys/${note.journeyId}/${note.step + 1}`}
          className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          {journey?.title ?? note.journeyId} · Step {note.step + 1} {note.stepTitle ? `· ${note.stepTitle}` : ''}
          <IconArrowRight className="size-3.5" stroke={2} />
        </Link>
      ) : null}
      <p className="flex gap-2 text-sm leading-5">
        <span className={cn('shrink-0 pt-px text-[11px] font-bold uppercase tracking-[0.06em]', KIND_TONE[note.kind])}>{KIND_LABEL[note.kind]}</span>
        <span className="min-w-0">{note.text}</span>
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <StatusChip status={note.status} />
        {note.ds ? <span className="font-semibold text-foreground">{note.ds}</span> : null}
        <span>{shortDate(note.at)}</span>
        {note.id.startsWith('local-') ? <span>· only in this browser</span> : null}
      </p>
      {note.suggestion ? (
        <div className="mt-2.5 rounded-lg bg-secondary px-3 py-2.5">
          <p className={LABEL}>The agent suggests</p>
          <p className="mt-1 whitespace-pre-line text-sm leading-5">{note.suggestion}</p>
          {note.status === 'suggested' ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!!busy}
                onClick={() => void choose('accepted')}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-foreground px-3 text-xs font-bold text-background transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <IconCheck className="size-3.5" stroke={2.5} /> {busy === 'accepted' ? 'Accepting…' : 'Accept'}
              </button>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => void choose('declined')}
                className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-semibold transition-colors hover:bg-accent disabled:opacity-50"
              >
                {busy === 'declined' ? 'Declining…' : 'Decline'}
              </button>
              {failed ? <span className="text-xs text-destructive">Couldn’t save — try again</span> : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  )
}

function StepFeedback({
  journeyId,
  step,
  stepTitle,
  feedback,
}: {
  journeyId: string
  step: number
  stepTitle: string
  feedback: ReturnType<typeof useFeedback>
}) {
  const [kind, setKind] = useState<FeedbackKind>('issue')
  const [text, setText] = useState('')
  const [sent, setSent] = useState<'saved' | 'browser' | null>(null)
  const mine = feedback.items.filter((i) => i.journeyId === journeyId && i.step === step)
  return (
    <section className="rounded-2xl border border-border p-3.5">
      <p className={cn(LABEL, 'flex items-center gap-1.5')}>
        <IconMessage2 className="size-3.5" stroke={2.25} /> Feedback on this step
      </p>
      {mine.length ? (
        <ul className="mt-2.5 flex flex-col gap-2">
          {mine.map((f) => (
            <NoteCard key={f.id} note={f} decide={feedback.decide} />
          ))}
        </ul>
      ) : null}
      <form
        className="mt-3 flex flex-col gap-2"
        onSubmit={async (e) => {
          e.preventDefault()
          const t = text.trim()
          if (!t) return
          setSent(await feedback.add({ journeyId, step, stepTitle, kind, text: t }))
          setText('')
        }}
      >
        <div className="flex gap-1">
          {(['issue', 'idea', 'good'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={cn(
                'inline-flex h-7 items-center rounded-full px-2.5 text-xs font-semibold transition-colors',
                kind === k ? 'bg-foreground text-background' : 'bg-secondary text-muted-foreground hover:text-foreground',
              )}
            >
              {KIND_LABEL[k]}
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          placeholder="What’s wrong, missing or good here?"
          className="w-full resize-none rounded-xl border border-input bg-card px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-foreground"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex h-9 items-center rounded-xl bg-foreground px-3.5 text-sm font-bold text-background transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            Send to the agent
          </button>
          <span className="text-xs text-muted-foreground">
            {sent === 'saved'
              ? 'Kept. The agent researches it and suggests — nothing changes until you accept.'
              : sent === 'browser'
                ? 'Saved in this browser only (the server couldn’t store it)'
                : 'Nothing is changed until you accept a suggestion.'}
          </span>
        </div>
      </form>
    </section>
  )
}

/** /journeys/inbox — every note, by where it stands. */
function FeedbackInbox() {
  const feedback = useFeedback()
  const groups: { status: FeedbackStatus[]; title: string; hint: string }[] = [
    { status: ['suggested'], title: 'Waiting for you', hint: 'The agent has researched these. Accept to build, or decline.' },
    { status: ['new'], title: 'With the agent', hint: 'Kept and waiting to be researched. Nothing changes on the site.' },
    { status: ['accepted'], title: 'Accepted · to build', hint: 'Built next, each with its own changelog entry.' },
    { status: ['done', 'declined'], title: 'Closed', hint: 'Built, kept as taste, or declined.' },
  ]
  const sorted = [...feedback.items].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <div className="mx-auto w-full max-w-[860px] px-4 pb-20 pt-6 md:px-8 md:pt-8">
      <Link href="/journeys" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <IconArrowLeft className="size-4" stroke={2} /> All journeys
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[32px] font-bold leading-tight tracking-tight md:text-[40px]">Feedback</h1>
          <p className="mt-2 max-w-[600px] text-base leading-7 text-muted-foreground">
            Notes left on journey steps. They’re kept as knowledge; the agent researches each one and suggests. Only what you accept gets built.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void feedback.refresh()}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm font-semibold transition-colors hover:bg-accent"
        >
          <IconRefresh className="size-4" stroke={2} /> Refresh
        </button>
      </div>
      {!feedback.loaded ? (
        <p className="mt-10 text-sm text-muted-foreground">Loading…</p>
      ) : !sorted.length ? (
        <p className="mt-10 text-sm text-muted-foreground">No feedback yet. Open a journey and leave a note on any step.</p>
      ) : (
        <div className="mt-8 flex flex-col gap-10">
          {groups.map((g) => {
            const list = sorted.filter((n) => g.status.includes(n.status))
            if (!list.length) return null
            return (
              <section key={g.title}>
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  {g.title}
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">{list.length}</span>
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">{g.hint}</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {list.map((n) => (
                    <NoteCard key={n.id} note={n} decide={feedback.decide} context />
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Steps beside the phone ────────────────────────────────────

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-1">
      {items
        .filter((t) => t !== '—')
        .map((t) => (
          <li key={t} className="flex gap-2.5 text-[15px] leading-6">
            <span className="mt-[10px] size-1.5 shrink-0 rounded-full bg-muted-foreground" />
            <span className="min-w-0">{t}</span>
          </li>
        ))}
    </ul>
  )
}

const CHANNEL_ICON: Record<CommsChannel, typeof IconMail> = {
  email: IconMail,
  sms: IconDeviceMobileMessage,
  push: IconBell,
  onsite: IconAppWindow,
  intercom: IconBrandIntercom,
}

/** What reaches the player at this step today, and what marketing should add. */
function StepComms({ items }: { items: JourneyComms[] }) {
  if (!items.length) return null
  const today = items.filter((c) => c.today)
  const suggested = items.filter((c) => !c.today)
  const row = (c: JourneyComms, k: number) => {
    const Icon = CHANNEL_ICON[c.channel]
    return (
      <li
        key={k}
        className={cn(
          'flex gap-3 rounded-xl px-3 py-2.5',
          c.today ? 'bg-secondary' : 'border border-dashed border-[color-mix(in_srgb,var(--foreground)_22%,transparent)]',
        )}
      >
        <span className={cn('mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg', c.today ? 'bg-background' : 'bg-secondary')}>
          <Icon className="size-4" stroke={2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2 text-xs">
            <span className="font-bold">{CHANNEL_LABEL[c.channel]}</span>
            <span className="text-muted-foreground">{c.when}</span>
          </span>
          <span className="mt-0.5 block text-sm leading-5">{c.message}</span>
          {c.needs ? <span className="mt-0.5 block text-xs text-warning">Needs: {c.needs}</span> : null}
        </span>
      </li>
    )
  }
  return (
    <section data-name="step-comms">
      <p className={LABEL}>Comms</p>
      {today.length ? (
        <>
          <p className="mt-2 text-xs font-semibold text-success">Today</p>
          <ul className="mt-1.5 flex flex-col gap-1.5">{today.map(row)}</ul>
        </>
      ) : (
        <p className="mt-2 text-xs font-semibold text-warning">Today: nothing reaches the player here</p>
      )}
      {suggested.length ? (
        <>
          <p className="mt-3 text-xs font-semibold text-muted-foreground">Suggested</p>
          <ul className="mt-1.5 flex flex-col gap-1.5">{suggested.map(row)}</ul>
        </>
      ) : null}
    </section>
  )
}

function StepList({
  journey,
  step,
  onStep,
  feedback,
  phoneBusy,
}: {
  journey: Journey
  step: number
  onStep: (n: number) => void
  feedback: ReturnType<typeof useFeedback>
  /** Set while the phone is still catching up to this step. */
  phoneBusy?: string | null
}) {
  const next = (journey.next ?? []).map((id) => journeyById(id)).filter((j): j is Journey => !!j)
  const total = journey.steps.length
  const refs = useRef<(HTMLLIElement | null)[]>([])

  /* The step crossing the middle of the screen is the one the phone shows. */
  useEffect(() => {
    const root = refs.current[0]?.closest<HTMLElement>('[data-journeys-scroll]') ?? null
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        const n = hit ? refs.current.indexOf(hit.target as HTMLLIElement) : -1
        if (n >= 0) onStep(n)
      },
      { root, rootMargin: '-45% 0px -50% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [onStep, total])

  const goTo = (n: number) => refs.current[n]?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  /* /journeys/welcome-bonus/3 (or an older ?step=3) opens on that step. */
  useEffect(() => {
    const fromPath = window.location.pathname.match(/\/journeys?\/[^/]+\/(\d+)\/?$/)?.[1]
    const n = Number(fromPath ?? new URLSearchParams(window.location.search).get('step')) - 1
    if (!(n > 0)) return
    const t = window.setTimeout(() => refs.current[n]?.scrollIntoView({ block: 'center' }), 250)
    return () => window.clearTimeout(t)
  }, [])

  /* ← → scroll to the next / previous step. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea')) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        goTo(Math.min(total - 1, step + 1))
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        goTo(Math.max(0, step - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <ol className="flex flex-col">
      {journey.steps.map((s, i) => {
        const open = i === step
        const done = i < step
        return (
          <li
            key={s.title}
            ref={(el) => {
              refs.current[i] = el
            }}
            className={cn('relative flex gap-4 transition-opacity duration-300 lg:min-h-[62vh]', !open && 'lg:opacity-45')}
          >
            <span aria-hidden className="relative flex w-8 shrink-0 justify-center">
              {i < total - 1 || next.length ? <span className={cn('absolute bottom-0 top-9 w-0.5 rounded-full', done ? 'bg-success' : 'bg-border')} /> : null}
              <span
                className={cn(
                  'relative mt-1.5 flex size-8 items-center justify-center rounded-full text-sm font-bold tabular-nums transition-colors',
                  open ? 'bg-foreground text-background' : done ? 'bg-success text-background' : 'bg-secondary text-muted-foreground',
                )}
              >
                {done ? <IconCheck className="size-4" stroke={3} /> : i + 1}
                {open && phoneBusy ? (
                  <span aria-hidden className="absolute -inset-1 animate-spin rounded-full border-2 border-transparent border-t-foreground" />
                ) : null}
              </span>
            </span>
            <div className="min-w-0 flex-1 pb-12">
              <button type="button" onClick={() => goTo(i)} className="block w-full pt-1.5 text-left">
                <span className="block text-2xl font-bold leading-8 tracking-tight">{s.title}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{s.screen}</span>
              </button>
              {open && phoneBusy ? (
                <p
                  data-name="phone-catching-up"
                  role="status"
                  className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground"
                >
                  <span className="size-3 animate-spin rounded-full border-[1.5px] border-[color-mix(in_srgb,var(--foreground)_20%,transparent)] border-t-foreground" />
                  The phone is catching up · {phoneBusy.replace(/…$/, '')}
                </p>
              ) : null}
              <div className="mt-5 flex flex-col gap-5">
                <section>
                  <p className={LABEL}>They</p>
                  <div className="mt-1.5">
                    <Bullets items={s.user} />
                  </div>
                </section>
                <section>
                  <p className={LABEL}>What happens</p>
                  <div className="mt-1.5 text-muted-foreground">
                    <Bullets items={s.system} />
                  </div>
                </section>
                <StepComms items={commsFor(journey.id, s.title)} />
                {s.fields?.length ? (
                  <section>
                    <p className={LABEL}>Fields · {s.fields.filter((f) => f.required).length} required</p>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {s.fields.map((f) => (
                        <li key={f.name} className="flex flex-wrap items-baseline gap-x-2 text-sm">
                          <span className="font-semibold">{f.name}</span>
                          {f.required ? null : <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">optional</span>}
                          <span className="text-muted-foreground">— {f.rule}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
                {s.watch?.length ? (
                  <section className="rounded-2xl bg-[color-mix(in_srgb,var(--warning)_10%,transparent)] px-4 py-3">
                    <p className={cn(LABEL, 'flex items-center gap-1.5 text-warning')}>
                      <IconAlertTriangle className="size-3.5" stroke={2.25} /> Watch out
                    </p>
                    <div className="mt-1.5">
                      <Bullets items={s.watch} />
                    </div>
                  </section>
                ) : null}
                {s.timing ? (
                  <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                    <IconClock className="size-4" stroke={2} /> {s.timing}
                  </p>
                ) : null}
                <StepFeedback journeyId={journey.id} step={i} stepTitle={s.title} feedback={feedback} />
                {i === total - 1 ? (
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
                    <IconFlag className="size-4" stroke={2.25} /> {journey.outcome}
                  </p>
                ) : null}
              </div>
            </div>
          </li>
        )
      })}
      {next.length ? (
        <li data-name="journey-then" className="relative flex gap-4">
          <span aria-hidden className="relative flex w-8 shrink-0 justify-center">
            <span className="relative mt-1.5 flex size-8 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <IconArrowRight className="size-4" stroke={2.25} />
            </span>
          </span>
          <div className="min-w-0 flex-1 pb-6">
            <p className="pt-1.5 text-2xl font-bold leading-8 tracking-tight">Then</p>
            <p className="mt-0.5 text-sm text-muted-foreground">Where players usually go next</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {next.map((j) => (
                <Link
                  key={j.id}
                  href={`/journeys/${j.id}`}
                  className="group flex flex-col gap-1 rounded-2xl border border-border bg-card px-4 py-3.5 transition-colors hover:border-foreground/50"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-bold leading-5">{j.title}</span>
                    <IconArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" stroke={2} />
                  </span>
                  <span className="line-clamp-2 text-xs leading-[18px] text-muted-foreground">{j.goal}</span>
                  <span className="mt-1 text-[11px] text-muted-foreground">
                    {j.steps.length} steps
                    {j.live ? <span className="text-success"> · live</span> : null}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </li>
      ) : null}
    </ol>
  )
}

// ─── Home: every journey in its stage ──────────────────────────

export function LifecycleMap({ journeys, hrefFor }: { journeys: Journey[]; hrefFor: (id: string) => string }) {
  /* Hover a journey: it and the journeys it leads to stay lit, the rest dim. */
  const [hover, setHover] = useState<string | null>(null)
  const lit = hover ? new Set([hover, ...(journeys.find((j) => j.id === hover)?.next ?? [])]) : null
  const stages = STAGES.filter((st) => journeys.some((j) => j.stage === st.id))

  return (
    <div data-name="lifecycle-map" className="flex flex-col gap-6 lg:flex-row lg:gap-0">
      {stages.map((st, si) => (
        <div key={st.id} className="flex min-w-0 flex-1">
          <section className="flex min-w-0 flex-1 flex-col gap-2.5">
            <header className="px-1 pb-1">
              <p className="text-sm font-bold">
                <span className="mr-1.5 text-muted-foreground">{si + 1}</span>
                {st.id}
              </p>
              <p className="text-xs text-muted-foreground">{st.hint}</p>
            </header>
            {journeys
              .filter((j) => j.stage === st.id)
              .map((j) => {
                const isLit = lit?.has(j.id)
                const isNext = hover && hover !== j.id && isLit
                return (
                  <Link
                    key={j.id}
                    href={hrefFor(j.id)}
                    onMouseEnter={() => setHover(j.id)}
                    onMouseLeave={() => setHover(null)}
                    className={cn(
                      'group relative flex flex-col gap-1 rounded-2xl border bg-card px-4 py-3.5 transition-[border-color,opacity] duration-200',
                      hover === j.id ? 'border-foreground' : isNext ? 'border-success' : 'border-border hover:border-foreground/50',
                      lit && !isLit && 'opacity-30',
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-bold leading-5">{j.title}</span>
                      {isNext ? (
                        <span className="rounded-full bg-success px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-background">Next</span>
                      ) : (
                        <IconArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" stroke={2} />
                      )}
                    </span>
                    <span className="line-clamp-2 text-xs leading-[18px] text-muted-foreground">{j.goal}</span>
                    <span className="mt-1 text-[11px] text-muted-foreground">
                      {j.steps.length} steps
                      {j.live ? <span className="text-success"> · live</span> : null}
                    </span>
                  </Link>
                )
              })}
          </section>
          {si < stages.length - 1 ? (
            <span aria-hidden className="hidden w-10 shrink-0 items-start justify-center pt-12 text-muted-foreground lg:flex">
              <IconArrowRight className="size-5" stroke={2} />
            </span>
          ) : null}
        </div>
      ))}
    </div>
  )
}

function JourneyCard({ j }: { j: Journey }) {
  const st = journeyStats(j)
  return (
    <Link
      href={`/journeys/${j.id}`}
      className="group flex flex-col gap-1 rounded-2xl border border-border bg-card px-3.5 py-3 transition-colors hover:border-foreground/50"
    >
      <span className="flex items-start justify-between gap-2">
        <span className="text-sm font-bold leading-5">{j.title}</span>
        <IconArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" stroke={2} />
      </span>
      <span className="line-clamp-2 text-xs leading-[18px] text-muted-foreground">{j.goal}</span>
      <span className="mt-1 text-[11px] text-muted-foreground">
        {j.steps.length} steps
        {j.live ? <span className="text-success"> · live</span> : null}
        {st.watch ? <span className="text-warning"> · {st.watch} to watch</span> : null}
      </span>
    </Link>
  )
}

/** The core focus: a new player's first 7 days, in the order they meet each journey — with the gaps. */
function FirstWeekMap({ version }: { version: SiteVersionId }) {
  const phases = FIRST_WEEK.map((ph) => ({
    ...ph,
    list: ph.journeys.map((id) => journeyById(id)).filter((j): j is Journey => !!j && j.version === version),
  })).filter((ph) => ph.list.length)
  return (
    <ol data-name="first-week-map" className="grid gap-6 md:grid-cols-3 xl:grid-cols-6 xl:gap-3">
      {phases.map((ph, i) => (
        <li key={ph.id} className="flex min-w-0 flex-col gap-2">
          <header className="px-1 pb-1">
            <p className="flex items-center gap-2 text-sm font-bold">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-[11px] tabular-nums text-background">{i + 1}</span>
              {ph.title}
            </p>
            <p className="mt-0.5 pl-7 text-xs text-muted-foreground">{ph.hint}</p>
            {(() => {
              const c = commsCount(ph.gap ? [...ph.journeys, ph.gap.journey] : ph.journeys)
              return c.today || c.suggested ? (
                <p className="mt-1.5 pl-7 text-[11px] text-muted-foreground">
                  Comms: <span className={c.today ? 'text-success' : 'text-warning'}>{c.today} today</span> · {c.suggested} suggested
                </p>
              ) : null
            })()}
          </header>
          {ph.list.map((j) => (
            <JourneyCard key={j.id} j={j} />
          ))}
          {ph.gap ? (
            <Link
              href={`/journeys/${ph.gap.journey}`}
              className="rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--warning)_55%,transparent)] bg-[color-mix(in_srgb,var(--warning)_8%,transparent)] px-3.5 py-3 text-xs leading-[18px] transition-colors hover:border-warning"
            >
              <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-warning">
                <IconAlertTriangle className="size-3.5" stroke={2.25} /> Gap
              </span>
              {ph.gap.text}
            </Link>
          ) : null}
        </li>
      ))}
    </ol>
  )
}

type HomeView = 'week' | 'lifecycle'

function Home({ version, view, onView }: { version: SiteVersionId; view: HomeView; onView: (v: HomeView) => void }) {
  const list = JOURNEYS.filter((j) => j.version === version)
  const hasWeek = FIRST_WEEK.some((ph) => ph.journeys.some((id) => journeyById(id)?.version === version))
  const shown = hasWeek ? view : 'lifecycle'
  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 pb-20 pt-8 md:px-8 md:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-tight tracking-tight md:text-[40px]">How players move through the site</h1>
          <p className="mt-2 max-w-[640px] text-base leading-7 text-muted-foreground">
            {shown === 'week'
              ? 'A new player’s first 7 days, in the order they meet each journey. Open one to walk it on the real site.'
              : 'Pick a journey and walk it step by step on the real site. Hover one to see where it leads.'}
          </p>
        </div>
        {hasWeek ? (
          <div className="flex items-center gap-1 rounded-full bg-secondary p-0.5">
            {(
              [
                ['week', 'First 7 days'],
                ['lifecycle', 'Lifecycle'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onView(id)}
                className={cn(
                  'inline-flex h-8 items-center rounded-full px-3 text-xs font-semibold transition-colors',
                  shown === id ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        {shown === 'week' ? <FirstWeekMap version={version} /> : <LifecycleMap journeys={list} hrefFor={(id) => `/journeys/${id}`} />}
      </div>
    </div>
  )
}

// ─── A journey ─────────────────────────────────────────────────

function JourneyPage({
  journey,
  step,
  setStep,
  phoneBusy,
  setSlot,
}: {
  journey: Journey
  step: number
  setStep: (n: number) => void
  phoneBusy: string | null
  /** Where the platform's phone sits on this page. */
  setSlot: (el: HTMLDivElement | null) => void
}) {
  const feedback = useFeedback()
  const notes = feedback.items.filter((f) => f.journeyId === journey.id)
  const toReview = waitingForChris(notes)
  const withAgent = notes.filter((f) => f.status === 'new').length
  const st = journeyStats(journey)

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 pb-20 pt-6 md:px-8 md:pt-8">
      <Link href="/journeys" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <IconArrowLeft className="size-4" stroke={2} /> All journeys
      </Link>
      <h1 className="mt-4 text-[32px] font-bold leading-tight tracking-tight md:text-[40px]">{journey.title}</h1>
      <p className="mt-2 max-w-[720px] text-base leading-7 text-muted-foreground">{journey.goal}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        {st.steps} steps
        {st.required ? ` · ${st.required} required fields` : ''}
        {st.watch ? <span className="text-warning"> · {st.watch} things to watch</span> : null}
        {withAgent ? ` · ${withAgent} with the agent` : ''}
        {toReview ? <span className="text-warning"> · {toReview} to review</span> : null}
      </p>

      <p className="mt-6 hidden text-xs text-muted-foreground lg:block">Scroll through the steps — the phone follows on the real site.</p>
      <div className="mt-4 grid gap-10 lg:grid-cols-[316px_minmax(0,1fr)] lg:gap-14">
        <div
          ref={setSlot}
          data-name="phone-slot"
          className="mx-auto self-start lg:sticky lg:top-6"
          style={{ width: PHONE_SLOT.width, height: PHONE_SLOT.height }}
        />
        <div>
          <StepList journey={journey} step={step} onStep={setStep} feedback={feedback} phoneBusy={phoneBusy} />
          <div aria-hidden className="hidden lg:block lg:h-[20vh]" />
        </div>
      </div>
    </div>
  )
}

/** Copies the page's own URL — it carries the version, view, journey and step. */
function CopyPageLink() {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href)
          setDone(true)
          window.setTimeout(() => setDone(false), 1500)
        } catch {
          /* clipboard blocked */
        }
      }}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border px-3 text-sm font-semibold transition-colors hover:bg-accent"
    >
      {done ? <IconCheck className="size-4 text-success" stroke={2.5} /> : <IconLink className="size-4" stroke={2} />}
      <span className="hidden sm:inline">{done ? 'Copied' : 'Copy link'}</span>
    </button>
  )
}

const VERSION_SLUGS: readonly string[] = ['v1', 'v2', 'v3', 'v5']

export function JourneysApp() {
  /* URLs: /journeys/v1 · /journeys/v1/lifecycle · /journeys/<journey> · /journeys/<journey>/<step> · /journeys/inbox */
  const params = useParams<{ id?: string; step?: string }>()
  const router = useRouter()
  const id = params?.id ? decodeURIComponent(String(params.id)) : null
  const second = params?.step ? decodeURIComponent(String(params.step)) : null
  const urlVersion = id && VERSION_SLUGS.includes(id.toLowerCase()) ? (id.toLowerCase() as SiteVersionId) : null
  const journey = id && !urlVersion ? journeyById(id) : undefined
  const homeView: HomeView = urlVersion && second === 'lifecycle' ? 'lifecycle' : 'week'
  const [version, setVersion] = useState<SiteVersionId>(urlVersion ?? 'v1')
  const pickVersion = (v: SiteVersionId) => router.push(`/journeys/${v}${homeView === 'lifecycle' ? '/lifecycle' : ''}`, { scroll: false })
  const pickView = (v: HomeView) => router.push(`/journeys/${version}${v === 'lifecycle' ? '/lifecycle' : ''}`, { scroll: false })
  useEffect(() => {
    if (urlVersion) setVersion(urlVersion)
  }, [urlVersion])
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  const inbox = id === 'inbox'

  /* The phones belong to the platform, so they're ready before you open a journey. */
  const [slot, setSlot] = useState<HTMLDivElement | null>(null)
  const [phoneBusy, setPhoneBusy] = useState<string | null>(null)
  const [stepAt, setStepAt] = useState<{ id: string | null; n: number }>({ id: null, n: 0 })
  const step = stepAt.id === (journey?.id ?? null) ? stepAt.n : 0
  const journeyId = journey?.id ?? null
  const setStep = useCallback(
    (n: number) => {
      setStepAt((p) => (p.id === journeyId && p.n === n ? p : { id: journeyId, n }))
      /* The URL follows the step you're on, so a copied link opens right there. */
      if (journeyId) {
        const path = n > 0 ? `/journeys/${journeyId}/${n + 1}` : `/journeys/${journeyId}`
        if (window.location.pathname !== path) window.history.replaceState(window.history.state, '', path)
      }
    },
    [journeyId],
  )
  const feedback = useFeedback()

  /* A tool page, not the site: skip the site's arrival logo. */
  useLayoutEffect(() => {
    document.getElementById('site-boot-loader')?.remove()
  }, [])
  const toReview = waitingForChris(feedback.items)

  /* New suggestions show up when you come back to the tab. */
  useEffect(() => {
    const onFocus = () => void feedback.refresh()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [feedback.refresh])

  useEffect(() => {
    if (journey) setVersion(journey.version)
    scrollRef.current?.scrollTo({ top: 0 })
  }, [journey])

  return (
    <main data-name="journeys" className="fixed inset-0 flex flex-col bg-background text-foreground">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4 md:px-8">
        <Link href="/journeys" className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
            <IconRoute className="size-5" stroke={2} />
          </span>
          <span className="hidden text-sm font-bold sm:block">Journey maps</span>
        </Link>
        {!journey && !inbox ? (
          <div className="ml-auto flex items-center gap-1 rounded-full bg-secondary p-0.5 md:ml-6">
            {versionsWithJourneys.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => pickVersion(v.id)}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors',
                  version === v.id ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {v.label}
                <span className={cn('hidden font-normal sm:inline', version === v.id && 'opacity-70')}>{v.id === 'v1' ? 'Live site' : v.name}</span>
              </button>
            ))}
          </div>
        ) : null}
        <span className="ml-auto" />
        <CopyPageLink />
        <Link
          href="/journeys/inbox"
          aria-label={toReview ? `Feedback, ${toReview} to review` : 'Feedback'}
          className={cn(
            'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors hover:bg-accent',
            inbox ? 'border-foreground' : 'border-border',
          )}
        >
          <IconInbox className="size-4" stroke={2} />
          <span className="hidden sm:inline">Feedback</span>
          {toReview ? (
            <span data-name="feedback-badge" className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-warning px-1.5 text-[11px] font-bold tabular-nums text-background">
              {toReview}
            </span>
          ) : null}
        </Link>
        <Link
          href="/changelog"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border px-3 text-sm font-semibold transition-colors hover:bg-accent"
        >
          <IconListDetails className="size-4" stroke={2} />
          <span className="hidden sm:inline">Changelog</span>
        </Link>
      </header>
      <div
        ref={(el) => {
          scrollRef.current = el
          setScroller(el)
        }}
        data-journeys-scroll=""
        className="min-h-0 flex-1 overflow-y-auto"
      >
        {inbox ? (
          <FeedbackInbox />
        ) : id && !journey && !urlVersion ? (
          <div className="mx-auto max-w-[640px] px-6 py-16">
            <h1 className="text-2xl font-bold">No journey called “{id}”</h1>
            <Link href="/journeys" className="mt-3 inline-block font-semibold underline">
              See all journeys
            </Link>
          </div>
        ) : journey ? (
          <JourneyPage key={journey.id} journey={journey} step={step} setStep={setStep} phoneBusy={phoneBusy} setSlot={setSlot} />
        ) : (
          <Home version={version} view={homeView} onView={pickView} />
        )}
      </div>
      <PhonePool journey={journey ?? null} step={step} slot={journey ? slot : null} scroller={scroller} onBusy={setPhoneBusy} />
    </main>
  )
}

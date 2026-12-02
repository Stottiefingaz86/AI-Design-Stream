import { randomUUID } from 'crypto'
import { getNote, listNotes, saveNote, type FeedbackNote } from '@/lib/journeys/feedback-store'

/**
 * Journey feedback API.
 *   GET   → every note (the journey pages and the inbox show them; the agent reads them).
 *   POST  → a new note (status "new"). Nothing is actioned from here.
 *   PATCH → Chris accepts or declines the agent’s suggestion. Suggestions and "done" are written by the
 *           agent with scripts/journey-feedback.mjs (it holds the Blob token), never through this route.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const KINDS = new Set(['issue', 'idea', 'good'])

export async function GET() {
  try {
    return Response.json({ items: await listNotes() })
  } catch {
    return Response.json({ items: [] })
  }
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const journeyId = typeof body?.journeyId === 'string' ? body.journeyId.slice(0, 64) : ''
  const step = typeof body?.step === 'number' && body.step >= 0 ? Math.floor(body.step) : -1
  const stepTitle = typeof body?.stepTitle === 'string' ? body.stepTitle.slice(0, 120) : ''
  const kind = typeof body?.kind === 'string' && KINDS.has(body.kind) ? (body.kind as FeedbackNote['kind']) : null
  const text = typeof body?.text === 'string' ? body.text.trim().slice(0, 2000) : ''
  if (!journeyId || step < 0 || !kind || !text) return Response.json({ error: 'journeyId, step, kind and text are required' }, { status: 400 })

  const item: FeedbackNote = { id: randomUUID(), at: new Date().toISOString(), journeyId, step, stepTitle, kind, text, status: 'new' }
  try {
    const stored = await saveNote(item)
    return Response.json({ item, stored })
  } catch {
    return Response.json({ item, stored: 'none' }, { status: 202 })
  }
}

export async function PATCH(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const id = typeof body?.id === 'string' ? body.id.slice(0, 64) : ''
  const status = body?.status
  if (!id || (status !== 'accepted' && status !== 'declined')) return Response.json({ error: 'id and status (accepted | declined) are required' }, { status: 400 })
  try {
    const note = await getNote(id)
    if (!note) return Response.json({ error: 'Not found' }, { status: 404 })
    if (note.status !== 'suggested') return Response.json({ error: 'Only a suggestion can be accepted or declined' }, { status: 409 })
    const next: FeedbackNote = { ...note, status, decidedAt: new Date().toISOString() }
    await saveNote(next)
    return Response.json({ item: next })
  } catch {
    return Response.json({ error: 'Couldn’t save' }, { status: 503 })
  }
}

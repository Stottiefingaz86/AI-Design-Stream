import { get, list, put } from '@vercel/blob'
import { promises as fs } from 'fs'
import path from 'path'

/**
 * Journey feedback — notes left on journey steps, kept as knowledge. Never actioned on their own:
 *   new → (agent researches) suggested → (Chris) accepted | declined → (built as a DS change) done.
 * Stored in the project's private Vercel Blob (design-agent/journey-feedback/<id>.json) so it works on
 * Vercel; without a Blob token (local dev) it falls back to .agent-kit/feedback/journeys.jsonl.
 */

export type FeedbackKind = 'issue' | 'idea' | 'good'
export type FeedbackStatus = 'new' | 'suggested' | 'accepted' | 'declined' | 'done'

export type FeedbackNote = {
  id: string
  at: string
  journeyId: string
  step: number
  stepTitle: string
  kind: FeedbackKind
  text: string
  status: FeedbackStatus
  /** The agent's researched suggestion. */
  suggestion?: string
  /** The DS id it was built as, once done. */
  ds?: string
  decidedAt?: string
}

const PREFIX = 'design-agent/journey-feedback/'
const FILE = path.join(process.cwd(), '.agent-kit', 'feedback', 'journeys.jsonl')

export const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim())

/* Older notes used "open". */
const normalise = (n: FeedbackNote): FeedbackNote => ({ ...n, status: (n.status as string) === 'open' ? 'new' : n.status })

async function readBlob(pathname: string): Promise<string | null> {
  try {
    const res = await get(pathname, { access: 'private', useCache: false })
    if (!res || res.statusCode !== 200 || !res.stream) return null
    return await new Response(res.stream).text()
  } catch {
    return null
  }
}

async function readFile(): Promise<FeedbackNote[]> {
  try {
    const raw = await fs.readFile(FILE, 'utf8')
    return raw
      .split('\n')
      .filter(Boolean)
      .flatMap((l) => {
        try {
          return [JSON.parse(l) as FeedbackNote]
        } catch {
          return []
        }
      })
  } catch {
    return []
  }
}

async function writeFile(notes: FeedbackNote[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true })
  await fs.writeFile(FILE, notes.map((n) => JSON.stringify(n)).join('\n') + (notes.length ? '\n' : ''))
}

export async function listNotes(): Promise<FeedbackNote[]> {
  if (!blobEnabled()) return (await readFile()).map(normalise)
  const out: FeedbackNote[] = []
  let cursor: string | undefined
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 })
    const texts = await Promise.all(page.blobs.map((b) => readBlob(b.pathname)))
    for (const t of texts) {
      if (!t) continue
      try {
        out.push(normalise(JSON.parse(t) as FeedbackNote))
      } catch {
        /* skip bad json */
      }
    }
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  return out.sort((a, b) => a.at.localeCompare(b.at))
}

export async function saveNote(note: FeedbackNote): Promise<'blob' | 'file'> {
  if (blobEnabled()) {
    await put(`${PREFIX}${note.id}.json`, JSON.stringify(note), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    })
    return 'blob'
  }
  const notes = await readFile()
  const i = notes.findIndex((n) => n.id === note.id)
  if (i >= 0) notes[i] = note
  else notes.push(note)
  await writeFile(notes)
  return 'file'
}

export async function getNote(id: string): Promise<FeedbackNote | null> {
  if (blobEnabled()) {
    const t = await readBlob(`${PREFIX}${id}.json`)
    return t ? normalise(JSON.parse(t) as FeedbackNote) : null
  }
  return (await readFile()).map(normalise).find((n) => n.id === id) ?? null
}

#!/usr/bin/env node
/**
 * Journey feedback — the agent's side. Notes are knowledge first: research, suggest, and build only what
 * Chris accepts (he accepts or declines on /journeys/inbox).
 *
 *   node scripts/journey-feedback.mjs list [new|suggested|accepted|declined|done|all]   (default: new + accepted)
 *   node scripts/journey-feedback.mjs suggest <id> "<researched suggestion>"
 *   node scripts/journey-feedback.mjs done <id> [DS-0030]          (built — after an accepted suggestion)
 *   node scripts/journey-feedback.mjs keep <id> "<what was kept>"  (a Good note, saved as taste — no build)
 *   node scripts/journey-feedback.mjs remove <id>                  (test notes only)
 *
 * Uses the same private Vercel Blob store as the site (BLOB_READ_WRITE_TOKEN from .env.local);
 * without a token it uses .agent-kit/feedback/journeys.jsonl. <id> can be the first 8 characters.
 */
import { del, get, list, put } from '@vercel/blob'
import { config } from 'dotenv'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
config({ path: path.join(root, '.env.local'), quiet: true })

const PREFIX = 'design-agent/journey-feedback/'
const FILE = path.join(root, '.agent-kit', 'feedback', 'journeys.jsonl')
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim())

async function readBlob(pathname) {
  const res = await get(pathname, { access: 'private', useCache: false }).catch(() => null)
  if (!res || res.statusCode !== 200 || !res.stream) return null
  return await new Response(res.stream).text()
}

const normalise = (n) => ({ ...n, status: n.status === 'open' ? 'new' : n.status })

async function all() {
  if (!useBlob) {
    try {
      const raw = await fs.readFile(FILE, 'utf8')
      return raw.split('\n').filter(Boolean).map((l) => normalise(JSON.parse(l)))
    } catch {
      return []
    }
  }
  const out = []
  let cursor
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 })
    for (const b of page.blobs) {
      const t = await readBlob(b.pathname)
      if (t) out.push(normalise(JSON.parse(t)))
    }
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  return out.sort((a, b) => a.at.localeCompare(b.at))
}

async function save(note) {
  if (useBlob) {
    await put(`${PREFIX}${note.id}.json`, JSON.stringify(note), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    })
    return
  }
  const notes = await all()
  const i = notes.findIndex((n) => n.id === note.id)
  if (i >= 0) notes[i] = note
  else notes.push(note)
  await fs.mkdir(path.dirname(FILE), { recursive: true })
  await fs.writeFile(FILE, notes.map((n) => JSON.stringify(n)).join('\n') + '\n')
}

async function find(id) {
  const matches = (await all()).filter((n) => n.id === id || n.id.startsWith(id))
  if (matches.length !== 1) throw new Error(matches.length ? `“${id}” matches ${matches.length} notes — use more of the id` : `No note “${id}”`)
  return matches[0]
}

function show(n) {
  const lines = [
    `${n.id.slice(0, 8)}  ${n.status.toUpperCase()}  ${n.journeyId} · step ${n.step + 1}${n.stepTitle ? ` · ${n.stepTitle}` : ''}  (${n.at.slice(0, 10)})`,
    `   ${n.kind}: ${n.text}`,
  ]
  if (n.suggestion) lines.push(`   suggestion: ${n.suggestion}`)
  if (n.ds) lines.push(`   built as: ${n.ds}`)
  return lines.join('\n')
}

const [cmd = 'list', id, ...rest] = process.argv.slice(2)
const now = () => new Date().toISOString()

try {
  if (cmd === 'list') {
    const want = id ?? 'todo'
    const notes = (await all()).filter((n) => (want === 'all' ? true : want === 'todo' ? n.status === 'new' || n.status === 'accepted' : n.status === want))
    console.log(`${useBlob ? 'Vercel Blob' : FILE} · ${notes.length} note${notes.length === 1 ? '' : 's'} (${want})\n`)
    console.log(notes.map(show).join('\n\n') || '—')
  } else if (cmd === 'suggest') {
    const text = rest.join(' ').trim()
    if (!id || !text) throw new Error('suggest <id> "<suggestion>"')
    const n = await find(id)
    if (n.status !== 'new' && n.status !== 'suggested') throw new Error(`Note is ${n.status} — only new notes get a suggestion`)
    await save({ ...n, status: 'suggested', suggestion: text.slice(0, 2000), suggestedAt: now() })
    console.log(`Suggested → waiting for Chris on /journeys/inbox\n${show({ ...n, status: 'suggested', suggestion: text })}`)
  } else if (cmd === 'done') {
    const n = await find(id)
    if (n.status !== 'accepted') throw new Error(`Note is ${n.status} — only accepted notes are built`)
    const ds = rest.find((r) => /^DS-\d{4}$/.test(r))
    await save({ ...n, status: 'done', ds, doneAt: now() })
    console.log(`Done${ds ? ` as ${ds}` : ''}`)
  } else if (cmd === 'keep') {
    const text = rest.join(' ').trim()
    const n = await find(id)
    if (n.kind !== 'good') throw new Error('keep is for Good notes — issues and ideas get a suggestion')
    await save({ ...n, status: 'done', suggestion: text || 'Kept as taste.', doneAt: now() })
    console.log('Kept as taste')
  } else if (cmd === 'remove') {
    const n = await find(id)
    if (useBlob) await del(`${PREFIX}${n.id}.json`)
    else await fs.writeFile(FILE, (await all()).filter((x) => x.id !== n.id).map((x) => JSON.stringify(x)).join('\n') + '\n')
    console.log(`Removed ${n.id.slice(0, 8)}`)
  } else {
    throw new Error(`Unknown command “${cmd}” — list | suggest | done | keep | remove`)
  }
} catch (e) {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
}

'use client'

import { useState } from 'react'
import { IconCheck, IconCopy, IconDeviceDesktop, IconDeviceMobile, IconRefresh } from '@tabler/icons-react'
import { cn } from '@/lib/utils'
import { Seg } from './change-scenarios'
import type { Preview } from './library-types'

type Tab = 'states' | 'scenarios' | 'code'

function CopyText({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          window.setTimeout(() => setDone(false), 1400)
        } catch {
          /* clipboard blocked */
        }
      }}
      className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {done ? <IconCheck className="size-3.5 text-success" stroke={2.5} /> : <IconCopy className="size-3.5" stroke={2} />}
      {done ? 'Copied' : label}
    </button>
  )
}

/**
 * One component, isolated: States (side by side), Scenarios (controls + scripted runs) and Code.
 * Same live components the demo uses — not screenshots.
 */
export function ComponentBlock({ preview, startTab }: { preview: Preview; startTab?: Tab }) {
  const hasStates = !!(preview.variants?.length || preview.render)
  const [tab, setTab] = useState<Tab>(startTab ?? (hasStates ? 'states' : preview.scenarios ? 'scenarios' : 'code'))
  const [replay, setReplay] = useState(0)
  const [width, setWidth] = useState<'fit' | 'phone'>('fit')

  const tabs: { id: Tab; label: string; count?: number }[] = [
    ...(hasStates ? [{ id: 'states' as const, label: 'States', count: preview.variants?.length }] : []),
    ...(preview.scenarios ? [{ id: 'scenarios' as const, label: 'Scenarios', count: preview.scenarios.count }] : []),
    ...(preview.code ? [{ id: 'code' as const, label: 'Code' }] : []),
  ]

  return (
    <div data-name="library-component" className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-4 pb-3 pt-4 md:px-5">
        <span className="font-mono text-[15px] font-semibold text-foreground">{preview.name}</span>
        {preview.kind ? (
          <span
            className={cn(
              'inline-flex h-5 items-center rounded-full px-2 text-[10px] font-bold uppercase tracking-[0.08em]',
              preview.kind === 'New' ? 'bg-foreground text-background' : 'bg-secondary text-muted-foreground',
            )}
          >
            {preview.kind}
          </span>
        ) : null}
        <span className="ml-auto flex min-w-0 items-center gap-1">
          <span className="truncate font-mono text-xs text-muted-foreground">{preview.file}</span>
          <CopyText text={preview.file} label="" />
        </span>
        {preview.note ? <p className="w-full text-sm leading-5 text-muted-foreground">{preview.note}</p> : null}
      </div>

      {/* Tabs + canvas tools */}
      <div className="flex items-center gap-1 border-y border-border px-2 md:px-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'relative inline-flex h-11 items-center gap-1.5 px-2.5 text-sm font-semibold transition-colors',
              tab === t.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {t.label}
            {t.count ? (
              <span className={cn('rounded-full px-1.5 text-[11px] tabular-nums', tab === t.id ? 'bg-foreground text-background' : 'bg-secondary')}>
                {t.count}
              </span>
            ) : null}
            {tab === t.id ? <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-foreground" /> : null}
          </button>
        ))}
        {tab === 'states' ? (
          <div className="ml-auto flex items-center gap-1.5 py-1.5">
            {!preview.overlay ? (
              <Seg
                label="Width"
                value={width}
                onChange={setWidth}
                options={[
                  { id: 'fit', label: <IconDeviceDesktop className="size-3.5" stroke={2} aria-label="Fit" /> },
                  { id: 'phone', label: <IconDeviceMobile className="size-3.5" stroke={2} aria-label="Phone" /> },
                ]}
              />
            ) : null}
            <button
              type="button"
              onClick={() => setReplay((n) => n + 1)}
              title="Remount: plays entrance animations again"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-semibold transition-colors hover:bg-accent"
            >
              <IconRefresh className="size-3.5" stroke={2.25} /> Replay
            </button>
          </div>
        ) : null}
      </div>

      {tab === 'states' ? (
        /* Canvas — the page background, so the component sits as it does on the site. */
        <div key={replay} className="bg-background p-4 md:p-6">
          <div className="mx-auto max-w-full transition-[width] duration-300" style={{ width: width === 'phone' ? 375 : '100%' }}>
            {preview.variants?.length ? (
              <div className="flex flex-wrap items-start gap-6">
                {preview.variants.map((v) => (
                  <div key={v.label} className="min-w-0 max-w-full" style={{ width: width === 'phone' ? '100%' : (v.width ?? '100%') }}>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{v.label}</p>
                    {v.render()}
                  </div>
                ))}
              </div>
            ) : (
              preview.render?.()
            )}
          </div>
        </div>
      ) : null}
      {tab === 'scenarios' && preview.scenarios ? preview.scenarios.render() : null}
      {tab === 'code' && preview.code ? (
        <div className="relative bg-background">
          <div className="absolute right-3 top-3">
            <CopyText text={preview.code} />
          </div>
          <pre className="max-h-[420px] overflow-auto p-4 pr-24 font-mono text-xs leading-5 text-foreground md:p-6">{preview.code}</pre>
        </div>
      ) : null}
    </div>
  )
}

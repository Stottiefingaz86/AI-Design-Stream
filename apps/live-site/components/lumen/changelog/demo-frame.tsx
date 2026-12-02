'use client'

import { useEffect, useRef, useState } from 'react'
import { IconArrowUpRight, IconDeviceDesktop, IconDeviceMobile, IconRefresh } from '@tabler/icons-react'
import { cn } from '@/lib/utils'
import { Seg } from './change-scenarios'

const SIZES = {
  phone: { w: 390, h: 760 },
  desktop: { w: 1360, h: 820 },
}

/**
 * The demo, live, inside the page — a phone or a desktop window, so nobody has to open a new tab.
 * Loads when it scrolls near view (each frame boots the whole site).
 */
export function DemoFrame({ links, startDevice = 'phone' }: { links: { label: string; href: string }[]; startDevice?: 'phone' | 'desktop' }) {
  const [i, setI] = useState(0)
  const [device, setDevice] = useState<'phone' | 'desktop'>(startDevice)
  const [near, setNear] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [k, setK] = useState(0)
  const [boxW, setBoxW] = useState(0)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setBoxW(e?.contentRect.width ?? 0))
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: '400px' })
    io.observe(el)
    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [])
  useEffect(() => setLoaded(false), [i, device, k])

  const link = links[Math.min(i, links.length - 1)]
  if (!link) return null
  /* Never nest: no frame inside a frame, and no library inside the library. */
  const nested = typeof window !== 'undefined' && window.parent !== window.top
  if (nested || link.href.startsWith('/changelog')) {
    return (
      <a href={link.href} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-accent">
        {link.label} <IconArrowUpRight className="size-4" stroke={2} />
      </a>
    )
  }
  const size = SIZES[device]
  const scale = boxW ? Math.min(1, (boxW - (device === 'phone' ? 12 : 2)) / size.w) : 0
  const h = size.h * (scale || 1)

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        {links.length > 1 ? (
          <div className="scrollbar-hide flex min-w-0 gap-1 overflow-x-auto">
            {links.map((l, n) => (
              <button
                key={l.href}
                type="button"
                onClick={() => setI(n)}
                className={cn(
                  'inline-flex h-8 shrink-0 items-center rounded-full px-3 text-xs font-semibold transition-colors',
                  n === i ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                {l.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="px-1 text-sm font-semibold">{link.label}</span>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <Seg
            label="Device"
            value={device}
            onChange={setDevice}
            options={[
              { id: 'phone', label: <><IconDeviceMobile className="size-3.5" stroke={2} /> Phone</> },
              { id: 'desktop', label: <><IconDeviceDesktop className="size-3.5" stroke={2} /> Desktop</> },
            ]}
          />
          <button
            type="button"
            onClick={() => setK((n) => n + 1)}
            aria-label="Reload"
            className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <IconRefresh className="size-4" stroke={2} />
          </button>
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            aria-label="Open in a new tab"
            className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <IconArrowUpRight className="size-4" stroke={2} />
          </a>
        </div>
      </div>

      <div className="bg-background p-3 md:p-5">
        <div ref={boxRef} className="mx-auto w-full" style={{ maxWidth: device === 'phone' ? size.w : undefined }}>
          <div
            className={cn(
              'relative mx-auto overflow-hidden bg-background',
              device === 'phone' ? 'rounded-[28px] border-[6px] border-secondary' : 'rounded-xl border border-border',
            )}
            style={{ height: h + (device === 'phone' ? 12 : 28) }}
          >
            {device === 'desktop' ? (
              <div className="flex h-7 items-center gap-1.5 border-b border-border bg-card px-3">
                <span className="size-2.5 rounded-full bg-secondary" />
                <span className="size-2.5 rounded-full bg-secondary" />
                <span className="size-2.5 rounded-full bg-secondary" />
                <span className="ml-3 truncate font-mono text-[11px] text-muted-foreground">{link.href}</span>
              </div>
            ) : null}
            {near && scale ? (
              <iframe
                key={`${link.href}-${device}-${k}`}
                src={link.href}
                title={`${link.label} — live demo`}
                onLoad={() => setLoaded(true)}
                className="origin-top-left border-0"
                style={{ width: size.w, height: size.h, transform: `scale(${scale})` }}
              />
            ) : null}
            {!loaded ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="size-6 animate-spin rounded-full border-[2.5px] border-[color-mix(in_srgb,var(--foreground)_18%,transparent)] border-t-foreground" />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

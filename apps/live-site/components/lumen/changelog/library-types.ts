import type { ReactNode } from 'react'
import type { SiteVersionId } from '@/lib/lumen/site-versions-list'

/** One state of a component, rendered on its own. */
export type Variant = {
  label: string
  render: () => ReactNode
  /** Canvas width for this state (px); full width if omitted. */
  width?: number
}

/** A component as the library shows it: states, scenarios and code. */
export type Preview = {
  name: string
  /** New or Changed — set when the preview belongs to a change. */
  kind?: 'New' | 'Changed'
  file: string
  /** What it is, or what's new or different in it. */
  note: string
  /** States side by side. */
  variants?: Variant[]
  /** A single render with its own layout (gallery stories, launchers). */
  render?: () => ReactNode
  /** Scripted scenarios with controls (API, loading, failures, adding more). */
  scenarios?: { count: number; render: () => ReactNode }
  /** Usage snippet. */
  code?: string
  /** Opens over the page (modals, sheets, full-page effects) rather than sitting in the canvas. */
  overlay?: boolean
}

/** An element in the library: one component, in one site version. */
export type LibElement = {
  /** v1-cashier, v5-kmarketcard … — also its URL: /changelog/v1-cashier */
  id: string
  version: SiteVersionId
  group: string
  preview: Preview
  demoHref?: string
  /** DS ids of the changes that added or changed it, oldest first. */
  changes: string[]
}

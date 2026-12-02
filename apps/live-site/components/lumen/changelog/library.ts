import { CHANGES, type ChangeEntry } from '@/lib/changelog/entries'
import { SITE_VERSIONS, type SiteVersionId } from '@/lib/lumen/site-versions-list'
import { v5Elements } from './change-components'
import { V1_ELEMENTS, V1_GROUPS } from './library-v1'
import type { LibElement } from './library-types'

/** Everything the library shows, per site version: elements (isolated components) and changes (DS ids). */

export const ELEMENTS: LibElement[] = [...V1_ELEMENTS, ...v5Elements()]

export function elementById(id: string): LibElement | undefined {
  const key = id.toLowerCase()
  return ELEMENTS.find((e) => e.id === key)
}

export function elementsFor(version: SiteVersionId): LibElement[] {
  return ELEMENTS.filter((e) => e.version === version)
}

/** A change shows under its version; "all versions" changes show under every version. */
export function changesFor(version: SiteVersionId): ChangeEntry[] {
  return CHANGES.filter((c) => c.version === 'all' || c.version === version)
}

/** Home version of a change — where its link lands when nothing else is open. */
export function homeVersion(c: ChangeEntry): SiteVersionId {
  return c.version === 'all' ? 'v1' : c.version
}

export function groupsFor(version: SiteVersionId): string[] {
  const present = new Set(elementsFor(version).map((e) => e.group))
  const order: string[] = version === 'v1' ? [...V1_GROUPS] : [...new Set(CHANGES.map((c) => c.area as string))]
  return [...order.filter((g) => present.has(g)), ...[...present].filter((g) => !order.includes(g))]
}

export const VERSIONS = SITE_VERSIONS.map((v) => ({
  id: v.id as SiteVersionId,
  label: v.label as string,
  name: v.name as string,
  stage: v.id === 'v1' ? 'Live site' : 'Ideas',
}))

'use client'

import { useLayoutEffect, type ReactNode } from 'react'
import { LibraryApp } from '@/components/lumen/changelog/changelog-pages'
import { LibraryHosts } from '@/components/lumen/changelog/library-v1'

/**
 * /changelog — the demo library. The app lives in the layout so moving between items keeps the list,
 * filters and scroll; the pages only carry the URL (/changelog/DS-0014, /changelog/v1-cashier).
 */
export default function ChangelogLayout({ children }: { children: ReactNode }) {
  /* A tool page, not the site: skip the site's arrival logo. */
  useLayoutEffect(() => {
    document.getElementById('site-boot-loader')?.remove()
  }, [])
  return (
    <>
      <LibraryApp />
      {children}
      <LibraryHosts />
    </>
  )
}

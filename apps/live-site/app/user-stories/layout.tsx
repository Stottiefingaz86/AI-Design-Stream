'use client'

import { useLayoutEffect, type ReactNode } from 'react'
import { UserStoriesApp } from '@/components/lumen/user-stories/user-stories-app'

/**
 * /user-stories — what players need, section by section (DS-0031). The app lives in the layout so moving
 * between stories keeps the list, filters and scroll; the pages only carry the URL.
 */
export default function UserStoriesLayout({ children }: { children: ReactNode }) {
  /* A tool page, not the site: skip the site's arrival logo. */
  useLayoutEffect(() => {
    document.getElementById('site-boot-loader')?.remove()
  }, [])
  return (
    <>
      <UserStoriesApp />
      {children}
    </>
  )
}

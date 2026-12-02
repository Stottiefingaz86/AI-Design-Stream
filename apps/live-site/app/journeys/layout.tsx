'use client'

import type { ReactNode } from 'react'
import { JourneysApp } from '@/components/lumen/journeys/journeys-app'

/**
 * /journeys — journey maps, on their own (not part of the changelog). The app lives in the layout;
 * the pages only carry the URL (/journeys, /journeys/sign-up).
 */
export default function JourneysLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JourneysApp />
      {children}
    </>
  )
}

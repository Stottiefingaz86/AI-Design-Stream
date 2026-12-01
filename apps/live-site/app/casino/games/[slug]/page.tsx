'use client'

import { useParams } from 'next/navigation'
import { CasinoGameInfoPage } from '@/components/lumen/casino-game-info-page'

/** A game's info page: where logged-out players land when they open a game. */
export default function Page() {
  const params = useParams<{ slug: string }>()
  const slug = typeof params.slug === 'string' ? params.slug : ''
  return <CasinoGameInfoPage slug={slug} />
}

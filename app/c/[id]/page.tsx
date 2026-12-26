import type { Metadata } from 'next'
import { Game } from '../../game'
import { play } from '../../../lib/game'
import { storage } from '../../../lib/store'
import { challengeOg } from '../../../lib/share-text'

export const dynamic = 'force-dynamic'

async function viewOf(id: string) {
  try {
    const { view } = await play(storage(), { action: 'view', id })
    return view
  } catch {
    return undefined
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const view = await viewOf(id)
  if (!view) return { title: 'RoKo Challenge | India vs Zimbabwe ODI' }
  const { title, description } = challengeOg(view)
  return {
    title, description,
    openGraph: { title, description, type: 'website', siteName: 'RoKo Challenge', url: '/c/' + id },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function Challenge({ params }: { params: Promise<{ id: string }> }) {
  return <Game initialTime={Date.now()} id={(await params).id} />
}

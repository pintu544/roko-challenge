import type { Metadata } from 'next'
import { Board } from '../board'
export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'RoKo Open Board | India vs Zimbabwe ODI',
  description: 'Host nahi chahiye. Rohit + Kohli total guess daalo, India open board ranking dekho. No login, no paisa.',
  openGraph: { title: 'RoKo Open Board — seedha guess daalo', type: 'website', siteName: 'RoKo Challenge', url: '/board' },
}
export default async function Page({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  return <Board initialTime={Date.now()} initialDay={Number((await searchParams).day) || undefined}/>
}

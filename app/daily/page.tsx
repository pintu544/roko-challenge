import type { Metadata } from 'next'
import { Daily } from '../daily'
export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'RoKo Daily | Rohit + Kohli kitne runs the?',
  description: 'Har din ek purana ODI. Rohit + Kohli total guess karo, answer turant. Streak banao!',
  openGraph: { title: 'RoKo Daily — aaj ka match guess karo', type: 'website', siteName: 'RoKo Challenge', url: '/daily' },
}
export default function Page() { return <Daily/> }

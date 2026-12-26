import { ImageResponse } from 'next/og'
import { play } from '../../../lib/game'
import { storage } from '../../../lib/store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const alt = 'RoKo Challenge — Rohit + Kohli kitne runs?'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Per-challenge WhatsApp/social preview card: host guess is the hook,
// like a private-league invite card. Typographic only, no player photos.
export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let host = 'RoKo', runs: number | undefined, day = 3, city = 'Kolkata', count = 1
  let result: { actual: number; winner: { name: string; runs: number } } | undefined
  try {
    const { view } = await play(storage(), { action: 'view', id })
    host = view.host.name; runs = view.host.runs
    day = view.match.day; city = view.match.city; count = view.count
    result = view.result
  } catch { /* generic card */ }
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(180deg,#061432,#0a52cb 55%,#061432)', color: 'white', fontFamily: 'sans-serif', textAlign: 'center', padding: 40 }}>
        <div style={{ display: 'flex', fontSize: 44, fontWeight: 900, fontStyle: 'italic', color: '#ffac41' }}>RoKo Challenge</div>
        <div style={{ display: 'flex', fontSize: 30, marginTop: 10 }}>{`India vs Zimbabwe ODI · ${day} Jan 2027 · ${city}`}</div>
        <div style={{ display: 'flex', fontSize: 92, fontWeight: 900, fontStyle: 'italic', marginTop: 28 }}>Rohit + Kohli</div>
        <div style={{ display: 'flex', fontSize: 92, fontWeight: 900, fontStyle: 'italic', color: '#ffac41' }}>{result ? `${result.actual} runs` : 'kitne runs?'}</div>
        <div style={{ display: 'flex', fontSize: 40, marginTop: 26 }}>{result ? `Winner: ${result.winner.name} guess ${result.winner.runs}` : runs !== undefined ? `${host} ka guess: ${runs} runs · ${count} ${count === 1 ? 'pick' : 'picks'} in` : 'Closest jeetega!'}</div>
        <div style={{ display: 'flex', fontSize: 30, marginTop: 14, color: '#c0d5ff' }}>20 second mein guess daalo · no login · no paisa · closest jeetega</div>
      </div>
    ),
    size,
  )
}

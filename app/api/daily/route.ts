import { GameError, limit, validate } from '../../../lib/game'
import { dailyFor, grade, istDate } from '../../../lib/daily'
import { storage, update } from '../../../lib/store'
export const runtime = 'nodejs'
const headers = { 'Cache-Control': 'private, no-store' }
type Agg = { count: number }
export async function GET() {
  const { date, dayNumber, match } = dailyFor()
  let count = 0
  try {
    const raw = await storage().get('daily-' + date)
    if (raw) count = (JSON.parse(raw) as Agg).count
  } catch { /* count is decoration; question must still load */ }
  return Response.json({ date, dayNumber, count,
    question: { opponent: match.opponent, date: match.date, venue: match.venue, event: match.event } }, { headers })
}
export async function POST(request: Request) {
  try {
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
      throw new GameError('Send JSON.', 415)
    const reader = request.body?.getReader()
    if (!reader) throw new GameError('Missing request.')
    const chunks: Uint8Array[] = []; let size = 0
    while (true) { const c = await reader.read(); if (c.done) break
      size += c.value.byteLength
      if (size > 2048) { await reader.cancel(); throw new GameError('Request too large.', 413) }
      chunks.push(c.value) }
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    const pick = validate(data?.name, data?.runs)
    const store = storage()
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    await limit(store, ip || 'local')
    const today = istDate()
    const yesterday = new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10)
    const asked = typeof data?.date === 'string' && (data.date === today || data.date === yesterday)
      ? data.date : today
    const { date, dayNumber, match } = dailyFor(Date.now(), asked)
    const agg = await update<Agg>(store, 'daily-' + date,
      current => ({ count: (current?.count ?? 0) + 1 }), 3 * 86400)
    const actual = match.rohit + match.kohli
    const offBy = Math.abs(pick.runs - actual)
    return Response.json({ date, dayNumber, count: agg.count, name: pick.name,
      guess: pick.runs, rohit: match.rohit, kohli: match.kohli, actual, offBy,
      ...grade(offBy), match: { opponent: match.opponent, date: match.date,
        venue: match.venue, event: match.event, source: match.source } }, { headers })
  } catch (error) {
    const issue = error instanceof GameError ? error : error instanceof SyntaxError
      ? new GameError('Invalid request.') : new GameError('Storage unavailable. Please retry.', 503)
    return Response.json({ error: issue.message }, { status: issue.status, headers })
  }
}

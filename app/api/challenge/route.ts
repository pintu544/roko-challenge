import { GameError, limit, play } from '../../../lib/game'
import { storage } from '../../../lib/store'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' }
  try {
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json')
      throw new GameError('Send JSON.', 415)
    const reader = request.body?.getReader()
    if (!reader) throw new GameError('Missing request.')
    const chunks: Uint8Array[] = []
    let size = 0
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      size += chunk.value.byteLength
      if (size > 2048) {
        await reader.cancel()
        throw new GameError('Request too large.', 413)
      }
      chunks.push(chunk.value)
    }
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!data || typeof data !== 'object') throw new GameError('Invalid request.')
    const store = storage()
    if (data.action !== 'view') {
      const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      await limit(store, ip || 'local')
    }
    const token = request.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
    return Response.json(await play(store, data, token), { headers })
  } catch (error) {
    const issue = error instanceof GameError ? error : error instanceof SyntaxError
      ? new GameError('Invalid request.') : new GameError('Storage unavailable. Please retry.', 503)
    return Response.json({ error: issue.message }, { status: issue.status, headers })
  }
}

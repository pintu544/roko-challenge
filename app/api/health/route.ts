export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Uptime/keep-alive probe. Reports storage mode only, never secrets:
// 'redis' = persistent (January launch), 'file' = ephemeral demo storage.
export async function GET() {
  const redis = Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)
  return Response.json(
    { ok: true, storage: redis ? 'redis' : 'file', badge: true, time: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

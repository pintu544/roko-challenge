import type { Store } from './store.ts'

export type Headline = {title: string; url: string}
const key = 'buzz'
const sixHours = 6 * 3600
const params = {
  query: 'Rohit Kohli India Zimbabwe ODI', maxResults: 5,
  timeframe: '7d', region_language: 'IN:en',
}

export function parseNews(payload: unknown): Headline[] {
  if (!payload || typeof payload !== 'object') return []
  const {status,data} = payload as {status?:unknown;data?:unknown}
  if (status && status !== 'completed' || !Array.isArray(data)) return []
  const headlines: Headline[] = []
  for (const row of data) {
    const title = typeof row?.title === 'string' && row.title.trim()
    const link = row?.articleUrl ?? row?.url ?? row?.link
    if (!title || typeof link !== 'string' || !URL.canParse(link)) continue
    const url = new URL(link)
    if (!['http:','https:'].includes(url.protocol) || url.username || url.password) continue
    headlines.push({title,url:url.href})
    if (headlines.length === params.maxResults) break
  }
  return headlines
}

// Reserve the cache key before a paid request, including across server instances.
// A short empty entry also provides backoff on timeouts and failed jobs.
export async function buzz(store: Store, apiKey: string, send:typeof fetch = fetch): Promise<Headline[]> {
  if (!apiKey) return []
  try {
    const cached = await store.get(key)
    if (cached !== null) return JSON.parse(cached)
    if (!await store.swap(key,null,'[]',300)) return []
    const response = await send('https://api.mindcase.co/v1/data/google/news/run?wait=true', {
      method:'POST',cache:'no-store',redirect:'error',
      headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
      body:JSON.stringify({params}), signal:AbortSignal.timeout(65000),
    })
    if (!response.ok) return []
    const headlines = parseNews(await response.json())
    if (headlines.length) await store.swap(key,'[]',JSON.stringify(headlines),sixHours)
    return headlines
  } catch {return []}
}

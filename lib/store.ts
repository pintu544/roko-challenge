import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

export interface Store {
  get(key: string): Promise<string | null>
  swap(key: string, before: string | null, after: string, ttl?: number): Promise<boolean>
}

// Mutations can be retried after a concurrent write. Keep transforms side-effect free.
export async function update<T>(store: Store, key: string, transform: (current: T | null) => T, ttl?: number) {
  for (let attempt = 0; attempt < 16; attempt++) {
    const before = await store.get(key)
    const next = transform(before === null ? null : JSON.parse(before))
    if (await store.swap(key, before, JSON.stringify(next), ttl)) return next
    await sleep(Math.random() * 20)
  }
  throw new Error('Store busy')
}

export function fileStore(dir = join(process.cwd(), '.data')): Store {
  function path(key: string) {
    if (!/^[a-zA-Z0-9_-]+$/.test(key)) throw new Error('Invalid key')
    return join(dir, key + '.json')
  }
  async function get(key: string) {
    try {
      const row = JSON.parse(await readFile(path(key), 'utf8'))
      return row.expires && row.expires <= Date.now() ? null : row.value as string
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null
      throw err
    }
  }
  return {
    get,
    async swap(key, before, after, ttl) {
      await mkdir(dir, { recursive: true })
      const file = path(key)
      const lock = file + '.lock'
      try {
        await mkdir(lock)
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === 'EEXIST') return false
        throw err
      }
      try {
        if (await get(key) !== before) return false
        const expires = ttl ? Date.now() + ttl * 1000 : null
        const temp = join(lock, 'temp')
        await writeFile(temp, JSON.stringify({ value: after, expires }), { mode: 0o600 })
        await rename(temp, file)
        return true
      } finally {
        await rm(lock, { recursive: true, force: true })
      }
    },
  }
}

const compareAndSet = `
local old = redis.call('GET',KEYS[1])
if ARGV[1] == 'new' then
  if old then return 0 end
elseif old ~= ARGV[2] then return 0 end
redis.call('SET',KEYS[1],ARGV[3])
if tonumber(ARGV[4]) > 0 then redis.call('EXPIRE',KEYS[1],ARGV[4]) end
return 1`

export function redisStore(url: string, token: string): Store {
  async function command(args: (string | number)[]) {
    const response = await fetch(url, {
      method: 'POST', cache: 'no-store', redirect: 'error',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(args), signal: AbortSignal.timeout(6000),
    })
    if (!response.ok) throw new Error('Store unavailable')
    const body = await response.json()
    if (body.error || !('result' in body)) throw new Error('Store error')
    return body.result
  }
  return {
    get: key => command(['GET', 'roko:' + key]),
    async swap(key, before, after, ttl = 0) {
      return await command(['EVAL', compareAndSet, 1, 'roko:' + key,
        before === null ? 'new' : 'replace', before ?? '', after, ttl]) === 1
    },
  }
}

export function storage(): Store {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env
  if (url && token) return redisStore(url, token)
  if (url || token) throw new Error('Incomplete Redis configuration')
  return fileStore()
}

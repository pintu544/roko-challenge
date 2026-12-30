import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { matches, type Pick, type Result, type View } from './matches.ts'
import { update, type Store } from './store.ts'

export class GameError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

type Entry = Pick & { digest: string }
type Game = { day: number; picks: Entry[]; actual?:number; kind?: 'group' | 'vs' }
const hash = (s: string) => createHash('sha256').update(s).digest('hex')
const nameKey = (s: string) => s.toLowerCase().toUpperCase().normalize('NFKC')
const publicPick = ({ name, runs }: Entry): Pick => ({ name, runs })
function matchFor(day: unknown) {
  const match = matches.find(m => m.day === day)
  if (!match) throw new GameError('Choose a match.')
  return match
}

export function validate(name: unknown, runs: unknown): Pick {
  const clean = typeof name === 'string' ? name.normalize('NFKC').trim().replace(/\s+/gu, ' ') : ''
  if (!/[\p{L}\p{N}]/u.test(clean) || clean.length > 24 || /[\p{Cc}\p{Cf}\p{Cs}\p{Default_Ignorable_Code_Point}]/u.test(clean))
    throw new GameError('Use a nickname with letters or numbers, up to 24 characters.')
  if (typeof runs !== 'number' || !Number.isInteger(runs) || runs < 0 || runs > 400)
    throw new GameError('Guess a whole number from 0 to 400.')
  return { name: clean, runs }
}

// The persisted array is in acceptance order, including simultaneous guesses.
export function score(picks: Pick[], actual: number): Result {
  let winner = picks[0]
  let distance = Math.abs(winner.runs - actual)
  let tie = false
  for (const pick of picks.slice(1)) {
    const away = Math.abs(pick.runs - actual)
    if (away < distance) {
      winner = pick
      distance = away
      tie = false
    } else if (away === distance) tie = true
  }
  return { actual, winner: { name:winner.name, runs:winner.runs }, distance, tie }
}

function present(id: string, game: Game, token: string, now: number, central?: number): View {
  const actual = game.actual ?? central
  const match = matchFor(game.day)
  const digest = hash(token)
  const mine = game.picks.find(p => p.digest === digest)
  const view: View = { id, match, host: publicPick(game.picks[0]), kind: game.kind ?? 'group',
    count: game.picks.length, locked: now >= match.start }
  if (actual !== undefined) view.result = score(game.picks,actual)
  if (mine) {
    view.mine = mine.name
    view.ranking = game.picks.map(publicPick).sort((a,b) => actual !== undefined ? Math.abs(a.runs-actual)-Math.abs(b.runs-actual) : b.runs - a.runs)
  }
  return view
}

export async function centralActual(store: Store, day: number): Promise<number | undefined> {
  const raw = await store.get('result-' + day)
  if (!raw) return undefined
  const v = JSON.parse(raw)?.actual
  return typeof v === 'number' ? v : undefined
}
export async function play(store: Store, input: Record<string, unknown>, token = '', clock = Date.now) {
  const { action } = input
  const id = action === 'create' ? randomBytes(12).toString('hex') : input.id
  if (typeof id !== 'string' || !/^[0-9a-f]{24}$/.test(id)) throw new GameError('Challenge not found.', 404)
  const key = 'game-' + id
  if (action === 'view') {
    const raw = await store.get(key)
    if (!raw) throw new GameError('Challenge not found. Check the link.', 404)
    const game = JSON.parse(raw); return { view: present(id, game, token, clock(), await centralActual(store, game.day)) }
  }
  if (action === 'settle') {
    const { actual } = input
    if (typeof actual !== 'number' || !Number.isSafeInteger(actual) || actual < 0 || actual > 600)
      throw new GameError('Enter the combined total as a non-negative whole number.')
    const game = await update<Game>(store,key,current=>{
      if (!current) throw new GameError('Challenge not found.',404)
      if (current.picks[0].digest !== hash(token)) throw new GameError('Check your host token.',403)
      if (current.actual !== undefined) throw new GameError('Result already published. Refresh the challenge.',409)
      if (clock() < matchFor(current.day).start) throw new GameError('Wait until guesses close.',409)
      return {...current,actual}
    })
    return {view: present(id,game,token,clock())}
  }
  if (action !== 'create' && action !== 'guess') throw new GameError('Unknown action.')
  const credential = randomBytes(32).toString('hex')
  const pick = { ...validate(input.name, input.runs), digest: hash(credential) }
  const game = await update<Game>(store, key, current => {
    if (action === 'create' && current) throw new GameError('Try creating again.', 409)
    if (action === 'guess' && !current) throw new GameError('Challenge not found.', 404)
    const match = matchFor(current?.day ?? input.day)
    if (current?.actual !== undefined || clock() >= match.start) throw new GameError('Match started. Guesses are closed.', 409)
    const picks = current?.picks ?? []
    if (current?.kind === 'vs' && picks.length >= 2)
      throw new GameError('VS full hai — dono guesses lag gaye. Apna VS banao!', 409)
    if (picks.some(p => nameKey(p.name) === nameKey(pick.name)))
      throw new GameError('Nickname taken. Try a different one.', 409)
    return { day: match.day, kind: current?.kind ?? (action === 'create' && input.kind === 'vs' ? 'vs' : 'group'), picks: [...picks, pick] }
  })
  return { view: present(id, game, credential, clock()), token: credential }
}

export async function limit(store: Store, ip: string) {
  const minute = Math.floor(Date.now() / 60000)
  await update<{minute:number; count:number}>(store, 'rate-' + hash(ip), previous => {
    const count = previous?.minute === minute ? previous.count + 1 : 1
    if (count > 30) throw new GameError('Too many attempts. Try again in a minute.', 429)
    return { minute, count }
  }, 120)
}

// Public open board: one board per match day, no host. Cold traffic guesses
// directly; ranking unlocks after guessing. No user settle (central later).
export type BoardView = {
  day: number; count: number; locked: boolean; buckets: number[]
  mine?: string; myRuns?: number; ranking?: Pick[]; result?: Result
}
type Board = { picks: Entry[]; actual?: number }
const bucketOf = (runs: number) => Math.min(4, Math.floor(runs / 51))
function presentBoard(day: number, board: Board, token: string, now: number, central?: number): BoardView {
  const actual = board.actual ?? central
  const match = matchFor(day)
  const buckets = [0, 0, 0, 0, 0]
  for (const p of board.picks) buckets[bucketOf(p.runs)]++
  const view: BoardView = { day, count: board.picks.length, locked: now >= match.start, buckets }
  if (actual !== undefined && board.picks.length) view.result = score(board.picks, actual)
  const mine = board.picks.find(p => p.digest === hash(token))
  if (mine) {
    view.mine = mine.name; view.myRuns = mine.runs
    view.ranking = board.picks.map(publicPick).sort((a, b) => actual !== undefined ? Math.abs(a.runs-actual)-Math.abs(b.runs-actual) : b.runs - a.runs)
  }
  return view
}
export async function boardPlay(store: Store, input: Record<string, unknown>, token = '', clock = Date.now) {
  const match = matchFor(input.day)
  const key = 'board-' + match.day
  if (input.action === 'view') {
    const raw = await store.get(key)
    const board: Board = raw ? JSON.parse(raw) : { picks: [] }
    return { view: presentBoard(match.day, board, token, clock(), await centralActual(store, match.day)) }
  }
  if (input.action === 'settle') {
    const expected = process.env.ROKO_SETTLE_KEY
    if (!expected) throw new GameError('Central settle not configured.', 503)
    const given = typeof input.key === 'string' ? input.key : ''
    const a = Buffer.from(hash(given)), b = Buffer.from(hash(expected))
    if (!timingSafeEqual(a, b)) throw new GameError('Check settle key.', 403)
    const { actual } = input
    if (typeof actual !== 'number' || !Number.isSafeInteger(actual) || actual < 0 || actual > 600)
      throw new GameError('Enter the combined total as a non-negative whole number.')
    if (clock() < match.start) throw new GameError('Wait until guesses close.', 409)
    await update<{actual:number}>(store, 'result-' + match.day, current => {
      if (current) throw new GameError('Result already published. Refresh.', 409)
      return { actual }
    })
    const raw = await store.get(key)
    const board: Board = raw ? JSON.parse(raw) : { picks: [] }
    return { view: presentBoard(match.day, board, token, clock(), actual) }
  }
  if (input.action !== 'guess') throw new GameError('Unknown action.')
  if (clock() >= match.start) throw new GameError('Match started. Guesses are closed.', 409)
  const credential = randomBytes(32).toString('hex')
  const pick = { ...validate(input.name, input.runs), digest: hash(credential) }
  const board = await update<Board>(store, key, current => {
    if (clock() >= match.start) throw new GameError('Match started. Guesses are closed.', 409)
    const picks = current?.picks ?? []
    if (picks.some(p => nameKey(p.name) === nameKey(pick.name)))
      throw new GameError('Nickname taken. Try a different one.', 409)
    return { picks: [...picks, pick] }
  })
  return { view: presentBoard(match.day, board, credential, clock(), await centralActual(store, match.day)), token: credential }
}

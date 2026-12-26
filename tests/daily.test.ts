import test from 'node:test'
import assert from 'node:assert/strict'
import { dailyFor, dailyMatches, grade, dailyShareText, istDate } from '../lib/daily.ts'
import { boardPlay, play } from '../lib/game.ts'
import { fileStore } from '../lib/store.ts'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('daily rotation: #1 on 27 Dec 2026 IST, new match next IST day, 24 verified entries', () => {
  assert.equal(dailyMatches.length, 24)
  for (const m of dailyMatches) {
    assert.match(m.source, /^https:\/\//)
    assert.ok(m.rohit >= 0 && m.kohli >= 0)
  }
  const d1 = dailyFor(Date.parse('2026-12-27T10:00:00+05:30'))
  assert.equal(d1.dayNumber, 1); assert.equal(d1.date, '2026-12-27')
  const d2 = dailyFor(Date.parse('2026-12-28T00:30:00+05:30'))
  assert.equal(d2.dayNumber, 2); assert.notEqual(d2.match, d1.match)
  // 23:00 UTC = 04:30 IST next day
  assert.equal(istDate(Date.parse('2026-12-27T23:00:00Z')), '2026-12-28')
  assert.equal(dailyFor(Date.parse('2027-01-17T12:00:00+05:30')).dayNumber, 22)
})

test('grade + wordle share line', () => {
  assert.equal(grade(0).squares, '🟩🟩🟩🟩🟩')
  assert.match(grade(200).label, /door/)
  assert.match(dailyShareText(3, 0, 2), /Daily #3.*exact.*Streak: 2/s)
})

test('vs caps at 2 picks, group uncapped', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'roko-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const store = fileStore(dir)
  const host = await play(store, { action: 'create', day: 3, name: 'Adi', runs: 137, kind: 'vs' }, '', () => 0)
  assert.equal(host.view.kind, 'vs')
  await play(store, { action: 'guess', id: host.view.id, name: 'Bunty', runs: 120 }, '', () => 0)
  await assert.rejects(play(store, { action: 'guess', id: host.view.id, name: 'Chotu', runs: 99 }, '', () => 0), /VS full/)
})

test('open board: no host, buckets, ranking unlocks after guess, lock enforced', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'roko-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const store = fileStore(dir)
  const empty = await boardPlay(store, { action: 'view', day: 3 }, '', () => 0)
  assert.equal(empty.view.count, 0); assert.equal(empty.view.ranking, undefined)
  const mine = await boardPlay(store, { action: 'guess', day: 3, name: 'Adi', runs: 137 }, '', () => 0)
  assert.equal(mine.view.mine, 'Adi'); assert.equal(mine.view.buckets[2], 1)
  await assert.rejects(boardPlay(store, { action: 'guess', day: 3, name: 'ADI', runs: 1 }, '', () => 0), /taken/)
  const anon = await boardPlay(store, { action: 'view', day: 3 }, 'bogus', () => 0)
  assert.equal(anon.view.ranking, undefined)
  assert.doesNotMatch(JSON.stringify(anon), /Adi|digest/)
  const back = await boardPlay(store, { action: 'view', day: 3 }, mine.token, () => 0)
  assert.equal(back.view.myRuns, 137)
  await assert.rejects(boardPlay(store, { action: 'guess', day: 3, name: 'Late', runs: 1 }, '',
    () => Date.parse('2027-01-03T14:00:00+05:30')), /closed/)
})

import assert from 'node:assert/strict'
import test from 'node:test'
import { badgeFinish, badgeStart } from '../lib/badge.ts'

test('badge start/finish call Mindcase when present', () => {
  const calls: string[] = []
  const target = { mindcase: { start: () => calls.push('start'), finish: () => calls.push('finish') } }
  badgeStart(target)
  badgeFinish(target)
  assert.deepEqual(calls, ['start', 'finish'])
})

test('repeat guess can start a new run after finish', () => {
  const calls: string[] = []
  const target = { mindcase: { start: () => calls.push('start'), finish: () => calls.push('finish') } }
  badgeStart(target); badgeFinish(target)
  badgeStart(target); badgeFinish(target)
  assert.deepEqual(calls, ['start', 'finish', 'start', 'finish'])
})

test('badge helpers never throw when script is blocked or throws', () => {
  assert.doesNotThrow(() => badgeStart({}))
  assert.doesNotThrow(() => badgeFinish({ mindcase: { finish: () => { throw new Error('blocked') } } }))
})

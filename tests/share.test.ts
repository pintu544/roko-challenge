import assert from 'node:assert/strict'
import test from 'node:test'
import { matches, type View } from '../lib/matches.ts'
import { challengeOg, shareLinks, shareMessage, shareText } from '../lib/share-text.ts'

const base: View = {
  id: 'a'.repeat(24), match: matches[0], host: { name: 'Pintu', runs: 137 },
  count: 1, locked: false, kind: 'group' as const,
}
const link = 'https://roko-challenge.onrender.com/c/' + base.id

test('share message: personal stake, one link on last line (WhatsApp preview)', () => {
  const msg = shareMessage(base, link)
  assert.match(msg, /Mera guess: 137/)
  assert.match(msg, /Closest jeetega/)
  assert.match(msg, /no login, no paisa/)
  assert.equal(msg.split(link).length - 1, 1)
  assert.ok(msg.trimEnd().endsWith(link))
})

test('friend share shows own guess + host guess + pick count', () => {
  const view: View = { ...base, count: 5, mine: 'Rahul', ranking: [{ name: 'Rahul', runs: 121 }, base.host] }
  const msg = shareText(view)
  assert.match(msg, /Mera guess: 121/)
  assert.match(msg, /Pintu ka guess: 137/)
  assert.match(msg, /5 picks/)
})

test('result share names winner, actual and distance', () => {
  const view: View = { ...base, locked: true, result: { actual: 140, winner: { name: 'Pintu', runs: 137 }, distance: 3, tie: false } }
  const msg = shareMessage(view, link)
  assert.match(msg, /140 runs/)
  assert.match(msg, /Winner: Pintu/)
  assert.match(challengeOg(view).title, /Pintu wins/)
})

test('share links encode text and link correctly', () => {
  const links = shareLinks(base, link)
  for (const url of Object.values(links)) {
    assert.ok(!url.includes(' '), url)
    assert.ok(decodeURIComponent(url).includes(link), url)
  }
  assert.ok(links.whatsapp.startsWith('https://wa.me/?text='))
  assert.ok(links.telegram.startsWith('https://t.me/share/url?url='))
  assert.ok(links.x.startsWith('https://twitter.com/intent/tweet?text='))
})

test('per-challenge OG title carries host guess hook', () => {
  const og = challengeOg(base)
  assert.match(og.title, /Pintu ka guess: 137/)
  assert.match(og.description, /Kolkata/)
})

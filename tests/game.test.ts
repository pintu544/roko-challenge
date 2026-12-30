import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { play, validate, limit } from '../lib/game.ts'
import { fileStore } from '../lib/store.ts'
import { matches } from '../lib/matches.ts'

export async function setup(t: test.TestContext) {
  const dir = await mkdtemp(join(tmpdir(), 'roko-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const store = fileStore(dir)
  const host = await play(store, { action:'create', day:3, name:'Adi', runs:100 }, '', () => 0)
  const id = host.view.id
  return { store, host, id, guess: { id, action:'guess', name:'Bunty', runs:120 } }
}

test('only whole numbers and valid nicknames', () => {
  for (const runs of [-1,401,2.3,Infinity,NaN,null,'10',false]) assert.throws(() => validate('a',runs))
  for (const name of ['', '  ', 'a'.repeat(25), {}, '\u200b','A\ud83c','\u1160','Groß\ufe0f']) assert.throws(() => validate(name,1))
  assert.equal(validate(' a ',0).runs,0)
  assert.equal(validate('अनु',400).runs,400)
})

test('all three presets lock exactly at 14:00 IST', async t => {
  const {store} = await setup(t)
  for (const match of matches) {
    const start = Date.UTC(2027,0,match.day,8,30)
    const data = { action:'create', name:'Hi', runs:0, day:match.day }
    const game = await play(store,data,'',() => start-1)
    await assert.rejects(play(store,data,'',() => start), /closed/)
    await assert.rejects(play(store,{ ...data, name:'Jo', action:'guess', id:game.view.id },'',() => start), /closed/)
  }
})

test('concurrent duplicate, private picks and return visit', async t => {
  const {store, host, id, guess} = await setup(t)
  const both = await Promise.allSettled(['Bunty', '  BUNTY '].map(name =>
    play(store,{ ...guess, name },'',() => 0)))
  assert.equal(both.filter(x => x.status === 'fulfilled').length,1)
  await assert.rejects(play(store,{...guess,name:'adi'},'',() => 0), /taken/)
  const view = {action:'view',id}
  const anon = await play(store,view,'bogus')
  assert.equal(anon.view.count,2)
  assert.equal(anon.view.ranking,undefined)
  assert.doesNotMatch(JSON.stringify(anon),/bunty|digest|token/i)
  const own = await play(store,view,host.token)
  assert.deepEqual(own.view.ranking?.map(p => p.runs),[120,100])
  assert.equal(own.view.mine,'Adi')
  assert.equal(own.token,undefined)
  await play(store,{...guess,name:'Groß'},'',() => 0)
  await assert.rejects(play(store,{...guess,name:'GROẞ'},'',() => 0), /taken/)
})

test('local persistence, stale writes, traversal and rate limit', async t => {
  const {store} = await setup(t)
  assert.equal(await store.swap('demo',null,'one'),true)
  assert.equal(await store.swap('demo',null,'two'),false)
  assert.equal(await store.get('demo'),'one')
  await assert.rejects(store.get('../demo'))
  t.mock.timers.enable({apis:['Date'], now:10000})
  for(let i=0;i<30;i++) await limit(store,'example')
  await assert.rejects(limit(store,'example'),/Too many/)
  t.mock.timers.tick(60000)
  await limit(store,'example')
})

test('manual settlement requires the host, closes once, exposes only the winner publicly', async t => {
  const {store,host,id,guess} = await setup(t)
  const player = await play(store,guess,'',()=>1)
  const settle = { action:'settle', id, actual:110 }
  const after = () => matches[0].start + 1
  for(const token of ['',player.token]) await assert.rejects(play(store,settle,token,after),/token/)
  await assert.rejects(play(store,settle,host.token,()=>1),/close/)
  for(const actual of [-1,1.5,'',null]) await assert.rejects(play(store,{...settle,actual},host.token,after),/whole/)
  const result = await play(store,settle,host.token,after)
  assert.deepEqual(result.view.result,{actual:110,winner:{name:'Adi',runs:100},distance:10,tie:true})
  await assert.rejects(play(store,settle,host.token,after),/already/)
  const anon = await play(store,{id,action:'view'},'',after)
  assert.equal(anon.view.ranking,undefined)
  assert.deepEqual(anon.view.result,result.view.result)
  assert.doesNotMatch(JSON.stringify(anon),/digest|token|Bunty/i)
})

test('closest wins, exact hit resets earlier tie, equal guesses use first submission', async () => {
  const {score} = await import('../lib/game.ts')
  const picks = [100,120,112,112,110].map((runs,i)=>({name:String(i),runs}))
  assert.equal(score(picks,110).winner.name,'4')
  assert.equal(score(picks,110).tie,false)
  assert.equal(score(picks,112).winner.name,'2')
  assert.equal(score(picks,112).tie,true)
  assert.equal(score(picks,0).winner.runs,100)
})

test('central settle: key-gated, once, board+challenge same result', async t => {
  const { boardPlay } = await import('../lib/game.ts')
  const {store,host,id} = await setup(t)
  await boardPlay(store,{action:'guess',day:3,name:'BoardAdi',runs:100},'',()=>1)
  await boardPlay(store,{action:'guess',day:3,name:'BoardBunty',runs:130},'',()=>1)
  const after = () => matches[0].start + 1
  delete process.env.ROKO_SETTLE_KEY
  await assert.rejects(boardPlay(store,{action:'settle',day:3,actual:110,key:'x'},'',after),/not configured/)
  process.env.ROKO_SETTLE_KEY = 'test-key'
  await assert.rejects(boardPlay(store,{action:'settle',day:3,actual:110,key:'wrong'},'',after),/key/)
  await assert.rejects(boardPlay(store,{action:'settle',day:3,actual:110,key:'test-key'},'',()=>1),/close/)
  const r = await boardPlay(store,{action:'settle',day:3,actual:110,key:'test-key'},'',after)
  assert.equal(r.view.result?.actual,110)
  assert.equal(r.view.result?.winner.name,'BoardAdi')
  await assert.rejects(boardPlay(store,{action:'settle',day:3,actual:111,key:'test-key'},'',after),/already/)
  const anon = await boardPlay(store,{action:'view',day:3},'',after)
  assert.equal(anon.view.result?.actual,110)
  const chal = await play(store,{action:'view',id},host.token,after)
  assert.equal(chal.view.result?.actual,110)
  delete process.env.ROKO_SETTLE_KEY
})

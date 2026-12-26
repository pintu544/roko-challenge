import assert from 'node:assert/strict'
import test from 'node:test'
import fixture from '../fixtures/news.json' with {type:'json'}
import { buzz, parseNews } from '../lib/buzz.ts'
import { fileStore } from '../lib/store.ts'
import { mkdtemp,rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('parser only accepts headlines with safe article URLs',()=>{
  assert.deepEqual(parseNews(fixture),[
    {title:'Example headline A',url:'https://example.org/a'},
    {title:'Example headline B',url:'https://example.org/b'},
  ])
  for(const body of [null,{},'bad',{...fixture,status:'failed'}]) assert.deepEqual(parseNews(body),[])
  assert.equal(parseNews({data:Array(12).fill(fixture.data[0])}).length,5)
})

test('news uses exact POST, skips missing key, caches across readers for 6h and backs off errors',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'roko-news-'))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  t.mock.timers.enable({apis:['Date'],now:100})
  let calls=0
  const send:typeof fetch = async (url,init) => {
    calls++
    assert.equal(url,'https://api.mindcase.co/v1/data/google/news/run?wait=true')
    assert.equal(init?.method,'POST')
    assert.equal(new Headers(init?.headers).get('Authorization'),'Bearer fixture')
    assert.deepEqual(JSON.parse(String(init?.body)),{params:{query:'Rohit Kohli India Zimbabwe ODI',maxResults:5,timeframe:'7d',region_language:'IN:en'}})
    if (calls>1) throw Error('offline')
    return Response.json(fixture)
  }
  const read=(key='fixture')=>buzz(fileStore(dir),key,send)
  assert.deepEqual(await read(''),[])
  assert.equal(calls,0)
  assert.equal((await read()).length,2)
  t.mock.timers.tick(21599999)
  assert.equal((await read()).length,2)
  assert.equal(calls,1)
  t.mock.timers.tick(1)
  assert.deepEqual(await read(),[])
  assert.deepEqual(await read(),[])
  assert.equal(calls,2)
})

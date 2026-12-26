import assert from 'node:assert/strict'
import test from 'node:test'
import { parsePulse } from '../lib/pulse.ts'

test('pulse parser keeps safe real rows, filters non-cricket trends',()=>{
  const p=parsePulse({
    videos:{status:'completed',data:[{title:'Squad',videoUrl:'https://youtube.com/watch?v=1',channel:'AK',views:10,thumbnail:'https://i.ytimg.com/x.jpg'},{title:'bad',videoUrl:'javascript:alert(1)'}]},
    posts:{status:'completed',data:[{tweetText:'RoKo!',tweetUrl:'https://x.com/a/status/1',author:{handle:'a'},likes:3}]},
    trends:{status:'completed',data:[{trend:'#TeamIndia',trendUrl:'https://x.com/search?q=x'},{trend:'#Movies',trendUrl:'https://x.com/search?q=y'}]},
    reddit:{status:'completed',data:[{title:'Match &amp; hub',redditUrl:'https://reddit.com/r/Cricket/1',upvotes:14}]},
  })
  assert.equal(p.videos.length,1); assert.equal(p.posts[0].handle,'a')
  assert.deepEqual(p.trends.map(t=>t.trend),['#TeamIndia'])
  assert.equal(p.reddit[0].title,'Match & hub')
  assert.deepEqual(parsePulse({}),{videos:[],posts:[],trends:[],reddit:[]})
})

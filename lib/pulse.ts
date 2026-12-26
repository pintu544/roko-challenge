import type { Store } from './store.ts'

// Fan pulse: real Mindcase platform data, cached 6h in shared store.
// youtube/videos $0.0005/row, twitter/tweets $0.0004, twitter/trends $0.001
// (50 India rows = $0.05/refresh), reddit/posts $0.005. One refresh ~$0.09.
export type Video = {title:string;url:string;channel:string;views:number;thumbnail:string}
export type Post = {text:string;url:string;handle:string;likes:number}
export type Pulse = {videos:Video[];posts:Post[];trends:{trend:string;url:string}[];reddit:{title:string;url:string;upvotes:number}[]}
const empty:Pulse = {videos:[],posts:[],trends:[],reddit:[]}
const cacheKey = 'pulse:v1'
const sixHours = 6*3600
const cricket = /cricket|rohit|kohli|virat|india|zim|bcci|odi|#teamindia/i

function safeUrl(v:unknown):string {
  if (typeof v!=='string' || !URL.canParse(v)) return ''
  const u=new URL(v)
  return ['http:','https:'].includes(u.protocol) && !u.username && !u.password ? u.href : ''
}
const rows = (p:any)=> p && (!p.status || p.status==='completed') && Array.isArray(p.data) ? p.data : []

export function parsePulse(parts:Record<string,unknown>):Pulse {
  const videos = rows(parts.videos).flatMap((r:any)=>{
    const url=safeUrl(r?.videoUrl); if(!url||typeof r?.title!=='string') return []
    return [{title:r.title,url,channel:String(r.channel??''),views:Number(r.views)||0,thumbnail:safeUrl(r.thumbnail)}]
  }).slice(0,4)
  const posts = rows(parts.posts).flatMap((r:any)=>{
    const url=safeUrl(r?.tweetUrl??r?.url??r?.postUrl); const text=r?.tweetText??r?.text??r?.fullText??r?.content
    if(!url||typeof text!=='string'||!text.trim()) return []
    return [{text:text.slice(0,240),url,handle:String(r.author?.handle??r.handle??''),likes:Number(r.likes)||0}]
  }).slice(0,4)
  const trends = rows(parts.trends).flatMap((r:any)=>{
    const url=safeUrl(r?.trendUrl); if(!url||typeof r?.trend!=='string'||r.isPromoted) return []
    return cricket.test(r.trend) ? [{trend:r.trend,url}] : []
  }).slice(0,6)
  const reddit = rows(parts.reddit).flatMap((r:any)=>{
    const url=safeUrl(r?.redditUrl); if(!url||typeof r?.title!=='string') return []
    return [{title:r.title.replace(/&amp;/g,'&'),url,upvotes:Number(r.upvotes)||0}]
  }).slice(0,4)
  return {videos,posts,trends,reddit}
}

const jobs:[string,object][] = [
  ['videos',{query:'Rohit Kohli India Zimbabwe ODI',maxResults:4}],
  ['posts',{query:'Rohit Kohli India Zimbabwe',maxResults:4}],
  ['trends',{locations:['India']}],
  ['reddit',{urls:'r/Cricket',maxResults:4,sortBy:'hot'}],
]
const ids:Record<string,string> = {videos:'youtube/videos',posts:'twitter/tweets',trends:'twitter/trends',reddit:'reddit/posts'}

export async function pulse(store:Store,apiKey:string,send:typeof fetch=fetch):Promise<Pulse> {
  if(!apiKey) return empty
  try {
    const cached = await store.get(cacheKey)
    if(cached!==null) return JSON.parse(cached)
    if(!await store.swap(cacheKey,null,JSON.stringify(empty),300)) return empty
    const parts:Record<string,unknown>={}
    for(const [name,params] of jobs) {
      try {
        const res = await send(`https://api.mindcase.co/v1/data/${ids[name]}/run?wait=true`,{
          method:'POST',cache:'no-store',redirect:'error',
          headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
          body:JSON.stringify({params}),signal:AbortSignal.timeout(65000)})
        if(res.ok) parts[name]=await res.json()
      } catch {}
    }
    const result = parsePulse(parts)
    if(result.videos.length||result.posts.length||result.reddit.length)
      await store.swap(cacheKey,JSON.stringify(empty),JSON.stringify(result),sixHours)
    return result
  } catch { return empty }
}

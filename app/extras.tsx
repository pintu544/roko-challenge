'use client'
import { useState,useEffect } from 'react'
import type { Headline } from '../lib/buzz'
import type { Pulse } from '../lib/pulse'

function useJson<T>(url:string,initial:T):T {
  const [data,setData]=useState<T>(initial)
  useEffect(()=>{
    const c=new AbortController()
    fetch(url,{signal:c.signal}).then(r=>r.ok?r.json():initial)
      .then(v=>{if(v) setData(v)}).catch(()=>{})
    return ()=>c.abort()
  },[url]) // eslint-disable-line
  return data
}
const views=(n:number)=>n>=1e6?(n/1e6).toFixed(1)+'M views':n>=1e3?Math.round(n/1e3)+'K views':n+' views'

export function Buzz() {
  const news=useJson<Headline[]>('/api/buzz',[])
  if(!Array.isArray(news)||!news.length) return null
  return <section className="buzz">
    <h2><span className="live-dot" aria-hidden="true"/>Match buzz</h2>
    {news.map((item,i)=><a href={item.url} key={i} rel="noreferrer">
      <span>{item.title}</span><b aria-hidden="true">›</b></a>)}
  </section>
}

export function FanPulse() {
  const p=useJson<Pulse>('/api/pulse',{videos:[],posts:[],trends:[],reddit:[]})
  if(!p||(!p.videos?.length&&!p.posts?.length&&!p.reddit?.length)) return null
  return <section className="buzz pulse">
    <h2><span className="live-dot" aria-hidden="true"/>Fan pulse</h2>
    {p.trends?.length>0 && <div className="trend-row" aria-label="Cricket trending on X in India">
      {p.trends.map((t,i)=><a className="trend-chip" href={t.url} key={i} rel="noreferrer">𝕏 {t.trend}</a>)}
    </div>}
    {p.videos?.map((v,i)=><a className="video-card" href={v.url} key={'v'+i} rel="noreferrer">
      {v.thumbnail && <img src={v.thumbnail} alt="" loading="lazy" width="112" height="63"/>}
      <span><strong>{v.title}</strong><small>▶ {v.channel} · {views(v.views)}</small></span></a>)}
    {p.posts?.map((t,i)=><a href={t.url} key={'t'+i} rel="noreferrer">
      <span><strong>𝕏 @{t.handle}</strong><br/>{t.text}</span><b aria-hidden="true">›</b></a>)}
    {p.reddit?.map((r,i)=><a href={r.url} key={'r'+i} rel="noreferrer">
      <span><strong>r/Cricket</strong> · ▲ {r.upvotes}<br/>{r.title}</span><b aria-hidden="true">›</b></a>)}
  </section>
}

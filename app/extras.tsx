'use client'
import { useState,useEffect } from 'react'
import type { Headline } from '../lib/buzz'

export function Buzz() {
  const [news,setNews] = useState<Headline[]>([])
  useEffect(()=>{
    const controller = new AbortController()
    fetch('/api/buzz',{signal:controller.signal})
      .then(response=>response.ok ? response.json():[])
      .then(rows=>{ if(Array.isArray(rows)) setNews(rows) })
      .catch(()=>{})
    return ()=>controller.abort()
  },[])
  if(!news.length) return null
  return <section className="buzz">
    <h2>Match buzz</h2>
    {news.map((item,i)=><a href={item.url} key={i} rel="noreferrer">{item.title}</a>)}
  </section>
}

'use client'
import { useState } from 'react'
import type { View } from '../lib/matches'

export function Copy({text, label}: {text:string;label:string}) {
  const [status, set] = useState('')
  return <>
    <button type="button" className="secondary" onClick={async () => {
      try { await navigator.clipboard.writeText(text); set('Copied!'); setTimeout(()=>set(''),2500) }
      catch { set('Select and copy the text below.') }
    }}>{label}</button>
    <span role="status">{status}</span>
    {status.startsWith('Select') && <textarea readOnly aria-label={label} value={text} onFocus={e=>e.target.select()}/>}
  </>
}

async function download(view:View, link:string) {
  const {match,host,result} = view
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1080
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const font = getComputedStyle(document.body).fontFamily
  const sky = ctx.createLinearGradient(0,0,0,1080)
  sky.addColorStop(0,'#061432')
  sky.addColorStop(.5,'#0a52cb')
  sky.addColorStop(1,'#061432')
  ctx.fillStyle=sky
  ctx.fillRect(0,0,1080,1080)
  ctx.textAlign='center'
  function line(text:string,y:number,size:number,color='#fff',weight=800) {
    ctx!.fillStyle=color
    ctx!.font=`${weight>700?'italic ':''}${weight} ${size}px ${font}`
    ctx!.fillText(text,540,y,980)
  }
  line('45 + 18',466,335,'#ffffff16',900)
  line('RoKo Challenge',112,66,'#ffac41',900)
  line(`India vs Zimbabwe ODI  ·  ${match.day} Jan 2027  ·  ${match.city}`,194,39,'white',600)
  line('Rohit + Kohli',365,120,'white',900)
  line(result ? result.actual+' runs' : 'kitne runs?',493,126,'#ffac41',900)
  line(result?'Winner · '+result.winner.name:host.name+' ka guess',661,78)
  line(result ? `Guess: ${result.winner.runs} · ${result.distance} away` : host.runs+' runs',764,72)
  line(result ? 'Manual result by host'+(result.tie?' · Earliest guess won the tie':'') : 'Closest jeetega! Guess before 2 PM IST.',910,42,'#ffac41',700)
  line(link,1000,33,'white',500)
  const a=document.createElement('a')
  a.download='roko-'+(result?'result':'challenge')+'.png'
  a.href=canvas.toDataURL('image/png')
  a.click()
}

export function Share({view,created}: {view:View;created:boolean}) {
  const {match,host,id,result} = view
  const [failed,setFailed] = useState(false)
  const link = location.origin + '/c/' + id
  const detail = result
    ? `Rohit + Kohli: ${result.actual} runs (host-entered). Winner: ${result.winner.name}! Guess: ${result.winner.runs}, ${result.distance} away.${result.tie?' Tie! Earliest guess wins.':''}`
    : view.locked ? 'Guesses locked. Result coming after the match.'
    : `Rohit + Kohli total kitne runs? ${host.name} ka guess: ${host.runs}. Closest jeetega!`
  const message = `🏏 RoKo Challenge${result?' result':''}! India vs Zimbabwe, ${match.day} Jan 2027, ${match.city} ODI\n${detail}\n${link}`
  return <section className="share">
    <a className="primary" href={'https://wa.me/?text='+encodeURIComponent(message.replace(/\p{Cs}/gu,'�'))}>
      {result?'Share result on WhatsApp':'Share on WhatsApp'}
    </a>
    <Copy text={message} label="Copy text"/>
    {(!view.locked||result) && <button type="button" className="secondary" onClick={()=>download(view,link).catch(()=>setFailed(true))}>Download {result?'result':'challenge'} card</button>}
    {failed && <p role="alert">Download unavailable. Use Copy text.</p>}
    <a className="link" href={link}>{link}</a>
    {created && <a className="secondary open" href={link}>Open challenge</a>}
  </section>
}

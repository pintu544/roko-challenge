'use client'
import { useState } from 'react'
import type { View } from '../lib/matches'
import { shareLinks, shareMessage, shareText } from '../lib/share-text'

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

async function cardFile(view:View, link:string): Promise<File> {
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
  const blob = await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Canvas unavailable')),'image/png'))
  return new File([blob],'roko-'+(result?'result':'challenge')+'.png',{type:'image/png'})
}

async function download(view:View, link:string) {
  const file = await cardFile(view,link)
  const a=document.createElement('a')
  a.download=file.name
  a.href=URL.createObjectURL(file)
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}

export function Share({view,created}: {view:View;created:boolean}) {
  const {id,result} = view
  const [failed,setFailed] = useState(false)
  const [note,setNote] = useState('')
  const link = location.origin + '/c/' + id
  const message = shareMessage(view, link)
  const links = shareLinks(view, link)
  const heading = result ? 'Result group ko bhejo 🏆'
    : created ? 'Challenge ready — group ko bhejo 👇'
    : view.mine ? 'Doston ko challenge karo 👇' : 'Group ko bhejo 👇'
  async function nativeShare() {
    // Text without the link + url separately: avoids duplicate links in
    // WhatsApp/Telegram/X targets of the native share sheet.
    const data = { title:'RoKo Challenge', text:shareText(view), url:link }
    if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      try { await navigator.share(data); return }
      catch (e) { if (e instanceof Error && e.name==='AbortError') return }
    }
    try { await navigator.clipboard.writeText(message); setNote('Copied! Group mein paste karo.') }
    catch { setNote('Copy nahi hua — neeche wala link copy karo.') }
  }
  async function shareCard() {
    try {
      const file = await cardFile(view, link)
      const data = { files:[file], text:message }
      if (navigator.share && navigator.canShare?.(data)) {
        try { await navigator.share(data); return }
        catch (e) { if (e instanceof Error && e.name==='AbortError') return }
      }
      await download(view, link)
      setNote('Card download ho gaya — WhatsApp mein photo ki tarah bhejo.')
    } catch { setFailed(true) }
  }
  return <section className="share">
    <h3>{heading}</h3>
    <a className="primary" href={links.whatsapp} target="_blank" rel="noreferrer">
      {result?'Share result on WhatsApp':'WhatsApp par bhejo'}
    </a>
    <div className="share-row">
      <button type="button" className="secondary" onClick={nativeShare}>Share…</button>
      <Copy text={link} label="Copy link"/>
    </div>
    <div className="share-row">
      <a className="secondary open" href={links.telegram} target="_blank" rel="noreferrer">Telegram</a>
      <a className="secondary open" href={links.x} target="_blank" rel="noreferrer">X par post</a>
    </div>
    {(!view.locked||result) && <button type="button" className="secondary" onClick={shareCard}>Share {result?'result':'challenge'} card 🖼️</button>}
    {note && <p role="status">{note}</p>}
    {failed && <p role="alert">Card unavailable. Use Copy link.</p>}
    <a className="link" href={link}>{link}</a>
    {created && <a className="secondary open" href={link}>Open challenge</a>}
  </section>
}

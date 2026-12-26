'use client'
import { useState, useEffect, useRef, type FormEvent } from 'react'
import { matches, type View } from '../lib/matches'
import { Share, Copy } from './share'
import { Buzz } from './extras'
import { badgeFinish, badgeStart } from '../lib/badge'

async function request(body:object, token=''):Promise<{view:View;token?:string}> {
  const response = await fetch('/api/challenge', {method:'POST',
    headers:{'Content-Type':'application/json', ...(token && {Authorization:'Bearer '+token})},
    body:JSON.stringify(body)})
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}
const key = (id:string) => 'roko:' + id
const failure = (e:unknown) => e instanceof Error && !(e instanceof TypeError || e instanceof SyntaxError)
  ? e.message : 'Couldn’t connect. Check your network and retry.'

function Question() {
  return <div className="question">
    <div className="scorebug" aria-label="India versus Zimbabwe, ODI series, guesses lock 2 PM IST">
      <span className="chip ind">IND</span><span className="vs">vs</span><span className="chip zim">ZIM</span>
      <span className="bug-meta">ODI series · 3 / 6 / 9 Jan</span>
      <span className="bug-lock">Lock 2 PM IST</span>
    </div>
    <h1>Rohit <span>+</span> Kohli<br/><strong>kitne runs?</strong></h1>
    <div className="duel" aria-hidden="true">
      <div className="player"><b>45</b><span>ROHIT</span><small>Opener</small></div>
      <div className="plus">+</div>
      <div className="player kohli"><b>18</b><span>KOHLI</span><small>No. 3</small></div>
      <div className="plus eq">=</div>
      <div className="player total"><b>?</b><span>TOTAL</span><small>Closest jeetega</small></div>
    </div>
  </div>
}

function Fields() {
  const [runs,setRuns] = useState('')
  function step(n:number) {
    setRuns(String(Math.max(0,Math.min(400,Number(runs || 0)+n))))
  }
  return <>
    <label htmlFor="name">Nickname</label>
    <div className="name input">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-1a7.5 5.5 0 0 1 15 0v1" strokeLinecap="round"/></svg>
      <input name="name" id="name" placeholder="Apna naam likho" autoComplete="nickname" maxLength={24} required/>
    </div>
    <label htmlFor="runs">Tumhara guess? <small>0–400 runs</small></label>
    <div className="quick" role="group" aria-label="Quick guess">
      {[80,110,137,160,200].map(n=><button type="button" key={n}
        className={runs===String(n)?'on':''} aria-pressed={runs===String(n)}
        onClick={()=>setRuns(String(n))}>{n}</button>)}
    </div>
    <div className="input counter">
      <button type="button" aria-label="Subtract a run" onClick={()=>step(-1)}>−</button>
      <input name="runs" id="runs" type="number" min={0} max={400} step={1} inputMode="numeric" placeholder="0" value={runs} onChange={e=>setRuns(e.target.value)} required/>
      <button type="button" aria-label="Add a run" onClick={()=>step(1)}>+</button>
    </div>
  </>
}

function Ranking({view}:{view:View}) {
  const rows = view.ranking ?? []
  const podium = rows.slice(0,3)
  return <section className="ranking">
    <h2>Group ranking <small>{view.count} picks</small></h2>
    {podium.length>1 && <div className="podium">
      {[podium[1],podium[0],podium[2]].filter(Boolean).map(p=>{
        const rank = rows.indexOf(p)+1
        return <div className={'pod p'+rank} key={p.name}>
          {rank===1 && <svg className="crown" width="26" height="18" viewBox="0 0 26 18" aria-hidden="true"><path fill="#ffac41" d="M2 16 0 4l7 5 6-8 6 8 7-5-2 12z"/></svg>}
          <b>{p.runs}</b><span>{p.name}</span><i>#{rank}</i>
        </div>})}
    </div>}
    {rows.map((p,i)=><div className={view.mine===p.name?'row mine':'row'} key={p.name}>
      <span><em className="rank">{i+1}</em>{p.name}{p.name===view.mine && ' (you)'}{p.name===view.host.name && ' · Host'}</span>
      <b>{p.runs} <small>runs</small></b></div>)}
  </section>
}

export function Game({id,initialTime}:{id?:string;initialTime:number}) {
  const [now,setNow] = useState(initialTime)
  const [day,setDay] = useState(matches.find(m=>m.start>initialTime)?.day ?? 9)
  const [view,setView] = useState<View>()
  const [token,setToken] = useState('')
  const [error,setError] = useState('')
  const [warning,setWarning] = useState('')
  const [busy,setBusy] = useState(false)
  const badgeStarted = useRef(false)
  // Mindcase records finish-start duration and needs its bot check to pass.
  // Starting only at submit made the run just the API time (sub-second),
  // which reads as a bot. Start when the person first touches the form.
  function startBadge() {
    if (badgeStarted.current) return
    badgeStarted.current = true
    badgeStart()
  }
  useEffect(()=>{
    const mounted = performance.now()
    const tick = () => {
      const now = initialTime + performance.now() - mounted
      setNow(now)
      setDay(d=>matches.find(m=>m.day >= d && m.start > now)?.day ?? d)
    }
    tick()
    const timer = setInterval(tick,1000)
    if(id) {
      let saved = ''
      try { saved = localStorage.getItem(key(id)) || '' } catch {}
      setToken(saved)
      request({action:'view',id},saved).then(r=>setView(r.view)).catch(e=>setError(failure(e)))
    }
    return ()=>clearInterval(timer)
  },[id,initialTime])
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (busy) return
    startBadge()
    setBusy(true)
    setError('')
    try {
      const result = await request({action:id?'guess':'create',day,id,
        runs:Number(form.get('runs')),name:form.get('name')})
      if (result.token) {
        setToken(result.token)
        try { localStorage.setItem(key(result.view.id),result.token) }
        catch { setWarning('Browser storage blocked. Your access won’t survive a reload. Save your token.') }
      }
      setView(result.view)
      // Finish once the result/ranking is on screen, not in the submit tick.
      setTimeout(badgeFinish, 1000)
      if (!id) history.replaceState(null,'','/c/'+result.view.id)
      window.scrollTo(0,0)
    } catch(e) { setError(failure(e)) }
    finally { setBusy(false) }
  }
  async function publish(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !view) return
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    const credential = String(form.get('credential') ?? token).trim()
    try {
      const {view:final} = await request({action:'settle',id,actual:Number(form.get('actual'))},credential)
      setView(final)
      window.scrollTo(0,0)
    } catch(e) { setError(failure(e)) }
    finally {setBusy(false)}
  }
  const isHost = view && view.mine===view.host.name
  const result = view?.result
  const closed = view ? view.locked || now>=view.match.start : now>=matches[2].start
  return <>
    <Question/>
    <section className="sheet">
      {id && !view ? error ? <><p role="alert">{error}</p><a href="/">Create a challenge</a></> : <p role="status">Loading challenge…</p> :
      <>
        {view && <div className="summary">
          <h2>{id ? `${view.match.day} Jan · ${view.match.city}` : 'Challenge ready!'}</h2>
          <p>{id ? view.match.odi+' ODI · 2027' : view.match.day+' Jan 2027 · '+view.match.city} · 2 PM IST</p>
          <div className="row"><span>{view.host.name} · Host guess</span><b>{view.host.runs} runs</b></div>
        </div>}
        {warning && <p role="alert">{warning}</p>}
        {!view?.mine && !closed && <form method="post" onSubmit={submit} onFocus={startBadge} onInput={startBadge} onPointerDown={startBadge}>
          {!id && <fieldset>
            <legend>Choose match</legend>
            <div className="presets">{matches.map(m=><label key={m.day}>
              <input type="radio" name="day" value={m.day} checked={day===m.day}
                onChange={()=>setDay(m.day)} disabled={now>=m.start}/>
              <span><b>{m.day} Jan</b>{m.city}</span>
            </label>)}</div>
            <div className="time"><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 5v5l3 2"/></svg>Guesses lock at 2 PM IST on match day</div>
          </fieldset>}
          <Fields/>
          {id && <p className="teaser">Ranking locked · {view?.count} {view?.count===1?'pick':'picks'} · Guess to unlock</p>}
          {error && <p role="alert">{error}</p>}
          <div className={id?'sticky':'submit'}>
            <button className="primary" disabled={busy}>{busy?'Saving…':id?'Lock my guess':'Create challenge'}
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
            </button>
          </div>
        </form>}
        {closed && !result && <p>Guesses closed. {view ? 'Waiting for the host’s result.' : 'All three matches have started.'}</p>}
        {view && id && !result && (isHost || closed) && <details className="settle" open={!!isHost}>
          <summary>{isHost?'Host controls':'Are you the host?'}</summary>
          <p>Manual result · Enter Rohit + Kohli’s combined runs after the match. You can publish only once.</p>
          {closed ? <form method="post" onSubmit={publish} aria-label="Manual result">
            {!isHost && <><label htmlFor="credential">Host token</label>
            <div className="input name"><input type="password" autoComplete="off" id="credential" name="credential" required/></div></>}
            <label htmlFor="actual">Actual total runs</label>
            <div className="input name"><input id="actual" name="actual" required inputMode="numeric" type="number" min={0} step={1}/></div>
            {error && <p role="alert">{error}</p>}
            <button className="primary submit" disabled={busy}>{busy?'Saving…':'Publish result'}</button>
          </form> : <p>Opens at 2 PM IST on match day.</p>}
        </details>}
        {result && <section className="result">
          <h2>{result.winner.name} wins!</h2>
          <strong>{result.actual} runs</strong>
          <p>Rohit + Kohli · Entered manually by the host</p>
          <b>Winning guess: {result.winner.runs} · {result.distance===0?'Exact hit!':result.distance+' away'}</b>
          {result.tie && <p>Tie! Earliest guess wins.</p>}
        </section>}
        {view && (!id || warning) && <>
          <div className="secret"><b>{id?'Player':'Host'} token · shown once</b>
            <p>Save privately. {id?'':'You’ll need it to publish the result on another device.'}</p>
            <code>{token}</code><Copy label="Copy token" text={token}/>
          </div>
        </>}
        {view && result && <Share view={view} created={false}/>}
        {view?.mine && <p className="teaser">Guess locked ✓ Keep this page open a few seconds — badge verification runs in the background. If a check box appears at bottom-right, tap it.</p>}
        {view && id && view.mine && <Ranking view={view}/>}
        {view && !result && <Share view={{...view,locked:closed}} created={!id}/>}
        {view && id && view.mine && !isHost && <a className="secondary" href="/">Apna group challenge banao →</a>}
        {view && id && <button className="secondary" onClick={()=>location.reload()}>Refresh challenge</button>}
      </>}
    </section>
    <Buzz/>
  </>
}

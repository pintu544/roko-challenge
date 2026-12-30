'use client'
import { useState, useEffect, useRef, type FormEvent } from 'react'
import { matches } from '../lib/matches'
import type { BoardView } from '../lib/game'
import { Fields } from './game'
import { Copy } from './share'
import { badgeFinish, badgeStart } from '../lib/badge'

const BUCKETS = ['0–50', '51–101', '102–152', '153–203', '204+']
async function request(body: object, token = ''): Promise<{ view: BoardView; token?: string }> {
  const res = await fetch('/api/board', { method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(body) })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error)
  return data
}

export function Board({ initialTime, initialDay }: { initialTime: number; initialDay?: number }) {
  const [now, setNow] = useState(initialTime)
  const [day, setDay] = useState(matches.some(m => m.day === initialDay) ? initialDay! : matches.find(m => m.start > initialTime)?.day ?? 9)
  const [view, setView] = useState<BoardView>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const started = useRef(false)
  function startBadge() { if (!started.current) { started.current = true; badgeStart() } }
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t) }, [])
  useEffect(() => {
    let live = true
    let saved = ''
    try { saved = localStorage.getItem('roko:board-' + day) || '' } catch {}
    request({ action: 'view', day }, saved).then(r => { if (live) setView(r.view) })
      .catch(() => { if (live) setError('Board load nahi hua. Retry karo.') })
    return () => { live = false }
  }, [day])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    startBadge(); setBusy(true); setError('')
    const form = new FormData(event.currentTarget)
    try {
      const submittedDay = day
      const r = await request({ action: 'guess', day: submittedDay, name: form.get('name'), runs: Number(form.get('runs')) })
      if (r.token) try { localStorage.setItem('roko:board-' + submittedDay, r.token) } catch {}
      setView(r.view)
      requestAnimationFrame(() => requestAnimationFrame(() => { badgeFinish(); started.current = false }))
      window.scrollTo(0, 0)
    } catch (e) { setError(e instanceof Error ? e.message : 'Connect nahi hua. Retry karo.') }
    finally { setBusy(false) }
  }
  const match = matches.find(m => m.day === day)!
  const locked = now >= match.start
  const next = matches.find(m => m.start > now && m.day !== day)
  const max = Math.max(1, ...(view?.buckets ?? [0]))
  const link = (typeof location !== 'undefined' ? location.origin : '') + '/board?day=' + day
  const message = `🏏 RoKo Open Board! India vs Zimbabwe ODI, ${day} Jan, ${match.city}\nRohit + Kohli total kitne runs? Mera guess: ${view?.myRuns}. ${view?.count} picks ho gaye. Closest jeetega!\nNo login, no paisa 😎 Lock: match day 2 PM IST.\n👇 ${link}`
  return <>
    <div className="question">
      <div className="scorebug"><span className="chip ind">IND</span><span className="vs">vs</span>
        <span className="chip zim">ZIM</span><span className="bug-meta">Open board · sabke liye</span>
        <span className="bug-lock">Lock 2 PM IST</span></div>
      <h1>India <strong>Open Board</strong></h1>
      <p className="daily-q">Host nahi chahiye — seedha guess daalo,<br/>poori India ke saath ranking dekho.</p>
    </div>
    <section className="sheet">
      <fieldset onPointerDown={startBadge}><legend>Choose match</legend>
        <div className="presets">{matches.map(m => <label key={m.day}>
          <input type="radio" name="day" value={m.day} checked={day === m.day}
            onChange={() => setDay(m.day)}/>
          <span><b>{m.day} Jan</b>{m.city}</span></label>)}</div>
      </fieldset>
      {view && <div className="buckets" aria-label="Guess distribution">
        <p className="teaser">{view.count} {view.count === 1 ? 'pick' : 'picks'} · log kahan guess kar rahe hain:</p>
        {view.buckets.map((n, i) => <div className="bucket" key={i}>
          <span>{BUCKETS[i]}</span><div className="bar"><i style={{ width: (n / max * 100) + '%' }}/></div><b>{n}</b>
        </div>)}
      </div>}
      {error && <p role="alert">{error}</p>}
      {!view?.mine && !locked && <form method="post" onSubmit={submit}
        onFocus={startBadge} onInput={startBadge} onPointerDown={startBadge}>
        <Fields/>
        <div className="submit"><button className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Board par guess lagao →'}</button></div>
      </form>}
      {locked && !view?.mine && <div className="rescue">
        <p><b>Guesses closed 🔒</b> Ye match lock ho gaya.</p>
        <a className="primary open" href="/daily">RoKo Daily khelo — answer turant →</a>
        {next && <button className="secondary" onClick={() => setDay(next.day)}>
          Agla match board: {next.day} Jan {next.city} →</button>}
      </div>}
      {view?.result && <p className="teaser" role="status">Result: Rohit + Kohli = {view.result.actual} runs · Winner {view.result.winner.name} ({view.result.winner.runs}){view.result.tie ? ' · tie, earliest wins' : ''}</p>}
      {view?.mine && <>
        <p className="teaser">Guess locked ✓ {view.mine}: {view.myRuns} runs · {day} Jan {match.city}</p>
        <section className="ranking"><h2>Open board ranking <small>{view.count} picks</small></h2>
          {(view.ranking ?? []).slice(0, 50).map((p, i) =>
            <div className={view.mine === p.name ? 'row mine' : 'row'} key={p.name}>
              <span><em className="rank">{i + 1}</em>{p.name}{p.name === view.mine && ' (you)'}</span>
              <b>{p.runs} <small>runs</small></b></div>)}
          {(view.ranking?.length ?? 0) > 50 && <p className="teaser">Top 50 dikh rahe hain · total {view.count}</p>}
          {view.ranking && view.ranking.findIndex(p => p.name === view.mine) >= 50 &&
            <div className="row mine"><span><em className="rank">{view.ranking.findIndex(p => p.name === view.mine) + 1}</em>{view.mine} (you)</span>
            <b>{view.myRuns} <small>runs</small></b></div>}
        </section>
        <section className="share"><h3>Doston ko board par bulao 👇</h3>
          <a className="primary" href={'https://wa.me/?text=' + encodeURIComponent(message)}
            target="_blank" rel="noreferrer">WhatsApp par bhejo</a>
          <div className="share-row"><Copy text={link} label="Copy link"/>
            <a className="secondary open" href="/daily">RoKo Daily →</a></div>
        </section>
      </>}
    </section>
  </>
}

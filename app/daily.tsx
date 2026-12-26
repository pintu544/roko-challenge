'use client'
import { useState, useEffect, useRef, type FormEvent } from 'react'
import { Fields } from './game'
import { Copy } from './share'
import { badgeFinish, badgeStart } from '../lib/badge'

type Question = { opponent: string; date: string; venue: string; event: string }
type Result = { dayNumber: number; count: number; name: string; guess: number
  rohit: number; kohli: number; actual: number; offBy: number; label: string
  squares: string; match: Question & { source: string } }
type Saved = { date: string; result: Result; streak: number; best: number }

const KEY = 'roko:daily'
function shareText(r: Result, streak: number) {
  return `🏏 RoKo Daily #${r.dayNumber} ${r.squares}\nRohit + Kohli total — main ${r.offBy === 0 ? 'exact pakda' : r.offBy + ' runs door tha'}! 🔥 Streak: ${streak} din\nTu kitna close aayega? 20 second, no login, no paisa 😎`
}

export function Daily() {
  const [question, setQuestion] = useState<Question>()
  const [date, setDate] = useState('')
  const [dayNumber, setDayNumber] = useState(0)
  const [count, setCount] = useState(0)
  const [saved, setSaved] = useState<Saved>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const started = useRef(false)
  function startBadge() { if (!started.current) { started.current = true; badgeStart() } }
  useEffect(() => {
    fetch('/api/daily').then(r => r.json()).then(d => {
      setQuestion(d.question); setDayNumber(d.dayNumber); setCount(d.count); setDate(d.date)
      try {
        const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null
        if (s && s.date === d.date) setSaved(s)
      } catch {}
    }).catch(() => setError('Daily load nahi hua. Retry karo.'))
  }, [])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null
      if (s && s.date === date) { setSaved(s); return } } catch {}
    startBadge(); setBusy(true); setError('')
    const form = new FormData(event.currentTarget)
    try {
      const res = await fetch('/api/daily', { method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.get('name'), runs: Number(form.get('runs')), date }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      let streak = 1, best = 1
      try {
        const prev = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null
        const yesterday = new Date(Date.parse(data.date) - 86400000).toISOString().slice(0, 10)
        streak = prev?.date === yesterday ? prev.streak + 1 : 1
        best = Math.max(streak, prev?.best ?? 0)
        const next: Saved = { date: data.date, result: data, streak, best }
        localStorage.setItem(KEY, JSON.stringify(next)); setSaved(next)
      } catch { setSaved({ date: data.date, result: data, streak, best }) }
      setCount(data.count)
      requestAnimationFrame(() => requestAnimationFrame(() => { badgeFinish(); started.current = false }))
      window.scrollTo(0, 0)
    } catch (e) { setError(e instanceof Error ? e.message : 'Connect nahi hua. Retry karo.') }
    finally { setBusy(false) }
  }
  const r = saved?.result
  const link = typeof location !== 'undefined' ? location.origin + '/daily' : '/daily'
  const message = r ? shareText(r, saved!.streak) + '\n👇 ' + link : ''
  return <>
    <div className="question">
      <div className="scorebug"><span className="chip ind">DAILY</span>
        <span className="bug-meta">Har din ek purana match</span>
        <span className="bug-lock">#{dayNumber || '…'}</span></div>
      <h1>RoKo <strong>Daily</strong></h1>
      {question && <p className="daily-q">India vs {question.opponent} · {question.event}<br/>
        {question.date} · {question.venue}<br/>
        <b>Rohit + Kohli total kitne runs the?</b></p>}
    </div>
    <section className="sheet">
      {!question && !error && <p role="status">Loading…</p>}
      {error && !r && <p role="alert">{error}</p>}
      {question && !r && <form method="post" onSubmit={submit}
        onFocus={startBadge} onInput={startBadge} onPointerDown={startBadge}>
        <Fields/>
        <p className="teaser">Aaj {count} {count === 1 ? 'guess' : 'guesses'} lag chuke · Answer turant milega</p>
        <div className="submit"><button className="primary" disabled={busy}>
          {busy ? 'Checking…' : 'Answer dekho →'}</button></div>
      </form>}
      {r && <section className="result">
        <h2>{r.label}</h2>
        <strong>{r.actual} runs</strong>
        <p>Rohit {r.rohit} + Kohli {r.kohli} · India vs {r.match.opponent}, {r.match.date}, {r.match.venue}</p>
        <b>Tumhara guess: {r.guess} · {r.offBy === 0 ? 'Exact!' : r.offBy + ' door'}</b>
        <p className="squares" aria-hidden="true">{r.squares}</p>
        <p>🔥 Streak: {saved!.streak} din · Best: {saved!.best} · Aaj {count} guesses</p>
        <p><a href={r.match.source} rel="noreferrer">Scorecard source ↗</a></p>
      </section>}
      {r && <section className="share">
        <h3>Daily result bhejo 👇</h3>
        <a className="primary" href={'https://wa.me/?text=' + encodeURIComponent(message)}
          target="_blank" rel="noreferrer">WhatsApp par bhejo</a>
        <div className="share-row"><Copy text={message} label="Copy result"/>
          <a className="secondary open" href="/board">Open board guess →</a></div>
        <a className="secondary open" href="/">Group / VS challenge banao →</a>
        <p className="teaser">Kal naya Daily match aayega. Streak mat todo! 🔥</p>
      </section>}
    </section>
  </>
}

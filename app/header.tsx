'use client'
import { useRef } from 'react'

export function Header() {
  const help = useRef<HTMLDialogElement>(null)
  return <header>
    <a className="brand" href="/" aria-label="RoKo Challenge home">
      <svg width="46" height="36" viewBox="0 0 46 36" aria-hidden="true">
        <path fill="#ff9936" d="M0 14 29 3l-7 9zm4 8 18-8-2 6zm4 8 13-8 4 7z"/>
        <circle cx="30" cy="17" r="14" fill="#ffa434"/>
        <g transform="rotate(-36 30 17)" stroke="#091d50" fill="none">
          <path d="M30 3q-6 14 0 28" strokeWidth="2"/>
          <path d="M27 3q-6 14 0 28M33 3q-6 14 0 28" strokeDasharray="2 1"/>
        </g>
      </svg><span>RoKo <em>Challenge</em></span>
    </a>
    <button className="help" onClick={()=>help.current?.showModal()}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2m0 2v2"/></svg>
      How to play
    </button>
    <dialog ref={help} aria-labelledby="rules">
      <h2 id="rules">How to play</h2>
      <ol><li>Pick an ODI and guess Rohit + Kohli’s combined runs (0–400).</li>
        <li>Share the link with your group. Each nickname gets one guess. Pick to unlock the ranking.</li>
        <li>Guesses close at 2 PM IST on match day. The host enters the total after the match.</li>
        <li>Closest jeetega! In a tie, the earliest guess wins.</li></ol>
      <form method="dialog"><button className="primary">Got it</button></form>
    </dialog>
  </header>
}

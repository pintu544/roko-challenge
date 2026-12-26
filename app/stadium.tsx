// The two floodlights and concentric stands scale with the viewport.
export function Stadium() {
  return <div className="stadium" aria-hidden="true">
    <div className="numbers"><span>45</span><span>+</span><span>18</span></div>
    <svg className="ground" viewBox="0 0 1440 420" preserveAspectRatio="none">
      <defs>
        <pattern id="crowd" width="83" height="31" patternUnits="userSpaceOnUse">
          {Array.from({length:72},(_,i)=><circle key={i} cx={i*47%83} cy={i*i*3%31} r={i%4*.42+.42} fill={['#6baafa','#1a5cd1','#f5fbff','#1751b6','#ffb26a','#317cff','#276dd9'][i%7]}/>)}
        </pattern>
        <linearGradient id="fade" x2="0" y2="1"><stop stopColor="#041333" stopOpacity="0"/><stop offset="1" stopColor="#061432"/></linearGradient>
      </defs>
      <path d="M0 50Q720 330 1440 50V420H0" fill="#092467"/>
      {[0,100].map((y,i)=><g key={y} transform={`translate(0,${y})`}>
        <path d="M0 50Q720 330 1440 50v63Q720 393 0 113" fill="url(#crowd)" opacity=".8"/>
        <path d="M0 49Q720 329 1440 49" stroke="#2463ce" strokeWidth="24" fill="none"/>
        <path d="M0 36Q720 316 1440 36M0 60Q720 340 1440 60" stroke="#77bdff" strokeWidth="3" fill="none"/>
        <path d="M0 63Q720 343 1440 63" stroke="#ebf7ff" strokeDasharray="8 4 16 6" strokeWidth="4" fill="none"/>
        <path d="M0 33Q720 313 1440 33" stroke="#85abef" strokeWidth="25" strokeDasharray="2 34" fill="none"/>
        <path d="M0 19Q720 299 1440 19" stroke="#4783cd" strokeWidth="2" fill="none"/>
        {i===1 && <path d="M0 46Q720 326 1440 46" stroke="#ff973e" strokeWidth="6" strokeDasharray="98 6" fill="none"/>}
      </g>)}
      <path d="M0 245Q720 525 1440 245" stroke="#77b4ff" strokeWidth="6" fill="none"/>
      <path d="M0 248Q720 528 1440 248v172H0" fill="#103984"/>
      <path d="M0 248Q720 528 1440 248v172H0" fill="url(#crowd)" opacity=".45"/>
      <path d="M0 0h1440v420H0z" fill="url(#fade)"/>
    </svg>
    {['left','right'].map(side=><svg className={'lights '+side} key={side} viewBox="0 0 340 320">
      <defs>
        <radialGradient id={'glow'+side}><stop stopColor="#fff"/><stop offset=".34" stopColor="#5eaaff" stopOpacity=".8"/><stop offset="1" stopColor="#207bff" stopOpacity="0"/></radialGradient>
        <linearGradient id={'beam'+side} x1="0" y1="0" x2=".7" y2=".15"><stop stopColor="#a1d5ff" stopOpacity=".36"/><stop offset="1" stopColor="#488cff" stopOpacity="0"/></linearGradient>
      </defs>
      <path d="M91 87 430 93 440 350 66 116Z" fill={`url(#beam${side})`}/>
      <path d="M94 116 41 306M110 118 63 313M96 128 74 167l21-2-32 42 22-2-34 42 22-4-30 40" fill="none" stroke="#3276cb" strokeWidth="4"/>
      <g transform="rotate(19 111 90)">
        <rect x="45" y="53" width="132" height="75" rx="3" fill="#0a3686" stroke="#5fb3fe" strokeWidth="3"/>
        <ellipse cx="111" cy="90" rx="158" ry="114" fill={`url(#glow${side})`}/>
        {Array.from({length:45},(_,i)=><rect key={i} x={50+(i%9)*14} y={57+Math.floor(i/9)*14} width="10" height="10" rx="2" fill="#f4fbff"/>)}
      </g>
    </svg>)}
  </div>
}

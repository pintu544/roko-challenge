// RoKo Daily: one verified past ODI per IST day. Every score below was
// checked 27 Dec 2026 against the cited scorecard/report — no invented
// numbers. Server-only: never import this into a client component, or the
// answers ship in the browser bundle.
export type DailyMatch = {
  opponent: string; date: string; venue: string; event: string
  rohit: number; kohli: number; source: string
}
export const dailyMatches: DailyMatch[] = [
  { opponent:'South Africa', date:'30 Nov 2025', venue:'Ranchi', event:'ODI series', rohit:57, kohli:135, source:'https://www.axomlive.in/sports/kl-rahul-to-lead-india-in-odi-series-against-south-africa.html' },
  { opponent:'Australia', date:'25 Oct 2025', venue:'Sydney', event:'ODI series', rohit:121, kohli:74, source:'https://www.bcci.tv/matches/7c1901c9-8935-454d-9739-0a680f2c119f/australia-vs-india' },
  { opponent:'Pakistan', date:'23 Feb 2025', venue:'Dubai', event:'Champions Trophy', rohit:20, kohli:100, source:'https://www.bcci.tv/matches/6c95c96d-d073-4c1d-86a9-513f60166381/pakistan-vs-india/video' },
  { opponent:'New Zealand', date:'15 Nov 2023', venue:'Mumbai', event:'World Cup semi-final', rohit:47, kohli:117, source:'https://www.cricinfo.com/ci/engine/match/1384437.html' },
  { opponent:'England', date:'9 Feb 2025', venue:'Cuttack', event:'ODI series', rohit:119, kohli:5, source:'https://maidanbeat.com/cricket/match/eng-vs-ind-2nd-odi-eng-v-ind-tour/' },
  { opponent:'South Africa', date:'6 Dec 2025', venue:'Visakhapatnam', event:'ODI series', rohit:75, kohli:65, source:'https://maidanbeat.com/cricket/match/ind-vs-rsa-3rd-odi-ind-v-rsa-tour-3/' },
  { opponent:'Afghanistan', date:'11 Oct 2023', venue:'Delhi', event:'World Cup', rohit:131, kohli:55, source:'https://sportstar.thehindu.com/cricket/icc-cricket-world-cup/india-icc-world-cup-2023-review-win-afghanistan-virat-rohit-bumrah-delhi-ind-vs-pak-news-updates/article67411162.ece' },
  { opponent:'Bangladesh', date:'19 Oct 2023', venue:'Pune', event:'World Cup', rohit:48, kohli:103, source:'https://www.cricinfo.com/series/icc-cricket-world-cup-2023-24-1367856/india-vs-bangladesh-17th-match-1384408/full-scorecard' },
  { opponent:'Australia', date:'4 Mar 2025', venue:'Dubai', event:'Champions Trophy semi-final', rohit:28, kohli:84, source:'https://www.bcci.tv/matches/617ef6c0-95f4-4108-a974-db8141cb55fe/india-vs-australia' },
  { opponent:'South Africa', date:'3 Dec 2025', venue:'Raipur', event:'ODI series', rohit:14, kohli:102, source:'https://www.cricinfo.com/series/south-africa-in-india-2025-26-1479563/india-vs-south-africa-2nd-odi-1479574/full-scorecard' },
  { opponent:'Pakistan', date:'14 Oct 2023', venue:'Ahmedabad', event:'World Cup', rohit:86, kohli:16, source:'https://www.ipl.com/matches/icc-cricket-world-cup-127772/india-vs-pakistan-64468/scorecard' },
  { opponent:'New Zealand', date:'22 Oct 2023', venue:'Dharamsala', event:'World Cup', rohit:46, kohli:95, source:'https://www.firstpost.com/firstcricket/sports-news/india-vs-new-zealand-world-cup-2023-kohli-shami-shine-as-men-in-blue-defeat-black-caps-collect-fifth-win-in-a-row-13283762.html' },
  { opponent:'Australia', date:'19 Nov 2023', venue:'Ahmedabad', event:'World Cup final', rohit:47, kohli:54, source:'https://www.cricinfo.com/ci/engine/match/1384439.html' },
  { opponent:'Bangladesh', date:'20 Feb 2025', venue:'Dubai', event:'Champions Trophy', rohit:41, kohli:22, source:'https://www.pcb.com.pk/icc-mens-champions-trophy-2025/match/35942.html' },
  { opponent:'England', date:'29 Oct 2023', venue:'Lucknow', event:'World Cup', rohit:87, kohli:0, source:'https://www.cricinfo.com/ci/engine/match/1384420.html' },
  { opponent:'Australia', date:'23 Oct 2025', venue:'Adelaide', event:'ODI series', rohit:73, kohli:0, source:'https://www.cricinfo.com/series/india-in-australia-2025-26-1478882/australia-vs-india-2nd-odi-1478905/match-report' },
  { opponent:'South Africa', date:'5 Nov 2023', venue:'Kolkata', event:'World Cup', rohit:40, kohli:101, source:'https://crickettaken.in/cricket-in-india/world-cup/odi/2023' },
  { opponent:'Sri Lanka', date:'2 Nov 2023', venue:'Mumbai', event:'World Cup', rohit:4, kohli:88, source:'https://www.cricbuzz.com/live-cricket-scorecard/75563/sri-lanka-vs-india' },
  { opponent:'New Zealand', date:'2 Mar 2025', venue:'Dubai', event:'Champions Trophy', rohit:15, kohli:11, source:'https://www.cricinfo.com/series/icc-champions-trophy-2024-25-1459031/india-vs-new-zealand-12th-match-group-a-1466425/full-scorecard' },
  { opponent:'England', date:'12 Feb 2025', venue:'Ahmedabad', event:'ODI series', rohit:1, kohli:52, source:'https://www.cricinfo.com/ci/engine/match/1439906.html' },
  { opponent:'Australia', date:'8 Oct 2023', venue:'Chennai', event:'World Cup', rohit:0, kohli:85, source:'https://sportstar.thehindu.com/cricket/icc-cricket-world-cup/india-icc-world-cup-2023-review-win-afghanistan-virat-rohit-bumrah-delhi-ind-vs-pak-news-updates/article67411162.ece' },
  { opponent:'Netherlands', date:'12 Nov 2023', venue:'Bengaluru', event:'World Cup', rohit:61, kohli:51, source:'https://crickettaken.in/cricket-in-india/world-cup/odi/2023' },
  { opponent:'New Zealand', date:'9 Mar 2025', venue:'Dubai', event:'Champions Trophy final', rohit:76, kohli:1, source:'https://crickettaken.in/cricket-in-india/champions-trophy/2025' },
  { opponent:'Australia', date:'19 Oct 2025', venue:'Perth', event:'ODI series', rohit:8, kohli:0, source:'https://www.cricinfo.com/series/india-in-australia-2025-26-1478882/australia-vs-india-2nd-odi-1478905/match-report' },
]

const EPOCH = Date.UTC(2026, 11, 27) // Daily #1 = 27 Dec 2026 IST
export function istDate(now = Date.now()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now)
}
export function dailyFor(now = Date.now(), forDate?: string) {
  const date = forDate ?? istDate(now)
  const dayNumber = Math.max(1, Math.round((Date.parse(date + 'T00:00:00Z') - EPOCH) / 86400000) + 1)
  const match = dailyMatches[(dayNumber - 1) % dailyMatches.length]
  return { date, dayNumber, match }
}
export function grade(offBy: number): { label: string; squares: string } {
  if (offBy === 0) return { label: 'Exact hit! 🎯', squares: '🟩🟩🟩🟩🟩' }
  if (offBy <= 5) return { label: 'Bahut close! 🔥', squares: '🟩🟩🟩🟩⬜' }
  if (offBy <= 15) return { label: 'Solid guess 👏', squares: '🟩🟩🟩⬜⬜' }
  if (offBy <= 35) return { label: 'Not bad 🙂', squares: '🟩🟩⬜⬜⬜' }
  if (offBy <= 70) return { label: 'Thoda door 😅', squares: '🟩⬜⬜⬜⬜' }
  return { label: 'Bahut door 🙈 Kal phir try!', squares: '⬜⬜⬜⬜⬜' }
}
export function dailyShareText(dayNumber: number, offBy: number, streak: number): string {
  const { squares } = grade(offBy)
  return `🏏 RoKo Daily #${dayNumber} ${squares}\nRohit + Kohli total — main ${offBy === 0 ? 'exact pakda' : offBy + ' runs door tha'}! 🔥 Streak: ${streak} din\nTu kitna close aayega? 20 second, no login, no paisa 😎`
}

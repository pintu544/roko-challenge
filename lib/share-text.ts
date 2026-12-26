import type { View } from './matches.ts'

// Sharing patterns (Cricbuzz/Dream11/private-league + WhatsApp research):
// - One link only, on its own last line, so WhatsApp renders the OG preview.
// - Personal stake first ("mera guess"), then the challenge to the group.
// - Social proof (pick count) + deadline urgency (lock 2 PM IST).
// - No money/prize language: bragging rights only.
export function shareText(view: View): string {
  const { match, host, result, count, mine, ranking } = view
  const head = view.kind === 'vs' && !result ? `⚔️ RoKo 1v1 VS! India vs Zimbabwe ODI, ${match.day} Jan 2027, ${match.city}` : `🏏 RoKo Challenge${result ? ' result' : ''}! India vs Zimbabwe ODI, ${match.day} Jan 2027, ${match.city}`
  if (result) {
    return `${head}\nRohit + Kohli: ${result.actual} runs. Winner: ${result.winner.name} 🏆 (guess ${result.winner.runs}, ${result.distance} away)${result.tie ? ' Tie — earliest guess won.' : ''}\nNo paisa, sirf bragging rights 😎`
  }
  if (view.locked) {
    return `${head}\nGuesses locked 🔒 ${count} ${count === 1 ? 'pick' : 'picks'} in. Result match ke baad!`
  }
  const myPick = mine ? ranking?.find(p => p.name === mine) : undefined
  if (view.kind === 'vs' && count < 2)
    return `${head}\nMera guess: ${host.runs} runs. Tu kitna bolega? Beat kar sakta hai? 😎\nRohit + Kohli total, closest jeetega. 20 second, no login, no paisa. Guess lock: match day 2 PM IST.`
  const stake = myPick && mine !== host.name
    ? `Rohit + Kohli total kitne runs? Mera guess: ${myPick.runs}. ${host.name} ka guess: ${host.runs}.`
    : `Rohit + Kohli total kitne runs? Mera guess: ${host.runs}.`
  const proof = count > 1 ? ` ${count} picks ho gaye.` : ''
  return `${head}\n${stake} Closest jeetega!${proof}\nApna number daalo, 20 second lagega — no login, no paisa, sirf bragging rights 😎 Guess lock: match day 2 PM IST.`
}

export function shareMessage(view: View, link: string): string {
  return `${shareText(view)}\n👇 ${link}`
}

export function shareLinks(view: View, link: string) {
  const message = shareMessage(view, link)
  const text = shareText(view)
  return {
    whatsapp: 'https://wa.me/?text=' + encodeURIComponent(message),
    telegram: 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text),
    x: 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(link),
  }
}

export function challengeOg(view: View) {
  const { match, host, result, count } = view
  if (result) {
    return {
      title: `${result.winner.name} wins RoKo Challenge! Rohit + Kohli: ${result.actual} runs`,
      description: `Winning guess ${result.winner.runs} (${result.distance} away). India vs Zimbabwe ODI, ${match.day} Jan 2027, ${match.city}. No paisa, sirf bragging rights.`,
    }
  }
  return {
    title: `${host.name} ka guess: ${host.runs} runs — Rohit + Kohli kitne?`,
    description: `India vs Zimbabwe ODI, ${match.day} Jan 2027, ${match.city}. ${count} ${count === 1 ? 'pick' : 'picks'} in. Closest jeetega! 20 second mein apna guess daalo — no login, no paisa. Lock: 2 PM IST.`,
  }
}

type MindcaseBadge = { start?: () => void; finish?: () => void }
type Target = { mindcase?: MindcaseBadge }

declare global {
  interface Window { mindcase?: MindcaseBadge }
}

// Mindcase badge, exactly as instructed: start() when someone starts the
// main action (first typing/tap on the guess form, see game.tsx), finish()
// when they get their result. The only addition: the badge script loads
// deferred, so queue the start intent and poll until window.mindcase exists
// instead of dropping it (a dropped start makes finish() ignored). No
// artificial delay anywhere.
let startWanted = false
let startDeliveredAt = 0
let finishWanted = false
let timer: ReturnType<typeof setInterval> | undefined

function attempt(method: 'start' | 'finish', target?: Target): boolean {
  try {
    const host = target ?? (typeof window !== 'undefined' ? window : undefined)
    if (!host?.mindcase?.[method]) return false
    host.mindcase[method]!()
    return true
  } catch { return false /* Badge must never break guessing if blocked. */ }
}

function pump() {
  if (startWanted && !startDeliveredAt && attempt('start')) startDeliveredAt = Date.now()
  if (finishWanted && startDeliveredAt) {
    if (attempt('finish')) {
      // Run complete: reset so a repeat guess can start a fresh run
      // (repeat runs add tool calls, not users, per Mindcase docs).
      finishWanted = false
      startWanted = false
      startDeliveredAt = 0
    }
  }
  if ((!startWanted || startDeliveredAt) && !finishWanted && timer) {
    clearInterval(timer); timer = undefined
  }
}

function queue() {
  pump()
  if (typeof window !== 'undefined' && !timer && ((startWanted && !startDeliveredAt) || finishWanted)) {
    timer = setInterval(pump, 250)
    // Give up polling after 60s; guessing already succeeded without badge.
    setTimeout(() => { if (timer) { clearInterval(timer); timer = undefined } }, 60000)
  }
}

export function badgeStart(target?: Target): boolean {
  if (target) return attempt('start', target)
  if (!startWanted) { startWanted = true; queue() }
  return !!startDeliveredAt
}

export function badgeFinish(target?: Target): boolean {
  if (target) return attempt('finish', target)
  finishWanted = true
  queue()
  return !finishWanted
}

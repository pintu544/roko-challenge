type MindcaseBadge = { start?: () => void; finish?: () => void }
type Target = { mindcase?: MindcaseBadge }

declare global {
  interface Window { mindcase?: MindcaseBadge }
}

// The badge script loads deferred from api.mindcase.co. On a slow phone a
// person can focus/type/submit before window.mindcase exists; the old code
// marked start as done and silently dropped it, so finish() was ignored
// ("finish() was called without start()"). Queue the intent and poll until
// the badge appears, then deliver start before finish, keeping at least
// MIN_MS between the delivered start and finish so a late-loading badge
// does not turn a real run into a sub-second bot-looking one.
const MIN_MS = 3000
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
  if (finishWanted && startDeliveredAt && Date.now() - startDeliveredAt >= MIN_MS) {
    if (attempt('finish')) finishWanted = false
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

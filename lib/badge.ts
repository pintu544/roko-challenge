type MindcaseBadge = { start?: () => void; finish?: () => void }

declare global {
  interface Window { mindcase?: MindcaseBadge }
}

function call(method: 'start' | 'finish', target?: { mindcase?: MindcaseBadge }) {
  try {
    const host = target ?? (typeof window !== 'undefined' ? window : undefined)
    host?.mindcase?.[method]?.()
  } catch { /* Badge must never break guessing if blocked. */ }
}

export const badgeStart = (target?: { mindcase?: MindcaseBadge }) => call('start', target)
export const badgeFinish = (target?: { mindcase?: MindcaseBadge }) => call('finish', target)

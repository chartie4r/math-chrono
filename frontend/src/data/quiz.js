export const QUIZ_QUESTION_COUNT = 40
export const QUIZ_SECONDS = 135

/**
 * Split a question's text around the answer slot.
 * "7 × 8" → { pre: '7 × 8 =', post: '' } ; "7 × _ = 56" → { pre: '7 ×', post: '= 56' }
 */
export function splitQuestion(text) {
  if (text.includes('_')) {
    const [pre, post] = text.split('_')
    return { pre: pre.trim(), post: post.trim() }
  }
  return { pre: `${text} =`, post: '' }
}

export function formatSeconds(seconds) {
  const s = Math.max(0, Math.ceil(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

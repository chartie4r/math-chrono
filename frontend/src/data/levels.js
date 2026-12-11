/**
 * Levels the kid picks from before each quiz.
 *
 * - 5e année: multiplication/division tables, in the school's order. A level becomes
 *   "réussi" when the parent confirms the Friday school test (Monday prompt or settings).
 * - 4e année: addition/subtraction, all considered réussi.
 *
 * A quiz = new questions from the chosen level + "rappels" drawn from the other réussi
 * levels of the SAME family (×÷ never pulls +−, and vice versa).
 */
import { QUIZ_QUESTION_COUNT } from './quiz.js'

export const FAMILY_MULTDIV = 'multdiv'
export const FAMILY_ADDSUB = 'addsub'

const REVIEW_COUNT = 10
const REVIEW_COUNT_EASY = 25 // Table du 10 and Table du 0 are quick: more review

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const flip = () => Math.random() < 0.5

// ── question builders: { key, text, answer, operation } ──────────────────────
// `key` identifies the fact so the same one isn't asked twice in a quiz.

function mult(a, b) {
  const [l, r] = flip() ? [a, b] : [b, a]
  return { key: `x${Math.min(a, b)}_${Math.max(a, b)}`, text: `${l} × ${r}`, answer: a * b, operation: 'multiplication' }
}

function div(dividend, divisor) {
  return { key: `d${dividend}_${divisor}`, text: `${dividend} ÷ ${divisor}`, answer: dividend / divisor, operation: 'division' }
}

// "n × _ = p" (or "_ × n = p"): the answer is the missing factor
function troue(n, missing) {
  const p = n * missing
  const text = flip() ? `${n} × _ = ${p}` : `_ × ${n} = ${p}`
  return { key: `t${n}_${p}`, text, answer: missing, operation: 'multiplication_troue' }
}

function add(a, b) {
  const [l, r] = flip() ? [a, b] : [b, a]
  return { key: `a${Math.min(a, b)}_${Math.max(a, b)}`, text: `${l} + ${r}`, answer: a + b, operation: 'addition' }
}

function sub(a, b) {
  return { key: `s${a}_${b}`, text: `${a} − ${b}`, answer: a - b, operation: 'soustraction' }
}

// ── pools: each level gives its questions grouped by kind, so a quiz mixes kinds evenly ──

function tablePools(n) {
  if (n === 0) {
    // 0 × k, 0 ÷ k, and k × _ = 0 (n × _ = 0 would be ambiguous)
    return [
      range(0, 10).map((k) => () => mult(0, k)),
      range(1, 10).map((k) => () => div(0, k)),
      range(1, 10).map((k) => () => troue(k, 0)),
    ]
  }
  return [
    range(0, 10).map((k) => () => mult(n, k)),
    [
      ...range(0, 10).map((k) => () => div(n * k, n)),
      ...range(1, 10).filter((k) => k !== n).map((k) => () => div(n * k, k)),
    ],
    range(0, 10).map((k) => () => troue(n, k)),
  ]
}

function squarePools() {
  return [
    range(1, 10).map((k) => () => mult(k, k)),
    range(1, 10).map((k) => () => div(k * k, k)),
    range(1, 10).map((k) => () => troue(k, k)),
  ]
}

const table = (n, extra = {}) => ({
  id: `t${n}`,
  name: `Table du ${n}`,
  example: n === 0 ? '0 × 7 · 0 ÷ 7' : `${n} × 7 · ${n * 7} ÷ ${n}`,
  family: FAMILY_MULTDIV,
  grade: 5,
  pools: () => tablePools(n),
  ...extra,
})

export const LEVELS_5E = [
  table(1),
  table(2),
  table(10, { easy: true }),
  { id: 'jumeaux', name: 'Les jumeaux', example: '7 × 7 · 49 ÷ 7', family: FAMILY_MULTDIV, grade: 5, pools: squarePools },
  table(5),
  table(0, { easy: true }),
  table(4),
  table(3),
  table(9),
  table(6),
  { ...table(7), example: '7 × 8 · 56 ÷ 7' },
  table(8),
]

const addLevel = (id, name, example, pools) => ({ id, name, example, family: FAMILY_ADDSUB, grade: 4, op: '+', pools })
const subLevel = (id, name, example, pools) => ({ id, name, example, family: FAMILY_ADDSUB, grade: 4, op: '−', pools })

export const LEVELS_4E_ADD = [
  addLevel('add-0-1', '+0 et +1', '6 + 0 · 6 + 1', () => [range(0, 19).map((a) => () => add(a, 0)), range(0, 19).map((a) => () => add(a, 1))]),
  addLevel('add-2', '+2', '7 + 2', () => [range(0, 18).map((a) => () => add(a, 2))]),
  addLevel('add-doubles', 'Les doubles', '6 + 6', () => [range(0, 10).map((k) => () => add(k, k))]),
  addLevel('add-presque-doubles', 'Presque-doubles', '6 + 7', () => [range(0, 9).map((k) => () => add(k, k + 1))]),
  addLevel('add-amis-10', 'Amis de 10', '7 + 3', () => [range(0, 10).map((a) => () => add(a, 10 - a))]),
  addLevel('add-10', '+10', '8 + 10', () => [range(0, 10).map((a) => () => add(a, 10))]),
  addLevel('add-9', '+9', '6 + 9', () => [range(1, 11).map((a) => () => add(a, 9))]),
  addLevel('add-20', 'Jusqu’à 20', '8 + 7 · 13 + 5', () => [
    range(2, 20).flatMap((sum) => range(1, Math.floor(sum / 2)).map((a) => () => add(a, sum - a))),
  ]),
]

export const LEVELS_4E_SUB = [
  subLevel('sub-0-1', '−0 et −1', '8 − 0 · 8 − 1', () => [range(1, 20).map((a) => () => sub(a, 0)), range(1, 20).map((a) => () => sub(a, 1))]),
  subLevel('sub-2', '−2', '9 − 2', () => [range(2, 20).map((a) => () => sub(a, 2))]),
  subLevel('sub-moities', 'Les moitiés', '12 − 6', () => [range(1, 10).map((k) => () => sub(2 * k, k))]),
  subLevel('sub-amis-10', 'Amis de 10', '10 − 7', () => [range(0, 10).map((a) => () => sub(10, a))]),
  subLevel('sub-10', '−10', '17 − 10', () => [range(10, 20).map((a) => () => sub(a, 10))]),
  subLevel('sub-9', '−9', '15 − 9', () => [range(9, 19).map((a) => () => sub(a, 9))]),
  subLevel('sub-20', 'Jusqu’à 20', '14 − 6 · 19 − 7', () => [
    range(2, 20).flatMap((a) => range(1, a - 1).map((b) => () => sub(a, b))),
  ]),
]

export const LEVELS_4E = [...LEVELS_4E_ADD, ...LEVELS_4E_SUB]
export const ALL_LEVELS = [...LEVELS_5E, ...LEVELS_4E]

export function getLevelById(id) {
  return ALL_LEVELS.find((l) => l.id === id) ?? null
}

/** Full name, disambiguated for the 4e levels that share a name ("Amis de 10", "Jusqu'à 20"). */
export function levelLabel(level) {
  if (level.grade === 4) return `${level.name} (${level.op === '+' ? 'addition' : 'soustraction'})`
  return level.name
}

export function isLevelPassed(level, passedIds) {
  return level.grade === 4 || passedIds.includes(level.id)
}

/** The other réussi levels of the same family: where the rappels come from. */
export function reviewLevelsFor(level, passedIds) {
  return ALL_LEVELS.filter((l) => l.family === level.family && l.id !== level.id && isLevelPassed(l, passedIds))
}

/** How many of the quiz's questions are rappels (0 when nothing is réussi yet in the family). */
export function reviewCountFor(level, passedIds) {
  if (reviewLevelsFor(level, passedIds).length === 0) return 0
  return level.easy ? REVIEW_COUNT_EASY : REVIEW_COUNT
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Draw `count` questions, cycling over `sources` (each an array of builders) so they
 * are evenly represented. Facts already in `usedKeys` are skipped while possible;
 * once every source is exhausted, facts are repeated.
 */
function draw(sources, count, usedKeys) {
  const queues = sources.filter((s) => s.length > 0).map((s) => shuffle(s))
  const out = []
  if (queues.length === 0) return out
  let exhausted = false
  while (out.length < count) {
    let progressed = false
    for (const q of shuffle(queues)) {
      if (out.length >= count) break
      while (q.length > 0) {
        const question = q.pop()()
        if (exhausted || !usedKeys.has(question.key)) {
          usedKeys.add(question.key)
          out.push(question)
          progressed = true
          break
        }
      }
    }
    if (!progressed) {
      // Every fact used: refill and allow repeats
      exhausted = true
      queues.splice(0, queues.length, ...sources.filter((s) => s.length > 0).map((s) => shuffle(s)))
    }
  }
  return out
}

/**
 * Build a quiz for `level`: new questions from the level, plus rappels from the other
 * réussi levels of its family (one level at a time, so big levels like "Jusqu'à 20"
 * don't crowd out the others).
 */
export function buildQuiz(level, passedIds, total = QUIZ_QUESTION_COUNT) {
  const reviewCount = Math.min(total, reviewCountFor(level, passedIds))
  const usedKeys = new Set()
  const fresh = draw(level.pools(), total - reviewCount, usedKeys)
  const reviewSources = reviewLevelsFor(level, passedIds).map((l) => l.pools().flat())
  const review = draw(reviewSources, reviewCount, usedKeys).map((q) => ({ ...q, review: true }))
  return shuffle([...fresh, ...review])
}

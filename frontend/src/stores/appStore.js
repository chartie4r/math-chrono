import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { LEVELS_5E, getLevelById, levelLabel } from '../data/levels.js'

/**
 * Returns the most recent Friday at 17:00 as a Date.
 * This is the weekly reset boundary.
 */
function getLastFridayAfternoon() {
  const now = new Date()
  const day = now.getDay() // 0=Sun … 5=Fri … 6=Sat

  let daysBack
  if (day === 5 && now.getHours() >= 17) {
    daysBack = 0 // This Friday afternoon already passed → today is the start
  } else {
    daysBack = (day + 7 - 5) % 7
    if (daysBack === 0) daysBack = 7 // Friday before 17:00 → use previous Friday
  }

  const cutoff = new Date(now)
  cutoff.setDate(now.getDate() - daysBack)
  cutoff.setHours(17, 0, 0, 0)
  cutoff.setMinutes(0, 0, 0)
  return cutoff
}

export const useAppStore = defineStore(
  'mathchrono',
  () => {
    const passedLevelIds = ref([]) // 5e levels confirmed by the Friday school test (4e levels are always réussi)
    const selectedLevelId = ref(null) // level chosen by the kid for the current quiz
    const lastMondayPromptShown = ref(null) // ISO string — when the Monday prompt was last dismissed
    const results = ref([])

    /** The school's current level: first 5e level not yet réussi (null when all are). */
    const weekLevel = computed(() => LEVELS_5E.find((l) => !passedLevelIds.value.includes(l.id)) ?? null)

    /** The level after the week's level, shown in the Monday prompt. */
    const nextWeekLevel = computed(() => {
      const idx = LEVELS_5E.indexOf(weekLevel.value)
      if (idx === -1) return null
      return LEVELS_5E.slice(idx + 1).find((l) => !passedLevelIds.value.includes(l.id)) ?? null
    })

    /** Level the quiz will use: the kid's pick, else the week's level. */
    const currentLevel = computed(
      () => getLevelById(selectedLevelId.value) ?? weekLevel.value ?? LEVELS_5E[LEVELS_5E.length - 1],
    )

    /**
     * True on Monday if the prompt hasn't been shown since last Friday 17:00.
     * This triggers the "did you pass your Friday test?" modal on HomeView.
     */
    const shouldShowMondayPrompt = computed(() => {
      const now = new Date()
      if (now.getDay() !== 1) return false // only on Monday
      const cutoff = getLastFridayAfternoon()
      if (!lastMondayPromptShown.value) return true
      return new Date(lastMondayPromptShown.value) < cutoff
    })

    const bestScore = computed(() => {
      if (results.value.length === 0) return null
      return Math.max(...results.value.map((r) => r.score))
    })

    /** Results from the current week (since last Friday 17:00). */
    const weekResults = computed(() => {
      const cutoff = getLastFridayAfternoon()
      return results.value.filter((r) => new Date(r.completedAt) >= cutoff)
    })

    const weekStats = computed(() => {
      const wr = weekResults.value
      if (wr.length === 0) return null
      const best = Math.max(...wr.map((r) => r.score))
      const avg = Math.round(wr.reduce((sum, r) => sum + r.score, 0) / wr.length)
      return { count: wr.length, best, avg }
    })

    /** Results from the previous week (between the two last Fridays at 17:00). */
    const lastWeekResults = computed(() => {
      const end = getLastFridayAfternoon()
      const start = new Date(end)
      start.setDate(start.getDate() - 7)
      return results.value.filter((r) => {
        const d = new Date(r.completedAt)
        return d >= start && d < end
      })
    })

    const lastWeekStats = computed(() => {
      const wr = lastWeekResults.value
      if (wr.length === 0) return null
      const best = Math.max(...wr.map((r) => r.score))
      const avg = Math.round(wr.reduce((sum, r) => sum + r.score, 0) / wr.length)
      return { count: wr.length, best, avg }
    })

    function selectLevel(id) {
      selectedLevelId.value = id
    }

    /** Monday prompt "yes": the week's level is réussi. */
    function markWeekLevelPassed() {
      if (weekLevel.value) passedLevelIds.value.push(weekLevel.value.id)
    }

    function dismissMondayPrompt() {
      lastMondayPromptShown.value = new Date().toISOString()
    }

    function toggleLevelPassed(id) {
      const idx = passedLevelIds.value.indexOf(id)
      if (idx === -1) {
        passedLevelIds.value.push(id)
      } else {
        passedLevelIds.value.splice(idx, 1)
      }
    }

    /**
     * Save a completed quiz result.
     * @param {{ levelId: string, score: number, total: number, reviewCount: number, timeUsedSeconds: number, answers: Array }} result
     */
    function saveResult(result) {
      const level = getLevelById(result.levelId)
      results.value.unshift({
        id: Date.now(),
        levelId: result.levelId,
        stageName: level ? levelLabel(level) : '', // field name kept: history shows it for old results too
        reviewCount: result.reviewCount,
        score: result.score,
        total: result.total,
        timeUsedSeconds: result.timeUsedSeconds,
        answers: result.answers,
        completedAt: new Date().toISOString(),
      })
    }

    function clearResults() {
      results.value = []
    }

    function clearWeekResults() {
      const cutoff = getLastFridayAfternoon()
      results.value = results.value.filter((r) => new Date(r.completedAt) < cutoff)
    }

    return {
      passedLevelIds,
      selectedLevelId,
      weekLevel,
      nextWeekLevel,
      currentLevel,
      lastMondayPromptShown,
      shouldShowMondayPrompt,
      results,
      bestScore,
      weekResults,
      weekStats,
      lastWeekResults,
      lastWeekStats,
      selectLevel,
      markWeekLevelPassed,
      toggleLevelPassed,
      dismissMondayPrompt,
      saveResult,
      clearResults,
      clearWeekResults,
    }
  },
  {
    persist: true, // pinia-plugin-persistedstate — auto saves to localStorage
  },
)
